import { createSign } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';

const tabs = {
  oftalmicas: ['gafas-con-formula', 'Oftalmicas'],
  sol: ['gafas-de-sol', 'Sol'],
  contacto: ['lentes-de-contacto', 'Contacto'],
  kids: ['gafas-kids', 'Kids'],
};
const spreadsheet = '1MXSKqNETAQEXdFSoanw3l4uCxTn_iUcOdu7ivBgfJTQ';
const imagesFolder = '1MmRTzpcJPNP2591jMTGUnbFWu2gSD22c';
const drive = 'https://www.googleapis.com/drive/v3/files';
const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;

if (!keyPath && process.argv.includes('--if-configured')) process.exit(0);
if (!keyPath) throw new Error('Set GOOGLE_APPLICATION_CREDENTIALS to the catalog service account JSON file.');
const credentials = JSON.parse(await readFile(keyPath, 'utf8'));
const now = Math.floor(Date.now() / 1000);
const tokenUrl = 'https://oauth2.googleapis.com/token';
const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const unsigned = [
  encode({ alg: 'RS256', typ: 'JWT' }),
  encode({
    iss: credentials.client_email,
    scope: 'https://www.googleapis.com/auth/spreadsheets.readonly https://www.googleapis.com/auth/drive.readonly',
    aud: tokenUrl,
    iat: now,
    exp: now + 3600,
  }),
].join('.');
const signature = createSign('RSA-SHA256').update(unsigned).sign(credentials.private_key, 'base64url');
const tokenResponse = await fetch(tokenUrl, {
  method: 'POST',
  body: new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion: unsigned + '.' + signature,
  }),
  signal: AbortSignal.timeout(30000),
});
if (!tokenResponse.ok) throw new Error('Google authentication failed (' + tokenResponse.status + ').');
const { access_token } = await tokenResponse.json();

async function get(url) {
  const response = await fetch(url, {
    headers: { Authorization: 'Bearer ' + access_token },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error('Google API ' + response.status + ': ' + (error.error?.message ?? response.statusText));
  }
  return response;
}

async function listChildren(parent) {
  const params = new URLSearchParams({
    q: "'" + parent + "' in parents and trashed = false",
    fields: 'nextPageToken,files(id,name,mimeType,md5Checksum)',
    pageSize: '1000',
    orderBy: 'name',
  });
  const files = [];
  do {
    const page = await (await get(drive + '?' + params)).json();
    files.push(...page.files);
    if (!page.nextPageToken) return files;
    params.set('pageToken', page.nextPageToken);
  } while (true);
}

const parameters = new URLSearchParams({ valueRenderOption: 'UNFORMATTED_VALUE' });
for (const tab of Object.keys(tabs)) parameters.append('ranges', tab + '!A:Z');
const [sheet, folders] = await Promise.all([
  get('https://sheets.googleapis.com/v4/spreadsheets/' + spreadsheet + '/values:batchGet?' + parameters).then((response) => response.json()),
  listChildren(imagesFolder),
]);
const products = [];
const ids = new Set();
const imageDirectory = 'public/images/catalog-sync';
await mkdir(imageDirectory, { recursive: true });
const imageExtensions = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/avif': '.avif' };
const slugify = (value) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const number = (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : undefined;
const attributeColumns = {
  genero: 'Genero',
  color: 'Color',
  'color-lente': 'Color_Lente',
  'ancho-lente': 'Ancho_Lente',
  puente: 'Puente',
  varilla: 'Varilla',
  'unidades-caja': 'Unidades_Caja',
};

for (const [index, [tab, [categoryId, folderName]]] of Object.entries(tabs).entries()) {
  const { values = [] } = sheet.valueRanges[index];
  const folder = folders.find((item) => item.name === folderName && item.mimeType === 'application/vnd.google-apps.folder');
  if (!folder) throw new Error('Could not find image folder: ' + folderName);
  const [headers, ...rows] = values;
  for (const column of ['ID', 'Nombre', 'Precio', 'Publicado']) {
    if (!headers?.includes(column)) throw new Error(tab + ': Missing column ' + column);
  }
  const files = (await listChildren(folder.id)).filter((file) => imageExtensions[file.mimeType] && file.md5Checksum);
  for (const row of rows) {
    const item = Object.fromEntries(headers.map((header, index) => [header, row[index]]));
    if (item.Publicado !== true) continue;
    const id = String(item.ID ?? '').trim();
    const name = String(item.Nombre ?? '').trim();
    const slug = slugify(id);
    if (!slug || !name || ids.has(slug)) throw new Error(tab + ': Missing name or missing/duplicate product ID (' + id + ').');
    ids.add(slug);
    const file = files.find((entry) => basename(entry.name, extname(entry.name)).toLowerCase() === id.toLowerCase());
    if (!file) throw new Error(tab + ': No matching product photo for ID ' + id + '.');
    const fileName = file.md5Checksum + imageExtensions[file.mimeType];
    const contents = await get(drive + '/' + encodeURIComponent(file.id) + '?alt=media');
    await writeFile(imageDirectory + '/' + fileName, Buffer.from(await contents.arrayBuffer()));
    const regularPrice = number(item.Precio);
    const salePrice = number(item.Precio_Oferta);
    const promoted = regularPrice !== undefined && salePrice !== undefined && salePrice > 0 && salePrice < regularPrice;
    const description = String(item.Descripcion ?? '').trim();
    const attributes = Object.fromEntries(Object.entries(attributeColumns)
      .filter(([, column]) => item[column] !== undefined && item[column] !== '')
      .map(([key, column]) => [key, String(item[column]).trim()]));
    products.push({
      id, slug, name, categoryId, summary: description, description: description || undefined,
      image: '/images/catalog-sync/' + fileName, imageAlt: name, brand: item.Marca || undefined,
      price: promoted ? salePrice : regularPrice,
      available: item.Disponible === true && (number(item.Unidades) ?? 1) > 0,
      promoted, featured: item.Destacado === true, attributes,
    });
  }
}

const snapshot = 'src/data/google-catalog.generated.json';
await writeFile(snapshot + '.tmp', JSON.stringify(products, null, 2) + '\n');
await rename(snapshot + '.tmp', snapshot);
console.log('Catalog synced: ' + products.length + ' published products.');

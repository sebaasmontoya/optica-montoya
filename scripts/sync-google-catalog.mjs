import { createSign } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';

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
const photoTab = 'Imagenes';
for (const tab of Object.keys(tabs)) parameters.append('ranges', tab + '!A:Z');
parameters.append('ranges', photoTab + '!A:D');
const [sheet, folders] = await Promise.all([
  get('https://sheets.googleapis.com/v4/spreadsheets/' + spreadsheet + '/values:batchGet?' + parameters).then((response) => response.json()),
  listChildren(imagesFolder),
]);
const products = [];
const entries = new Map();
const categoryFiles = new Map();
const imageDirectory = 'public/images/catalog-sync';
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
  const files = await listChildren(folder.id);
  categoryFiles.set(categoryId, new Map(files.map(file => [file.id, file])));
  for (const row of rows) {
    const item = Object.fromEntries(headers.map((header, index) => [header, row[index]]));
    if (row.every(value => value === '' || value === undefined)) continue;
    const id = String(item.ID ?? '').trim();
    const name = String(item.Nombre ?? '').trim();
    const slug = slugify(id);
    if (item.Publicado !== true && !id) continue;
    if (!slug || (item.Publicado === true && !name) || entries.has(id)) {
      throw new Error(tab + ': Missing name or missing/duplicate product ID (' + id + ').');
    }
    entries.set(id, { item, id, slug, name, categoryId, photos: [] });
  }
}

function driveFileId(value) {
  let url;
  try {
    url = new URL(String(value ?? '').trim());
  } catch {
    return undefined;
  }
  if (url.protocol !== 'https:' || url.hostname !== 'drive.google.com') return undefined;
  const id = url.pathname.match(/^\/file\/d\/([\w-]+)(?:\/|$)/)?.[1]
    ?? (['/open', '/uc'].includes(url.pathname) ? url.searchParams.get('id') : undefined);
  return id && /^[\w-]+$/.test(id) ? id : undefined;
}

const { values: [photoHeaders, ...photoRows] = [] } = sheet.valueRanges[Object.keys(tabs).length] ?? {};
for (const header of ['Producto_ID', 'Archivo_Drive', 'Orden', 'Texto_alternativo']) {
  if (!photoHeaders?.includes(header)) throw new Error(photoTab + ': Missing column ' + header);
}
const errors = [];
for (const [index, row] of photoRows.entries()) {
  if (row.every(value => value === '' || value === undefined)) continue;
  const { Producto_ID, Archivo_Drive, Orden, Texto_alternativo } =
    Object.fromEntries(photoHeaders.map((header, column) => [header, row[column]]));
  const id = String(Producto_ID ?? '').trim();
  const entry = entries.get(id);
  const fileId = driveFileId(Archivo_Drive);
  const file = entry && categoryFiles.get(entry.categoryId).get(fileId);
  const alt = String(Texto_alternativo ?? '').trim();
  const location = photoTab + ' row ' + (index + 2);
  if (!entry) errors.push(location + ': Unknown Producto_ID (' + id + ').');
  else if (!fileId) errors.push(location + ': Archivo_Drive must be a Drive file link.');
  else if (!file) errors.push(location + ': Drive file is missing, inaccessible, or outside the product category folder.');
  else if (!imageExtensions[file.mimeType] || !/^[a-f0-9]{32}$/i.test(file.md5Checksum ?? '')) {
    errors.push(location + ': Drive file is not a supported JPEG, PNG, WebP, or AVIF image.');
  } else if (!Number.isSafeInteger(Orden) || Orden < 1) errors.push(location + ': Orden must be a positive integer.');
  else if (!alt) errors.push(location + ': Texto_alternativo is required.');
  else if (entry.photos.some(photo => photo.order === Orden || photo.file.id === fileId)) {
    errors.push(location + ': Duplicate photo order or Drive file for Producto_ID ' + id + '.');
  } else entry.photos.push({ file, alt, order: Orden });
}

const published = [...entries.values()].filter(({ item }) => item.Publicado === true);
const slugs = new Set();
for (const { id, slug, photos } of published) {
  if (slugs.has(slug)) errors.push('Duplicate published product URL for ID ' + id + '.');
  slugs.add(slug);
  if (!photos.length) errors.push(photoTab + ': No valid photo mapped for published product ' + id + '.');
}
if (errors.length) throw new Error('Catalog photo validation failed:\n' + errors.join('\n'));

await mkdir(imageDirectory, { recursive: true });
const downloaded = new Set();
for (const { item, id, slug, name, categoryId, photos } of published) {
  const images = [];
  for (const { file, alt } of photos.sort((first, second) => first.order - second.order)) {
    const fileName = file.md5Checksum + imageExtensions[file.mimeType];
    if (!downloaded.has(fileName)) {
      const contents = await get(drive + '/' + encodeURIComponent(file.id) + '?alt=media');
      await writeFile(imageDirectory + '/' + fileName, Buffer.from(await contents.arrayBuffer()));
      downloaded.add(fileName);
    }
    images.push({ src: '/images/catalog-sync/' + fileName, alt });
  }
  const [cover] = images;
  const regularPrice = number(item.Precio);
  const salePrice = number(item.Precio_Oferta);
  const promoted = regularPrice !== undefined && salePrice !== undefined && salePrice > 0 && salePrice < regularPrice;
  const description = String(item.Descripcion ?? '').trim();
  const attributes = Object.fromEntries(Object.entries(attributeColumns)
    .filter(([, column]) => item[column] !== undefined && item[column] !== '')
    .map(([key, column]) => [key, String(item[column]).trim()]));
  products.push({
    id, slug, name, categoryId, summary: description, description: description || undefined,
    image: cover.src, imageAlt: cover.alt, images, brand: item.Marca || undefined,
    price: promoted ? salePrice : regularPrice,
    available: item.Disponible === true && (number(item.Unidades) ?? 1) > 0,
    promoted, featured: item.Destacado === true, attributes,
  });
}

const snapshot = 'src/data/google-catalog.generated.json';
await writeFile(snapshot + '.tmp', JSON.stringify(products, null, 2) + '\n');
await rename(snapshot + '.tmp', snapshot);
console.log('Catalog synced: ' + products.length + ' published products.');

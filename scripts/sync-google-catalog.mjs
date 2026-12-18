import { createHash, createSign, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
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
const published = [];
const slugs = new Set();
const imageDirectory = 'public/images/catalog-sync';
const imageExtensions = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/avif': '.avif' };
const slugify = (value) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const blank = value => value === undefined || value === null || value === '';

function readNumber(value, column, location, { required = false, integer = false } = {}) {
  if (!required && blank(value)) return undefined;
  if (!Number.isFinite(value) || value < 0 || (integer && !Number.isSafeInteger(value))) {
    throw new Error(location + ': Invalid ' + column + '. Expected a non-negative ' + (integer ? 'integer.' : 'number.'));
  }
  return value;
}

function readCheckbox(value, column, location) {
  if (blank(value)) return false;
  if (typeof value !== 'boolean') throw new Error(location + ': Invalid ' + column + '. Use a checkbox.');
  return value;
}

async function writeAtomically(target, data) {
  const temporary = target + '.tmp-' + randomUUID();
  try {
    await writeFile(temporary, data);
    await rename(temporary, target);
  } finally {
    await rm(temporary, { force: true });
  }
}

const attributeColumns = {
  genero: 'Genero',
  color: 'Color',
  'color-lente': 'Color_Lente',
  'ancho-lente': 'Ancho_Lente',
  puente: 'Puente',
  varilla: 'Varilla',
  'unidades-caja': 'Unidades_Caja',
};

function productPhotos(files, id, folderName) {
  const numbered = [];
  const legacy = [];
  const prefix = id + '-';
  for (const file of files) {
    if (!imageExtensions[file.mimeType] || !/^[a-f0-9]{32}$/i.test(file.md5Checksum ?? '')) continue;
    const stem = basename(file.name, extname(file.name));
    if (stem === id) legacy.push({ file, order: 1 });
    else if (stem.startsWith(prefix)) {
      const suffix = stem.slice(prefix.length);
      const order = Number(suffix);
      if (/^[1-9]\d*$/.test(suffix) && Number.isSafeInteger(order)) numbered.push({ file, order });
    }
  }
  const photos = (numbered.length ? numbered : legacy).sort((first, second) => first.order - second.order);
  const location = folderName + ': product ' + id;
  if (!photos.length) throw new Error(location + ': No matching photo. Upload ' + id + '-1.webp.');
  for (const [index, photo] of photos.entries()) {
    if (photo.order === photos[index - 1]?.order) {
      throw new Error(location + ': Multiple photos use order ' + photo.order + '.');
    }
  }
  return photos;
}

for (const [index, [tab, [categoryId, folderName]]] of Object.entries(tabs).entries()) {
  const { values = [] } = sheet.valueRanges?.[index] ?? {};
  const folder = folders.find((item) => item.name === folderName && item.mimeType === 'application/vnd.google-apps.folder');
  if (!folder) throw new Error('Could not find image folder: ' + folderName);
  const [headers, ...rows] = values;
  for (const column of ['ID', 'Nombre', 'Precio', 'Publicado']) {
    if (!headers?.includes(column)) throw new Error(tab + ': Missing column ' + column);
  }
  const files = await listChildren(folder.id);
  for (const [rowIndex, row] of rows.entries()) {
    const item = Object.fromEntries(headers.map((header, index) => [header, row[index]]));
    const id = String(item.ID ?? '').trim();
    const location = tab + ' row ' + (rowIndex + 2) + ' (ID ' + (id || 'missing') + ')';
    if (!readCheckbox(item.Publicado, 'Publicado', location)) continue;
    const name = String(item.Nombre ?? '').trim();
    const slug = slugify(id);
    if (!slug || !name || slugs.has(slug)) {
      throw new Error(location + ': Missing name or missing/duplicate product ID.');
    }
    const regularPrice = readNumber(item.Precio, 'Precio', location, { required: true });
    const offer = readNumber(item.Precio_Oferta, 'Precio_Oferta', location);
    const units = readNumber(item.Unidades, 'Unidades', location, { integer: true });
    const available = readCheckbox(item.Disponible, 'Disponible', location) && (units ?? 1) > 0;
    const featured = readCheckbox(item.Destacado, 'Destacado', location);
    const promoted = offer !== undefined && offer > 0 && offer < regularPrice;
    slugs.add(slug);
    published.push({
      item, id, slug, name, categoryId, location, available, featured, promoted,
      price: promoted ? offer : regularPrice,
      originalPrice: promoted ? regularPrice : undefined,
      photos: productPhotos(files, id, folderName),
    });
  }
}

await mkdir(imageDirectory, { recursive: true });
const downloaded = new Set();
for (const { item, id, slug, name, categoryId, location, photos, price, originalPrice, available, promoted, featured } of published) {
  const images = [];
  for (const [index, { file }] of photos.entries()) {
    const fileName = file.md5Checksum + imageExtensions[file.mimeType];
    if (!downloaded.has(fileName)) {
      try {
        const contents = await get(drive + '/' + encodeURIComponent(file.id) + '?alt=media');
        const bytes = Buffer.from(await contents.arrayBuffer());
        if (createHash('md5').update(bytes).digest('hex') !== file.md5Checksum.toLowerCase()) {
          throw new Error('The downloaded content differs from the listed file.');
        }
        await writeAtomically(imageDirectory + '/' + fileName, bytes);
      } catch (error) {
        throw new Error(location + ': Could not import photo ' + file.name + '. ' + error.message, { cause: error });
      }
      downloaded.add(fileName);
    }
    const alt = index === 0 ? name : name + ' - Imagen ' + (index + 1);
    images.push({ src: '/images/catalog-sync/' + fileName, alt });
  }
  const [cover] = images;
  const description = String(item.Descripcion ?? '').trim();
  const attributes = Object.fromEntries(Object.entries(attributeColumns)
    .filter(([, column]) => item[column] !== undefined && item[column] !== '')
    .map(([key, column]) => [key, String(item[column]).trim()]));
  products.push({
    id, slug, name, categoryId, summary: description, description: description || undefined,
    image: cover.src, imageAlt: cover.alt, images, brand: item.Marca || undefined,
    price, originalPrice, available, promoted, featured, attributes,
  });
}

const snapshot = 'src/data/google-catalog.generated.json';
await writeAtomically(snapshot, JSON.stringify(products, null, 2) + '\n');
console.log('Catalog synced: ' + products.length + ' published products.');

import type { Product, ProductCategoryId } from '../../data/products';

const baseFields = [['promocion', 'Promoción'], ['genero', 'Género'], ['marca', 'Marca']] as const;
const frameColor = ['color', 'Color'] as const;
const frameFields = [...baseFields, frameColor] as const;
const kidsGenderOrder = ['Niño', 'Niña', 'Unisex'];
const categoryFields: Record<ProductCategoryId, ReadonlyArray<readonly [string, string]>> = {
  'gafas-con-formula': frameFields,
  'gafas-de-sol': [...frameFields, ['color-lente', 'Color de lente']],
  'lentes-de-contacto': baseFields,
  'gafas-kids': frameFields,
};

export const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim().replace(/\s+/g, ' ');
export const optionId = (value: string) => normalize(value).replace(/\s+/g, '-');
export const currency = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
export const PAGE_SIZE = 9;
export const sorts = [
  ['default','Por defecto'],['price-asc','Precio: de menor a mayor'],['price-desc','Precio: de mayor a menor'],
] as const;

export function catalogFields(category: ProductCategoryId, products: Product[]) {
  return categoryFields[category].map(([key, label]) => {
    const options = new Map<string, {id: string; label: string; count: number}>();
    for (const product of products) {
      for (const [id, value] of new Map(valuesFor(product, key).map(value => [optionId(value), value]))) {
        const current = options.get(id);
        if (current) current.count++;
        else options.set(id, {id, label: value, count: 1});
      }
    }
    const ordered = category === 'gafas-kids' && key === 'genero'
      ? kidsGenderOrder.flatMap(label => options.get(optionId(label)) ?? [])
      : [...options.values()].sort((a, b) => a.label.localeCompare(b.label, 'es'));
    return { key, label, options: ordered };
  });
}

const swatches: Record<string, string> = {'negro':'#222','transparente':'transparent','carey':'#92603d','dorado':'#c9a259','gris-humo':'#777d89','verde-oliva':'#657049','ambar':'#bb7c2e','cafe':'#744b37','rosa':'#de9fba','grafito':'#495261','azul':'#405d9c','morado':'#76538f'};
export const swatch = (id: string) => swatches[id];
export const isColorField = (key: string) => key === 'color' || key === 'color-lente';

export function valuesFor(product: Product, key: string): string[] {
  const value = key === 'marca' ? product.brand
    : key === 'promocion' ? (product.promoted ? 'En promoción' : undefined) : product.attributes?.[key];
  const variants = (product.variants ?? []).flatMap(variant => variant.attributes?.[key] ?? []);
  return [...(Array.isArray(value) ? value : value ? [value] : []), ...variants];
}

export type CatalogFields = ReturnType<typeof catalogFields>;
export type PriceBounds = [number, number] | null;

const isPrice = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0;

export function catalogPrice(product: Product): number | undefined {
  if (isPrice(product.price)) return product.price;
  const prices = (product.variants ?? []).flatMap(variant =>
    variant.available !== false && isPrice(variant.price) ? [variant.price] : [],
  );
  if (prices.length) return Math.min(...prices);
  return isPrice(product.demoPrice) ? product.demoPrice : undefined;
}

export function priceBounds(products: Product[]): PriceBounds {
  const prices = products.map(catalogPrice).filter(isPrice);
  return prices.length ? [Math.min(...prices), Math.max(...prices)] : null;
}

export function catalogState(raw: URLSearchParams, fields: CatalogFields, bounds: PriceBounds) {
  const params = new URLSearchParams();
  const query = raw.get('q')?.trim().slice(0, 120) ?? '';
  if (query) params.set('q', query);
  const facets = fields.flatMap(({key, options}) => {
    const values = raw.getAll(key).map(optionId);
    const applied = options.filter(({id}) => values.includes(id)).map(({id}) => id);
    applied.forEach(value => params.append(key, value));
    return applied.length ? [{key, applied}] : [];
  });
  let min = bounds?.[0];
  let max = bounds?.[1];
  if (bounds) {
    const price = (key: string, fallback: number) => {
      const value = raw.get(key);
      return value && /^\d{1,12}$/.test(value) ? Math.min(bounds[1], Math.max(bounds[0], Number(value))) : fallback;
    };
    const low = price('precioMin', bounds[0]);
    const high = price('precioMax', bounds[1]);
    min = Math.min(low, high);
    max = Math.max(low, high);
    if (min > bounds[0]) params.set('precioMin', String(min));
    if (max < bounds[1]) params.set('precioMax', String(max));
  }
  const sort = sorts.find(([key]) => key === raw.get('orden'))?.[0] ?? 'default';
  if (sort !== 'default') params.set('orden', sort);
  const rawPage = raw.get('page') ?? '';
  const page = /^\d{1,8}$/.test(rawPage) ? Math.max(1, Number(rawPage)) : 1;
  return { params, query, facets, min, max, sort, page };
}

export function selectProducts(products: Product[], categoryTitle: string, state: ReturnType<typeof catalogState>) {
  const terms = normalize(state.query).split(' ').filter(Boolean);
  const matches = products.filter(product => {
    const searchable = normalize([
      product.name, product.brand, product.manufacturer, product.model, product.slug,
      product.reference, product.sku, categoryTitle, product.summary,
      ...Object.values(product.attributes ?? {}).flat(),
      ...(product.variants ?? []).flatMap(variant => [
        variant.name, variant.sku, variant.reference, ...Object.values(variant.attributes ?? {}).flat(),
      ]),
    ].filter(Boolean).join(' '));
    if (!terms.every(term => searchable.includes(term))) return false;
    if (!state.facets.every(({key, applied}) => valuesFor(product, key).some(value => applied.includes(optionId(value))))) return false;
    const price = catalogPrice(product);
    if (state.params.has('precioMin') && (price === undefined || price < state.min!)) return false;
    if (state.params.has('precioMax') && (price === undefined || price > state.max!)) return false;
    return true;
  });
  if (state.sort === 'default') return matches;
  return matches.sort((left, right) => {
    const leftPrice = catalogPrice(left);
    const rightPrice = catalogPrice(right);
    if (leftPrice === undefined) return rightPrice === undefined ? 0 : 1;
    if (rightPrice === undefined) return -1;
    return state.sort === 'price-asc' ? leftPrice - rightPrice : rightPrice - leftPrice;
  });
}




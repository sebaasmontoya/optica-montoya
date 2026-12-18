import type { CartEntry, Product, ProductAttributes, ProductVariant } from '../../data/products';
import { getProductCategory, getProductImages, products } from '../../data/products';

export const CART_KEY = 'montoya-cart';
export const CART_CHANGE_EVENT = 'montoya-cart-change';
const currency = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

function findVariant(product: Product, variantId?: string): ProductVariant | undefined {
  if (!variantId) return undefined;
  return product.variants?.find((variant) => variant.id === variantId);
}

function normalizeSelections(
  product: Product,
  requested: Record<string, unknown> = {},
): Record<string, string> {
  const selections: Record<string, string> = {};
  const legacyLabels: Record<string, string[]> = {
    color: ['Color de muestra', 'Tono de muestra', 'Color de referencia'],
  };

  for (const option of product.requestOptions ?? []) {
    const candidateValues = [
      requested[option.label],
      requested[option.key],
      ...(legacyLabels[option.key] ?? []).map((label) => requested[label]),
    ];
    const value = candidateValues.find(
      (candidate): candidate is string =>
        typeof candidate === 'string' && option.values.includes(candidate),
    );
    if (value) selections[option.label] = value;
  }

  return selections;
}

export function createCartEntry(
  product: Product,
  variantId?: string,
  requestedSelections: Record<string, unknown> = {},
  quantity = 1,
): CartEntry {
  const variant = findVariant(product, variantId);
  const selections = normalizeSelections(product, requestedSelections);
  const gallery = variant?.images?.length ? variant.images : getProductImages(product);
  const attributes: ProductAttributes = {
    ...(product.attributes ?? {}),
    ...(variant?.attributes ?? {}),
  };
  const optionKey = Object.entries(selections)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([label, value]) => label + '=' + value)
    .join('|');
  const stableVariantId = variant?.id ?? '';
  const lineId = product.id + '|' + stableVariantId + '|' + encodeURIComponent(optionKey);
  const price = typeof variant?.price === 'number' ? variant.price : product.price;
  const reference = variant?.reference ?? product.reference;
  const sku = variant?.sku ?? product.sku;

  return {
    lineId,
    productId: product.id,
    slug: product.slug,
    name: product.name,
    category: getProductCategory(product.categoryId).title,
    image: gallery[0]?.src ?? product.image,
    imageAlt: gallery[0]?.alt ?? product.imageAlt,
    quantity: Math.max(1, Math.min(99, Math.floor(quantity) || 1)),
    ...(variant ? { variantId: variant.id, variantName: variant.name } : {}),
    ...(product.brand ? { brand: product.brand } : {}),
    ...(product.manufacturer ? { manufacturer: product.manufacturer } : {}),
    ...(product.model ? { model: product.model } : {}),
    ...(reference ? { reference } : {}),
    ...(sku ? { sku } : {}),
    ...(typeof price === 'number' ? { price } : {}),
    ...(product.priceScope ? { priceScope: product.priceScope } : {}),
    ...(product.priceUnit ? { priceUnit: product.priceUnit } : {}),
    ...(Object.keys(attributes).length ? { attributes } : {}),
    ...(variant?.attributes ? { variantAttributes: variant.attributes } : {}),
    selections,
    productUrl: '/catalogo/' + product.slug,
  };
}

export function readCart(): CartEntry[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(CART_KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];

    const normalized = new Map<string, CartEntry>();
    for (const entry of saved as unknown[]) {
      if (!entry || typeof entry !== 'object') continue;
      const candidate = entry as Partial<CartEntry> & { options?: Record<string, unknown> };
      if (typeof candidate.productId !== 'string') continue;
      const product = products.find((item) => item.id === candidate.productId);
      if (!product) continue;

      const rawSelections = candidate.selections ?? candidate.options ?? {};
      const variant = findVariant(product, candidate.variantId);
      const quantity = typeof candidate.quantity === 'number' && Number.isFinite(candidate.quantity)
        ? Math.max(1, Math.min(99, Math.floor(candidate.quantity)))
        : 1;
      const item = createCartEntry(product, variant?.id, rawSelections, quantity);
      const existing = normalized.get(item.lineId);
      normalized.set(item.lineId, existing
        ? { ...existing, quantity: Math.min(99, existing.quantity + item.quantity) }
        : item);
    }
    return [...normalized.values()];
  } catch {
    return [];
  }
}

function writeCart(items: CartEntry[]) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    const count = items.reduce((total, item) => total + item.quantity, 0);
    window.dispatchEvent(new CustomEvent(CART_CHANGE_EVENT, { detail: { items, count } }));
    return true;
  } catch {
    return false;
  }
}

export function addToCart(
  product: Product,
  variantId?: string,
  selections: Record<string, string> = {},
  quantity = 1,
) {
  if (product.available === false) return false;
  const variant = findVariant(product, variantId);
  if (variantId && !variant) return false;
  if (variant?.available === false) return false;

  const entry = createCartEntry(product, variant?.id, selections, quantity);
  const current = readCart();
  const existing = current.find((item) => item.lineId === entry.lineId);
  const updated = existing
    ? current.map((item) => item.lineId === entry.lineId
      ? { ...item, quantity: Math.min(99, item.quantity + entry.quantity) }
      : item)
    : [...current, entry];
  return writeCart(updated);
}

export function setCartQuantity(lineId: string, quantity: number) {
  const current = readCart();
  if (!current.some((item) => item.lineId === lineId)) return false;
  const updated = current.map((item) => item.lineId === lineId
    ? { ...item, quantity: Math.max(1, Math.min(99, Math.floor(quantity) || 1)) }
    : item);
  return writeCart(updated);
}

export function removeFromCart(lineId: string) {
  return writeCart(readCart().filter((item) => item.lineId !== lineId));
}

export function removeCartLines(lineIds: ReadonlySet<string>) {
  return writeCart(readCart().filter(item => !lineIds.has(item.lineId)));
}

export function clearCart() {
  return writeCart([]);
}

export function formatPrice(price: number) {
  return currency.format(price);
}

export function cartSubtotal(items: CartEntry[]) {
  if (items.length === 0 || items.some((item) => typeof item.price !== 'number' || !Number.isFinite(item.price))) {
    return undefined;
  }
  return items.reduce((sum, item) => sum + item.price! * item.quantity, 0);
}

function formatAttribute(value: string | string[]) {
  return Array.isArray(value) ? value.join(', ') : value;
}

export function formatWhatsappMessage(items: CartEntry[]) {
  const total = cartSubtotal(items);
  const lines = ['Hola, estoy interesado en los siguientes productos de Óptica Montoya:', ''];

  items.forEach((item, index) => {
    lines.push((index + 1) + '. ' + item.name);
    if (item.brand) lines.push('   Marca: ' + item.brand);
    if (item.manufacturer) lines.push('   Fabricante: ' + item.manufacturer);
    if (item.model) lines.push('   Modelo: ' + item.model);
    if (item.reference) lines.push('   Referencia: ' + item.reference);
    if (item.sku) lines.push('   SKU: ' + item.sku);
    if (item.variantName) lines.push('   Variante: ' + item.variantName);
    for (const [key, value] of Object.entries(item.variantAttributes ?? {})) {
      lines.push('   ' + key.replace(/-/g, ' ') + ': ' + formatAttribute(value));
    }
    for (const [label, value] of Object.entries(item.selections)) {
      lines.push('   ' + label + ': ' + value);
    }
    lines.push('   Cantidad: ' + item.quantity);
    if (typeof item.price === 'number') {
      lines.push('   Precio unitario: ' + currency.format(item.price));
      lines.push('   Total de línea: ' + currency.format(item.price * item.quantity));
    }
    if (item.priceUnit) lines.push('   Presentación: ' + item.priceUnit);
    if (item.productUrl) {
      lines.push('   Ver producto: ' + new URL(item.productUrl, window.location.origin).toString());
    }
  });

  if (typeof total === 'number') lines.push('', 'Total estimado: ' + currency.format(total));
  lines.push('', 'Agradezco confirmar disponibilidad, presentación y precio.');
  return lines.join('\n');
}

export function whatsappDraftUrl(number: string | undefined, items: CartEntry[]) {
  const phone = number?.replace(/\D/g, '');
  if (!phone || phone.length < 7 || phone.length > 15 || items.length === 0) return undefined;
  return 'https://wa.me/' + phone + '?text=' + encodeURIComponent(formatWhatsappMessage(items));
}

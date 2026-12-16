export type ProductCategoryId =
  | 'gafas-con-formula'
  | 'gafas-de-sol'
  | 'lentes-de-contacto'
  | 'gafas-kids';

export type ProductAttributeValue = string | string[];
export type ProductAttributes = Record<string, ProductAttributeValue>;

export interface ProductImage {
  src: string;
  alt: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  sku?: string;
  reference?: string;
  price?: number;
  available?: boolean;
  attributes?: ProductAttributes;
  images?: ProductImage[];
}

export interface ProductRequestOption {
  /** URL-friendly attribute key, such as color or forma. */
  key: string;
  /** Visible wording must make provisional choices clear. */
  label: string;
  values: string[];
}

export interface ProductCategory {
  id: ProductCategoryId;
  href: string;
  title: string;
  description: string;
  /** Kept for compatibility with the older fragment links. */
  anchor?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categoryId: ProductCategoryId;
  summary: string;
  description?: string;
  image: string;
  imageAlt: string;
  images?: ProductImage[];
  brand?: string;
  manufacturer?: string;
  model?: string;
  reference?: string;
  sku?: string;
  /** Only add a price after it has been confirmed by Óptica Montoya. */
  price?: number;
  /** Fictional display price for the catalog preview. */
  demoPrice?: number;
  /** Confirmed regular price when the imported product is on sale. */
  originalPrice?: number;
  /** Use when a confirmed frame price applies to the frame alone. */
  priceScope?: 'frame' | 'package' | 'product';
  priceUnit?: string;
  attributes?: ProductAttributes;
  variants?: ProductVariant[];
  /** Preference examples are not sellable inventory variants. */
  requestOptions?: ProductRequestOption[];
  available?: boolean;
  promoted?: boolean;
  featured?: boolean;
  provisional?: boolean;
  specificationSources?: string[];
}

export interface CartEntry {
  lineId: string;
  productId: string;
  slug: string;
  name: string;
  category: string;
  image: string;
  imageAlt: string;
  quantity: number;
  variantId?: string;
  variantName?: string;
  brand?: string;
  manufacturer?: string;
  model?: string;
  reference?: string;
  sku?: string;
  price?: number;
  priceScope?: Product['priceScope'];
  priceUnit?: string;
  attributes?: ProductAttributes;
  variantAttributes?: ProductAttributes;
  selections: Record<string, string>;
  productUrl: string;
}

export const productCategories: ProductCategory[] = [
  {
    id: 'gafas-con-formula',
    href: '/catalogo/gafas-oftalmicas',
    anchor: 'formula',
    title: 'Gafas oftálmicas',
    description: 'Monturas para tu día a día. Los precios, las características y la disponibilidad de esta selección son de muestra.',
  },
  {
    id: 'gafas-de-sol',
    href: '/catalogo/gafas-de-sol',
    anchor: 'sol',
    title: 'Gafas de sol',
    description: 'Siluetas para exteriores. Los precios, las características y la disponibilidad de esta selección son de muestra.',
  },
  {
    id: 'lentes-de-contacto',
    href: '/catalogo/lentes-de-contacto',
    anchor: 'contacto',
    title: 'Lentes de contacto',
    description: 'Productos de referencia para iniciar una consulta. Verifica la presentación y las especificaciones con la óptica.',
  },
  {
    id: 'gafas-kids',
    href: '/catalogo/gafas-kids',
    anchor: 'kids',
    title: 'Gafas Kids',
    description: 'Monturas infantiles de demostración. Confirma las características, la talla y el precio con la óptica.',
  },
];

// Existing image references and contact-lens records.
const referenceProducts: Product[] = [
  {
    id: 'neil-large',
    slug: 'neil-large',
    name: 'Neil Large dorado',
    categoryId: 'gafas-con-formula',
    summary: 'Referencia visual de una montura oftálmica en tono dorado.',
    description: 'Imagen de referencia para mostrar una opción de estilo. Confirma el modelo, las características y la disponibilidad con la óptica.',
    image: '/images/catalog/imagenes_optica_codex/monturas/01-neil-large-dorado.png',
    imageAlt: 'Montura Neil Large dorada; imagen de referencia, inventario por confirmar.',
    attributes: { color: 'Dorado' },
    requestOptions: [{ key: 'color', label: 'Color de preferencia (referencia)', values: ['Dorado'] }],
    provisional: true,
  },
  {
    id: 'lily',
    slug: 'lily',
    name: 'Lily transparente',
    categoryId: 'gafas-con-formula',
    summary: 'Referencia visual de una montura óptica transparente.',
    description: 'Imagen de referencia para mostrar una opción de estilo. Confirma el modelo, las características y la disponibilidad con la óptica.',
    image: '/images/catalog/imagenes_optica_codex/monturas/02-lily-transparente.png',
    imageAlt: 'Montura Lily transparente; imagen de referencia, inventario por confirmar.',
    attributes: { color: 'Transparente' },
    requestOptions: [{ key: 'color', label: 'Color de preferencia (referencia)', values: ['Transparente'] }],
    provisional: true,
  },
  {
    id: 'marco',
    slug: 'marco',
    name: 'Marco carey',
    categoryId: 'gafas-con-formula',
    summary: 'Referencia visual de una montura óptica con acabado carey.',
    description: 'Imagen de referencia para mostrar una opción de estilo. Confirma el modelo, las características y la disponibilidad con la óptica.',
    image: '/images/catalog/imagenes_optica_codex/monturas/03-marco-carey-detalle.png',
    imageAlt: 'Montura Marco de acabado carey; imagen de referencia, inventario por confirmar.',
    attributes: { color: 'Carey' },
    requestOptions: [{ key: 'color', label: 'Color de preferencia (referencia)', values: ['Carey'] }],
    provisional: true,
  },
  {
    id: 'alfred-sol',
    slug: 'alfred-sol',
    name: 'Alfred · gafas de sol',
    categoryId: 'gafas-de-sol',
    summary: 'Referencia visual de gafas de sol para explorar una silueta.',
    description: 'Imagen de referencia para mostrar una opción de estilo. No confirma existencias ni protección UV; consulta las características verificadas con la óptica.',
    image: '/images/catalog/imagenes_optica_codex/monturas/04-alfred-gafas-sol.png',
    imageAlt: 'Gafas Alfred para sol; imagen de referencia, inventario y características por confirmar.',
    attributes: { color: 'Dorado' },
    requestOptions: [{ key: 'color', label: 'Color de preferencia (referencia)', values: ['Dorado'] }],
    provisional: true,
  },
  {
    id: 'biofinity-energys',
    slug: 'biofinity-energys',
    name: 'Biofinity Energys',
    categoryId: 'lentes-de-contacto',
    summary: 'Referencia de producto Biofinity Energys; consulta su presentación y disponibilidad.',
    description: 'La imagen y el nombre identifican una familia de producto de referencia. Confirma presentación, compatibilidad y especificaciones con la óptica.',
    image: '/images/catalog/imagenes_optica_codex/biofinity/biofinity-energys.png',
    imageAlt: 'Empaque Biofinity Energys; imagen de referencia, presentación e inventario por confirmar.',
    brand: 'Biofinity',
    manufacturer: 'CooperVision',
    model: 'Energys',
    attributes: { familia: 'Biofinity', reemplazo: 'Mensual' },
    specificationSources: ['https://coopervision.com/contact-lenses/biofinity-energys'],
    provisional: true,
  },
  {
    id: 'biofinity-multifocal',
    slug: 'biofinity-multifocal',
    name: 'Biofinity Multifocal',
    categoryId: 'lentes-de-contacto',
    summary: 'Referencia de producto Biofinity Multifocal; consulta su presentación y disponibilidad.',
    description: 'La imagen y el nombre identifican una familia de producto de referencia. Confirma presentación, compatibilidad y especificaciones con la óptica.',
    image: '/images/catalog/imagenes_optica_codex/biofinity/biofinity-multifocal.png',
    imageAlt: 'Empaque Biofinity Multifocal; imagen de referencia, presentación e inventario por confirmar.',
    brand: 'Biofinity',
    manufacturer: 'CooperVision',
    model: 'Multifocal',
    attributes: { familia: 'Biofinity', reemplazo: 'Mensual', 'tipo-de-correccion': 'Multifocal' },
    specificationSources: ['https://coopervision.com/contact-lenses/biofinity-multifocal'],
    provisional: true,
  },
  {
    id: 'biofinity',
    slug: 'biofinity',
    name: 'Familia Biofinity',
    categoryId: 'lentes-de-contacto',
    summary: 'Imagen de referencia de la familia Biofinity.',
    description: 'Consulta las presentaciones disponibles y sus especificaciones con la óptica.',
    image: '/images/catalog/imagenes_optica_codex/biofinity/biofinity-familia-miniatura.png',
    imageAlt: 'Miniatura de la familia Biofinity; imagen de referencia.',
    brand: 'Biofinity',
    manufacturer: 'CooperVision',
    attributes: { familia: 'Biofinity' },
    provisional: true,
  },
  {
    id: 'montura-kids',
    slug: 'montura-kids',
    name: 'Montura Kids',
    categoryId: 'gafas-kids',
    summary: 'Referencia visual de monturas para niños; modelo y características por confirmar.',
    description: 'Fotografía provisional. Consulta la disponibilidad, las dimensiones y cualquier recomendación de edad con la óptica.',
    image: '/images/catalog/glasses-white.jpg',
    imageAlt: 'Montura óptica sobre fondo claro; imagen provisional para la categoría Kids.',
    provisional: true,
  },
  {
    id: 'formula-arco',
    slug: 'arco',
    name: 'Arco',
    categoryId: 'gafas-con-formula',
    summary: 'Referencia de forma redondeada para explorar un perfil clásico.',
    description: 'Fotografía editorial provisional. El nombre, los colores y las opciones son referencias de muestra, no un inventario confirmado.',
    image: '/images/catalog/glasses-paper.jpg',
    imageAlt: 'Gafas sobre un libro; fotografía provisional de Unsplash.',
    attributes: { forma: 'Redonda', color: ['Carey', 'Negro', 'Transparente'] },
    requestOptions: [{ key: 'color', label: 'Color de preferencia (muestra)', values: ['Carey', 'Negro', 'Transparente'] }],
    provisional: true,
  },
  {
    id: 'formula-norte',
    slug: 'norte',
    name: 'Norte',
    categoryId: 'gafas-con-formula',
    summary: 'Referencia de líneas rectangulares para explorar proporciones.',
    description: 'Fotografía editorial provisional. El nombre, los colores y las opciones son referencias de muestra, no un inventario confirmado.',
    image: '/images/catalog/glasses-white.jpg',
    imageAlt: 'Gafas sobre una superficie clara; fotografía provisional de Unsplash.',
    attributes: { forma: 'Rectangular', color: ['Negro', 'Gris humo', 'Carey'] },
    requestOptions: [{ key: 'color', label: 'Color de preferencia (muestra)', values: ['Negro', 'Gris humo', 'Carey'] }],
    provisional: true,
  },
  {
    id: 'formula-bruma',
    slug: 'bruma',
    name: 'Bruma',
    categoryId: 'gafas-con-formula',
    summary: 'Referencia de una montura suave en tonos cálidos.',
    description: 'Fotografía editorial provisional. El nombre, los colores y las opciones son referencias de muestra, no un inventario confirmado.',
    image: '/images/catalog/glasses-case.jpg',
    imageAlt: 'Gafas dentro de un estuche; fotografía provisional de Unsplash.',
    attributes: { color: ['Ámbar', 'Negro', 'Verde oliva'] },
    requestOptions: [{ key: 'color', label: 'Color de preferencia (muestra)', values: ['Ámbar', 'Negro', 'Verde oliva'] }],
    provisional: true,
  },
  {
    id: 'sol-marea',
    slug: 'marea',
    name: 'Marea',
    categoryId: 'gafas-de-sol',
    summary: 'Referencia de una silueta amplia para exteriores.',
    description: 'Fotografía editorial provisional. El nombre, los tonos y las opciones son referencias de muestra, no un inventario confirmado.',
    image: '/images/catalog/sunglasses-white.jpg',
    imageAlt: 'Gafas de sol sobre fondo blanco; fotografía provisional de Unsplash.',
    attributes: { color: ['Negro', 'Carey', 'Rosa'] },
    requestOptions: [{ key: 'color', label: 'Color de preferencia (muestra)', values: ['Negro', 'Carey', 'Rosa'] }],
    provisional: true,
  },
  {
    id: 'sol-horizonte',
    slug: 'horizonte',
    name: 'Horizonte',
    categoryId: 'gafas-de-sol',
    summary: 'Referencia de gafas de sol para combinar con una rutina al aire libre.',
    description: 'Fotografía editorial provisional. El nombre, los tonos y las opciones son referencias de muestra, no un inventario confirmado.',
    image: '/images/catalog/sunglasses-portrait.jpg',
    imageAlt: 'Persona con gafas de sol; fotografía provisional de Unsplash.',
    attributes: { color: ['Café', 'Grafito', 'Dorado'] },
    requestOptions: [{ key: 'color', label: 'Color de preferencia (muestra)', values: ['Café', 'Grafito', 'Dorado'] }],
    provisional: true,
  },
  {
    id: 'sol-duna',
    slug: 'duna',
    name: 'Duna',
    categoryId: 'gafas-de-sol',
    summary: 'Referencia de líneas retro para explorar con calma.',
    description: 'Fotografía editorial provisional. El nombre, los tonos y las opciones son referencias de muestra, no un inventario confirmado.',
    image: '/images/catalog/sunglasses-desert.jpg',
    imageAlt: 'Retrato exterior con gafas de sol; fotografía provisional de Unsplash.',
    attributes: { color: ['Café', 'Negro', 'Verde oliva'] },
    requestOptions: [{ key: 'color', label: 'Color de preferencia (muestra)', values: ['Café', 'Negro', 'Verde oliva'] }],
    provisional: true,
  },
  {
    id: 'contacto-diario',
    slug: 'lente-diario',
    name: 'Uso diario',
    categoryId: 'lentes-de-contacto',
    summary: 'Ilustración conceptual de lentes de contacto; producto y presentación por confirmar.',
    description: 'La ilustración no representa una marca ni una caja disponible. Consulta opciones y compatibilidad con un profesional.',
    image: '/images/catalog/contact-lens-circle.svg',
    imageAlt: 'Ilustración conceptual de un lente de contacto.',
    provisional: true,
  },
  {
    id: 'contacto-mensual',
    slug: 'lente-mensual',
    name: 'Uso mensual',
    categoryId: 'lentes-de-contacto',
    summary: 'Ilustración conceptual de lentes de contacto; producto y presentación por confirmar.',
    description: 'La ilustración no representa una marca ni una caja disponible. Consulta opciones y compatibilidad con un profesional.',
    image: '/images/catalog/contact-lens-orbit.svg',
    imageAlt: 'Ilustración conceptual de lentes de contacto.',
    provisional: true,
  },
  {
    id: 'contacto-consulta',
    slug: 'consulta-lentes',
    name: 'Consulta de lentes',
    categoryId: 'lentes-de-contacto',
    summary: 'Referencia visual para solicitar orientación profesional.',
    description: 'La ilustración no representa una marca ni una caja disponible. Consulta opciones y compatibilidad con un profesional.',
    image: '/images/catalog/contact-lens-pair.svg',
    imageAlt: 'Ilustración conceptual de dos lentes de contacto.',
    provisional: true,
  },
];

type EyewearCategory = Exclude<ProductCategoryId, 'lentes-de-contacto'>;
type DemoData = Pick<Product, 'brand' | 'demoPrice' | 'attributes'>;

const demoById: Partial<Record<string, DemoData>> = {
  'neil-large': { brand: 'Meridiano', demoPrice: 249900, attributes: { genero: 'Unisex', forma: 'Redonda', material: 'Metal', tamano: 'Grande', disponibilidad: 'Disponible (muestra)' } },
  lily: { brand: 'Nimbo', demoPrice: 219900, attributes: { genero: 'Mujer', forma: 'Ovalada', material: 'Acetato', tamano: 'Mediana', disponibilidad: 'Disponible (muestra)' } },
  marco: { brand: 'Meridiano', demoPrice: 279900, attributes: { genero: 'Unisex', forma: 'Cuadrada', material: 'Acetato', tamano: 'Mediana', disponibilidad: 'Disponible (muestra)' } },
  'formula-arco': { brand: 'Línea Cedro', demoPrice: 189900, attributes: { genero: 'Unisex', material: 'Acetato', tamano: 'Pequeña', disponibilidad: 'Disponible (muestra)' } },
  'formula-norte': { brand: 'Nimbo', demoPrice: 239900, attributes: { genero: 'Hombre', material: 'TR90', tamano: 'Grande', disponibilidad: 'Agotado (muestra)' } },
  'formula-bruma': { brand: 'Línea Cedro', demoPrice: 259900, attributes: { genero: 'Mujer', forma: 'Ovalada', material: 'Titanio', tamano: 'Mediana', disponibilidad: 'Disponible (muestra)' } },
  'alfred-sol': { brand: 'Meridiano', demoPrice: 329900, attributes: { genero: 'Unisex', forma: 'Aviador', material: 'Metal', tamano: 'Grande', 'color-lente': 'Café', polarizacion: 'Sí', disponibilidad: 'Disponible (muestra)' } },
  'sol-marea': { brand: 'Nimbo', demoPrice: 259900, attributes: { genero: 'Mujer', forma: 'Cuadrada', material: 'Acetato', tamano: 'Grande', 'color-lente': 'Negro', polarizacion: 'No', disponibilidad: 'Disponible (muestra)' } },
  'sol-horizonte': { brand: 'Línea Cedro', demoPrice: 299900, attributes: { genero: 'Hombre', forma: 'Rectangular', material: 'TR90', tamano: 'Mediana', 'color-lente': 'Grafito', polarizacion: 'Sí', disponibilidad: 'Agotado (muestra)' } },
  'sol-duna': { brand: 'Meridiano', demoPrice: 289900, attributes: { genero: 'Unisex', forma: 'Redonda', material: 'Acetato', tamano: 'Mediana', 'color-lente': 'Ámbar', polarizacion: 'No', disponibilidad: 'Disponible (muestra)' } },
  'montura-kids': { brand: 'Brote Junior', demoPrice: 139900, attributes: { color: 'Transparente', forma: 'Ovalada', material: 'TR90', tamano: 'Pequeña', edad: '5–7 años', flexibilidad: 'Flexible', disponibilidad: 'Disponible (muestra)' } },
};

function demoEyewear(
  slug: string, name: string, categoryId: EyewearCategory, imageFile: string,
  brand: string, demoPrice: number, attributes: ProductAttributes,
): Product {
  return {
    id: slug,
    slug,
    name,
    categoryId,
    summary: 'Montura de demostración con fotografía de referencia.',
    image: '/images/catalog/' + imageFile,
    imageAlt: 'Fotografía de referencia de una montura para ' + name,
    provisional: true,
    demoPrice,
    brand,
    attributes,
    promoted: categoryId === 'gafas-con-formula',
  };
}

const additionalDemoProducts: Product[] = [
  demoEyewear('salvia-optica', 'Salvia', 'gafas-con-formula', 'glasses-case.jpg', 'Línea Cedro', 209900, { color: 'Verde oliva', forma: 'Hexagonal', material: 'Metal', genero: 'Unisex', tamano: 'Pequeña', disponibilidad: 'Disponible (muestra)' }),
  demoEyewear('olivia-optica', 'Olivia', 'gafas-con-formula', 'glasses-paper.jpg', 'Nimbo', 299900, { color: 'Rosa', forma: 'Ojo de gato', material: 'Acetato', genero: 'Mujer', tamano: 'Mediana', disponibilidad: 'Agotado (muestra)' }),
  demoEyewear('costa-sol', 'Costa', 'gafas-de-sol', 'sunglasses-white.jpg', 'Meridiano', 229900, { color: 'Negro', forma: 'Rectangular', material: 'TR90', genero: 'Unisex', tamano: 'Mediana', 'color-lente': 'Negro', polarizacion: 'No', disponibilidad: 'Disponible (muestra)' }),
  demoEyewear('estela-sol', 'Estela', 'gafas-de-sol', 'sunglasses-portrait.jpg', 'Nimbo', 349900, { color: 'Carey', forma: 'Ojo de gato', material: 'Acetato', genero: 'Mujer', tamano: 'Grande', 'color-lente': 'Café', polarizacion: 'Sí', disponibilidad: 'Disponible (muestra)' }),
  demoEyewear('cala-sol', 'Cala', 'gafas-de-sol', 'sunglasses-desert.jpg', 'Línea Cedro', 309900, { color: 'Dorado', forma: 'Ovalada', material: 'Metal', genero: 'Unisex', tamano: 'Pequeña', 'color-lente': 'Verde oliva', polarizacion: 'Sí', disponibilidad: 'Agotado (muestra)' }),
  demoEyewear('cenit-sol', 'Cenit', 'gafas-de-sol', 'imagenes_optica_codex/monturas/04-alfred-gafas-sol.png', 'Meridiano', 369900, { color: 'Grafito', forma: 'Aviador', material: 'Titanio', genero: 'Hombre', tamano: 'Grande', 'color-lente': 'Grafito', polarizacion: 'No', disponibilidad: 'Disponible (muestra)' }),
  demoEyewear('cometa-kids', 'Cometa', 'gafas-kids', 'glasses-paper.jpg', 'Brote Junior', 119900, { genero: 'Niño', color: 'Azul', forma: 'Redonda', material: 'TR90', tamano: 'Pequeña', edad: '4–6 años', flexibilidad: 'Flexible', disponibilidad: 'Disponible (muestra)' }),
  demoEyewear('mora-kids', 'Mora', 'gafas-kids', 'glasses-case.jpg', 'Punto Mini', 149900, { genero: 'Niña', color: 'Morado', forma: 'Ojo de gato', material: 'Acetato', tamano: 'Mediana', edad: '8–10 años', flexibilidad: 'Semiflexible', disponibilidad: 'Agotado (muestra)' }),
  demoEyewear('nube-kids', 'Nube', 'gafas-kids', 'imagenes_optica_codex/monturas/02-lily-transparente.png', 'Brote Junior', 129900, { genero: 'Unisex', color: 'Transparente', forma: 'Ovalada', material: 'TR90', tamano: 'Pequeña', edad: '5–7 años', flexibilidad: 'Flexible', disponibilidad: 'Disponible (muestra)' }),
  demoEyewear('trebol-kids', 'Trébol', 'gafas-kids', 'glasses-white.jpg', 'Punto Mini', 159900, { genero: 'Unisex', color: 'Verde oliva', forma: 'Rectangular', material: 'Acetato', tamano: 'Mediana', edad: '8–10 años', flexibilidad: 'Semiflexible', disponibilidad: 'Disponible (muestra)' }),
  demoEyewear('chispita-kids', 'Chispita', 'gafas-kids', 'glasses-paper.jpg', 'Brote Junior', 109900, { genero: 'Niña', color: 'Rosa', forma: 'Redonda', material: 'TR90', tamano: 'Pequeña', edad: '4–6 años', flexibilidad: 'Flexible', disponibilidad: 'Disponible (muestra)' }),
  demoEyewear('lince-kids', 'Lince', 'gafas-kids', 'imagenes_optica_codex/monturas/03-marco-carey-detalle.png', 'Punto Mini', 169900, { genero: 'Niño', color: 'Carey', forma: 'Cuadrada', material: 'Acetato', tamano: 'Mediana', edad: '10–12 años', flexibilidad: 'Semiflexible', disponibilidad: 'Agotado (muestra)' }),
  demoEyewear('lucero-kids', 'Lucero', 'gafas-kids', 'imagenes_optica_codex/monturas/01-neil-large-dorado.png', 'Brote Junior', 179900, { genero: 'Unisex', color: 'Dorado', forma: 'Ovalada', material: 'Metal', tamano: 'Mediana', edad: '10–12 años', flexibilidad: 'Rígida', disponibilidad: 'Disponible (muestra)' }),
];

const demoProducts: Product[] = [
  ...referenceProducts.map((product) => {
    const demo = demoById[product.id];
    if (!demo) return product;
    return {
      ...product,
      ...demo,
      attributes: { ...product.attributes, ...demo.attributes },
      promoted: product.categoryId === 'gafas-con-formula',
    };
  }),
  ...additionalDemoProducts,
];

const snapshots = import.meta.glob<Product[]>('./google-catalog.generated.json', {
  eager: true,
  import: 'default',
});

const syncedProducts = snapshots['./google-catalog.generated.json'];
export const usesGoogleCatalog = syncedProducts !== undefined;
export const products = syncedProducts ?? demoProducts;

export const featuredProducts = usesGoogleCatalog
  ? products.filter((product) => product.featured || product.promoted)
  : products.filter((product) =>
    product.categoryId !== 'lentes-de-contacto' || product.id === 'biofinity-energys',
  );

export const getProductCategory = (categoryId: ProductCategoryId) =>
  productCategories.find((category) => category.id === categoryId)!;

export const getProductBySlug = (slug: string) =>
  products.find((product) => product.slug === slug);

export function getProductImages(product: Product): ProductImage[] {
  return product.images?.length
    ? product.images
    : [{ src: product.image, alt: product.imageAlt }];
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return products
    .filter((candidate) => candidate.id !== product.id)
    .map((candidate, index) => {
      let score = candidate.categoryId === product.categoryId ? 3 : 0;
      if (product.brand && candidate.brand === product.brand) score += 3;
      const productFamily = product.attributes?.familia;
      const candidateFamily = candidate.attributes?.familia;
      if (typeof productFamily === 'string' && productFamily === candidateFamily) score += 4;
      return { candidate, index, score };
    })
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .slice(0, limit)
    .map((item) => item.candidate);
}

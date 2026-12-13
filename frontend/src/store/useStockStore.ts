import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CategoryConfig {
  grupo: string;
  opciones: string[];
  variantGroupId: string; // 'none' or group id
  hasVisualVariants?: boolean; // Permite variantes visuales: Colores y/o Textos con fotos y swatches
  customAttributeLabel?: string; // Nombre de la etiqueta del atributo textual (ej: "Forma", "Modelo", "Tono")
}

export const COMMON_COLORS: { name: string; hex: string }[] = [
  { name: 'Negro', hex: '#18181b' },
  { name: 'Blanco', hex: '#ffffff' },
  { name: 'Gris', hex: '#64748b' },
  { name: 'Rosa', hex: '#f472b6' },
  { name: 'Rojo', hex: '#dc2626' },
  { name: 'Verde', hex: '#16a34a' },
  { name: 'Azul', hex: '#2563eb' },
  { name: 'Dorado', hex: '#eab308' },
  { name: 'Plateado', hex: '#cbd5e1' },
  { name: 'Beige', hex: '#d4b996' },
  { name: 'Marrón', hex: '#78350f' },
  { name: 'Violeta', hex: '#9333ea' },
  { name: 'Naranja', hex: '#f97316' },
  { name: 'Amarillo', hex: '#facc15' },
];

export function getColorHex(colorName?: string | null, customHex?: string | null): string {
  if (customHex && customHex.startsWith('#')) return customHex;
  if (!colorName) return '#e2e8f0';
  const clean = colorName.trim().toLowerCase();
  const found = COMMON_COLORS.find(c => c.name.toLowerCase() === clean || clean.includes(c.name.toLowerCase()));
  if (found) return found.hex;
  if (clean === 'negro' || clean === 'black') return '#18181b';
  if (clean === 'blanco' || clean === 'white') return '#ffffff';
  if (clean === 'verde' || clean === 'green') return '#16a34a';
  if (clean === 'rosa' || clean === 'pink') return '#f472b6';
  if (clean === 'gris' || clean === 'grey' || clean === 'gray') return '#64748b';
  if (clean === 'rojo' || clean === 'red') return '#dc2626';
  if (clean === 'azul' || clean === 'blue') return '#2563eb';
  if (clean === 'dorado' || clean === 'oro' || clean === 'gold') return '#eab308';
  if (clean === 'plateado' || clean === 'plata' || clean === 'silver') return '#cbd5e1';
  return '#94a3b8';
}

export interface VariantOption {
  value: string;
  description: string;
}

export interface VariantGroupConfig {
  id: string;
  name: string;
  options: VariantOption[];
}

export const DEFAULT_VARIANT_GROUPS: VariantGroupConfig[] = [
  {
    id: 'perfumes',
    name: 'Tamaños de Perfumería',
    options: [
      { value: '30ml', description: 'Travel Size' },
      { value: '50ml', description: 'Estándar' },
      { value: '75ml', description: 'Mediano' },
      { value: '100ml', description: 'Grande' },
      { value: '150ml', description: 'Extra Grande' },
      { value: '200ml', description: 'Familiar' }
    ]
  },
  {
    id: 'accesorios',
    name: 'Talles de Accesorios',
    options: [
      { value: 'Único', description: 'Ajustable o Estándar' },
      { value: 'S', description: 'Pequeño' },
      { value: 'M', description: 'Mediano' },
      { value: 'L', description: 'Grande' }
    ]
  }
];

export const DEFAULT_PERFUME_TYPES: VariantOption[] = [
  { value: 'Original', description: '' },
  { value: 'Primera línea', description: '' }
];

export const CATEGORIAS_PERFUMERIA: CategoryConfig[] = [
  {
    grupo: 'Perfumería',
    variantGroupId: 'perfumes',
    hasVisualVariants: false,
    opciones: [
      'Perfumes de Mujer',
      'Perfumes de Hombre',
      'Unisex',
      'Body Splash / Body Mist',
      'Set de Regalo'
    ]
  },
  {
    grupo: 'Maquillaje',
    variantGroupId: 'accesorios',
    hasVisualVariants: true,
    customAttributeLabel: 'Tono / Tipo',
    opciones: [
      'Ojos',
      'Labios',
      'Rostro',
      'Paletas',
      'Brochas y Accesorios'
    ]
  },
  {
    grupo: 'Cuidado de la Piel',
    variantGroupId: 'none',
    hasVisualVariants: false,
    opciones: [
      'Limpieza Facial',
      'Hidratación',
      'Tratamiento Anti-age',
      'Protectores Solares'
    ]
  },
  {
    grupo: 'Cuidado Personal',
    variantGroupId: 'perfumes',
    hasVisualVariants: false,
    opciones: [
      'Cuidado Capilar',
      'Higiene Corporal',
      'Desodorantes'
    ]
  },
  {
    grupo: 'Accesorios',
    variantGroupId: 'accesorios',
    hasVisualVariants: true,
    customAttributeLabel: 'Forma / Modelo',
    opciones: [
      'Collares y Cadenas',
      'Anillos',
      'Aritos',
      'Pulseras',
      'Relojes'
    ]
  },
  {
    grupo: 'Combos & Regalos',
    variantGroupId: 'none',
    hasVisualVariants: false,
    opciones: [
      'Set de Regalos',
      'Ramos de Maquillaje',
      'Cajas Sorpresa',
      'Sets de Perfumería',
      'Combos Especiales'
    ]
  }
];

/**
 * Verifica si un nombre de categoría o grupo comienza con la palabra "Combo" (o "Combos"),
 * de forma insensible a mayúsculas, espacios y acentos.
 * Casos contemplados: "Combo", "Combos", "Combos & Regalos", "Combos y Regalos",
 * "Combo y Set", "Combos y Set de Regalos", "Combos Especiales", etc.
 */
export function isComboCategoryName(name?: string | null): boolean {
  if (!name) return false;
  const clean = name.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return clean.startsWith('combo');
}

/**
 * Busca en categoriesConfig un grupo que comience con la palabra "Combo"
 */
export function findComboCategoryGroup(categoriesConfig?: CategoryConfig[]): CategoryConfig | undefined {
  if (!Array.isArray(categoriesConfig)) return undefined;
  return categoriesConfig.find(c => isComboCategoryName(c?.grupo));
}

export function getVariantGroupForCategory(
  catId: string | undefined,
  categoriesConfig: CategoryConfig[],
  variantGroupsConfig: VariantGroupConfig[]
): VariantGroupConfig | null {
  if (!variantGroupsConfig || variantGroupsConfig.length === 0) return null;

  if (!catId) {
    return variantGroupsConfig.find(v => v.id === 'perfumes') || variantGroupsConfig[0] || null;
  }

  const lowerCat = catId.toLowerCase().trim();

  // 1. Direct match in configured options
  let group = categoriesConfig.find(g => g.opciones && g.opciones.includes(catId));

  // 2. Case-insensitive or substring match in options
  if (!group) {
    group = categoriesConfig.find(g =>
      g.opciones && g.opciones.some(opt => {
        const oLower = opt.toLowerCase().trim();
        return oLower === lowerCat || lowerCat.includes(oLower) || oLower.includes(lowerCat);
      })
    );
  }

  // 3. Match group title (e.g. "Perfumería")
  if (!group) {
    group = categoriesConfig.find(g => {
      const gLower = g.grupo.toLowerCase().trim();
      return gLower === lowerCat || lowerCat.includes(gLower) || gLower.includes(lowerCat);
    });
  }

  if (group) {
    if (group.variantGroupId === 'none') return null;
    const found = variantGroupsConfig.find(v => v.id === group.variantGroupId);
    if (found) return found;
  }

  // 4. Intelligent fallback for Perfumería (perfumes, colonias, body splash, decants, etc.)
  if (
    lowerCat.includes('perfum') ||
    lowerCat.includes('splash') ||
    lowerCat.includes('mist') ||
    lowerCat.includes('decant') ||
    lowerCat.includes('fraganc') ||
    lowerCat === 'unisex' ||
    lowerCat.includes('mujer') ||
    lowerCat.includes('hombre')
  ) {
    const perfVg = variantGroupsConfig.find(
      v => v.id === 'perfumes' || v.name.toLowerCase().includes('perfum') || v.name.toLowerCase().includes('tamaño')
    );
    if (perfVg) return perfVg;
  }

  // 5. Intelligent fallback for Accesorios
  if (
    lowerCat.includes('accesorio') ||
    lowerCat.includes('anillo') ||
    lowerCat.includes('collar') ||
    lowerCat.includes('reloj') ||
    lowerCat.includes('arito') ||
    lowerCat.includes('pulsera')
  ) {
    const accVg = variantGroupsConfig.find(
      v => v.id === 'accesorios' || v.name.toLowerCase().includes('accesorio') || v.name.toLowerCase().includes('talle')
    );
    if (accVg) return accVg;
  }

  return null;
}

export function normalizeVariantSize(s: string | undefined | null): string {
  if (!s) return '';
  return s
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/\s*[-–—]\s*.*$/, '')
    .replace(/\s+/g, '')
    .trim();
}

export function normalizeVariantColor(c: string | undefined | null): string {
  if (!c) return '';
  return c.toLowerCase().trim().replace(/\s+/g, ' ');
}

export function isSameVariant(
  v1: { size?: string; color?: string; description?: string; attributeValue?: string } | null | undefined,
  v2: { size?: string; color?: string; description?: string; attributeValue?: string } | null | undefined
): boolean {
  if (!v1 || !v2) return false;
  const s1 = normalizeVariantSize(v1.attributeValue || v1.size);
  const s2 = normalizeVariantSize(v2.attributeValue || v2.size);
  if (s1 !== s2) return false;
  const c1 = normalizeVariantColor(v1.color || v1.description);
  const c2 = normalizeVariantColor(v2.color || v2.description);
  return c1 === c2;
}

export function consolidateProductVariants<T extends { size?: string; color?: string; description?: string; stock?: number; unitPurchasePrice?: number; manualSalePrice?: number; manualWholesalePrice?: number; imageUrl?: string; colorHex?: string; attributeName?: string; attributeValue?: string }>(variants: T[]): T[] {
  if (!Array.isArray(variants) || variants.length <= 1) return variants || [];
  const consolidated: T[] = [];
  for (const v of variants) {
    const existingIdx = consolidated.findIndex(item => isSameVariant(item, v));
    if (existingIdx >= 0) {
      consolidated[existingIdx] = {
        ...consolidated[existingIdx],
        stock: (Number(consolidated[existingIdx].stock) || 0) + (Number(v.stock) || 0),
        unitPurchasePrice: consolidated[existingIdx].unitPurchasePrice || v.unitPurchasePrice || 0,
        manualSalePrice: consolidated[existingIdx].manualSalePrice || v.manualSalePrice || 0,
        manualWholesalePrice: consolidated[existingIdx].manualWholesalePrice || v.manualWholesalePrice || undefined,
        imageUrl: consolidated[existingIdx].imageUrl || v.imageUrl,
        colorHex: consolidated[existingIdx].colorHex || v.colorHex,
        attributeName: consolidated[existingIdx].attributeName || v.attributeName,
        attributeValue: consolidated[existingIdx].attributeValue || v.attributeValue,
      };
    } else {
      consolidated.push({ ...v });
    }
  }
  return consolidated;
}

export interface ProductVariant {
  id: string; // Unique ID for the variant
  size: string; // Talle, tamaño o forma/modelo textual (ej: "Flor", "Corazón", "100ml", "Único")
  color: string; // Nombre del color (ej: "Negro", "Verde", "Rosa", "Rojo")
  colorHex?: string; // Código hexadecimal para el swatch visual (ej: "#16a34a")
  imageUrl?: string; // Foto específica de la variante o color
  attributeName?: string; // Nombre de la propiedad secundaria (ej: "Forma", "Modelo", "Tono")
  attributeValue?: string; // Valor de la propiedad secundaria (ej: "Flor", "Corazón")
  stock: number;
  unitPurchasePrice?: number;  // Costo de compra por variante
  manualSalePrice?: number;    // Precio de venta por variante
  manualWholesalePrice?: number; // Precio mayorista manual por variante
}

export interface BundleComponent {
  productId: string;
  variantId: string;
  productName: string;
  variantInfo: string;
  quantityPerBundle: number;
  unitCost: number;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  categoryId: string;
  targetGender?: 'Hombre' | 'Mujer' | 'Unisex';
  purchasePrice: number;
  salePrice: number;
  wholesalePrice?: number;      // Precio mayorista base del producto
  hasVariantPricing?: boolean;  // Si es true, el producto tiene precios diferenciados por cada variante
  hasVisualVariants?: boolean;  // Si es true, el producto utiliza variantes visuales (colores/formas con fotos y swatches)
  notForPublicSale?: boolean;   // Si es true, producto cargado solo para inventario interno, no disponible para venta al público
  imageUrls?: string[];
  variants: ProductVariant[];
  // Bundle / Set configuration
  isBundle?: boolean;          // Indica si es un Combo / Set compuesto por otros productos
  bundleComponents?: BundleComponent[]; // Desglose de productos componentes
  suppliesCost?: number;       // Costo de insumos / packaging monetario (cajas, celofán, moños, etc.)
  // Descriptive / marketing fields
  description?: string;        // Descripción premium del producto
  tag?: string;                // Insignia: 'Alta Demanda', 'Recomendado', 'Nuevo', 'Edición Limitada', 'Más Vendido', 'Oferta'
  showTag?: boolean;           // Mostrar u ocultar la insignia en la tienda
  // Olfactory / feature attributes
  olfactoryNotes?: string;     // Ej: 'Cítricas, Florales'
  duration?: string;           // Ej: 'Alta (+8 horas)'
  intensity?: string;          // Ej: 'Moderada - Fuerte'
  family?: string;             // Ej: 'Amaderada Especiada'
  showFeatures?: boolean;      // Mostrar u ocultar el bloque de especificaciones en la tienda
  perfumeType?: string;        // Tipo de perfume: 'Original', 'Primera línea', o personalizado
  // Promotional price
  promoEnabled?: boolean;      // Si hay una promoción activa
  promoPrice?: number;         // Precio especial de promoción
  promoLabel?: string;         // Motivo de la promoción (ej: 'Promoción Día de la Madre')
}

export interface PurchaseRecord {
  id: string;
  date: string;
  productId: string;
  productName: string;
  variantId: string;
  size: string;
  color: string;
  quantity: number;
  unitPurchasePrice: number; // = total_cost_per_unit_ars (incluye envío proporcional)
  totalCost: number;
  // Campos extendidos para multi-moneda
  batchId?: string;            // Número de lote (ej: LOTE-20261006-001)
  purchaseCurrency?: string;   // ARS | USD | BRL | PYG
  exchangeRate?: number;
  unitCostOriginal?: number;   // Costo en moneda original
  shippingPerUnitARS?: number; // Envío proporcional por unidad
  supplierName?: string;
}

export interface SaleRecord {
  id: string;
  ticketId: string;
  date: string;
  productId: string;
  productName: string;
  variantId: string;
  size: string;
  color: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  quantity: number;
  unitSalePrice: number;
  revenue: number;
  status: 'Pagada' | 'Pendiente' | 'Cancelada';
  paidAmount?: number;
  remainingAmount?: number;
  pendingAmount?: number;
  paymentStatus?: 'pending' | 'partial' | 'full';
  paymentType?: 'total' | 'partial' | 'cuotas';
  installmentsCount?: number;
  installmentMonthlyAmount?: number;
  lastNotifiedMonth?: string;
  deliveryStatus?: 'pending' | 'delivered';
  adminNotes?: string;
  notes?: string;
  productImageUrl?: string;
  confirmationDate?: string;
  shippingCost?: number;
  shippingType?: 'delivery' | 'pickup' | string;
  shippingInvoiceUrl?: string;
  shippingTrackingNumber?: string;
  invoiceNumber?: string;
}

// ─── Configuración de Factura ─────────────────────────────────────────────
export interface InvoiceSettings {
  logoUrl: string;          // URL del logo que se usa en la factura PDF
  companyName: string;      // Nombre de la empresa / Razón Social
  companyAddress: string;   // Dirección completa
  companyPhone: string;     // Teléfono de contacto
  companyInstagram: string; // @usuario de Instagram
  companyWebsite: string;   // Sitio web
  pointOfSale: number;      // Punto de venta (ej: 1 -> 0001)
  invoiceCounter: number;   // Número actual del contador de facturas correlativo
}

export const DEFAULT_INVOICE_SETTINGS: InvoiceSettings = {
  logoUrl: '/logo-ciara-bonita.png',
  companyName: 'Ciara Bonita',
  companyAddress: 'Circuito 5, Formosa Argentina 3600.',
  companyPhone: '+54 9 3704 74-7426',
  companyInstagram: 'ciarabonita_26',
  companyWebsite: 'www.ciarabonita.com',
  pointOfSale: 1,
  invoiceCounter: 0,
};

export interface StockFlowState {
  globalMarkupPrc: number;
  products: Product[];
  purchases: PurchaseRecord[];
  sales: SaleRecord[];
  wholesaleConfig: { minQuantity: number; discountPercentage: number; enabled?: boolean };
  
  categoriesConfig: CategoryConfig[];
  variantGroupsConfig: VariantGroupConfig[];
  perfumeTypesConfig: VariantOption[];

  setGlobalMarkup: (percentage: number) => void;
  setWholesaleConfig: (config: { minQuantity: number; discountPercentage: number; enabled?: boolean }) => void;
  setCategoriesConfig: (categories: CategoryConfig[]) => void;
  setVariantGroupsConfig: (groups: VariantGroupConfig[]) => void;
  setPerfumeTypesConfig: (types: VariantOption[]) => void;
  
  registerPurchases: (newPurchases: {
    productId: string | 'NEW';
    newProductName?: string;
    newProductSku?: string;
    perfumeType?: string;
    newProductImageUrls?: string[];
    categoryId: string;
    targetGender?: 'Hombre' | 'Mujer' | 'Unisex';
    size: string;
    color: string;
    colorHex?: string;
    imageUrl?: string;
    attributeName?: string;
    attributeValue?: string;
    quantity: number;
    unitPurchasePrice: number;
    manualSalePrice: number;
    hasVariantPricing?: boolean;
    // New descriptive / feature fields
    description?: string;
    tag?: string;
    showTag?: boolean;
    olfactoryNotes?: string;
    duration?: string;
    intensity?: string;
    family?: string;
    showFeatures?: boolean;
  }[]) => void;

  registerPurchaseBatch: (payload: {
    batchNumber: string;         // devuelto por el backend
    supplierName?: string;
    purchaseCurrency: string;
    exchangeRate: number;
    items: {
      productId: string;
      variantId: string;
      productName: string;
      variantLabel: string;
      size: string;
      color: string;
      colorHex?: string;
      imageUrl?: string;
      attributeName?: string;
      attributeValue?: string;
      quantity: number;
      unitCostOriginal: number;
      unitCostARS: number;
      shippingPerUnitARS: number;
      totalCostPerUnitARS: number;
      salePrice: number;
      manualWholesalePrice?: number;
      wholesalePrice?: number;
      // Datos del producto para crear/actualizar en el store
      newProductName?: string;
      newProductSku?: string;
      perfumeType?: string;
      categoryId?: string;
      targetGender?: 'Hombre' | 'Mujer' | 'Unisex';
      newProductImageUrls?: string[];
      description?: string;
      tag?: string;
      showTag?: boolean;
      olfactoryNotes?: string;
      duration?: string;
      intensity?: string;
      family?: string;
      showFeatures?: boolean;
      notForPublicSale?: boolean; // Si es true, producto cargado solo para inventario interno, no disponible para venta al público
      hasVariantPricing?: boolean; // Si es true, precios diferenciados por variante
      hasVisualVariants?: boolean; // Si es true, activa variantes visuales por color/forma con fotos
      salePriceConflict?: 'update' | 'keep' | 'custom'; // decisión del modal
      customSalePrice?: number;
    }[];
  }) => void;

  deletePurchaseBatch: (payload: {
    batchNumber: string;
    items: {
      productId: string;
      variantId?: string;
      productName?: string;
      variantLabel?: string;
      quantity: number;
    }[];
  }) => void;

  updatePurchaseBatch: (payload: {
    batchNumber: string;
    supplierName?: string;
    itemsDiff: {
      productId: string;
      variantId?: string;
      productName?: string;
      variantLabel?: string;
      quantityDelta: number;
      newSalePrice?: number;
      newTotalCostPerUnit?: number;
    }[];
  }) => void;

  registerSale: (
    clientName: string, 
    clientPhone: string, 
    items: { 
      productId: string; 
      variantId: string; 
      quantity: number; 
      salePrice: number 
    }[],
    paymentOptions?: {
      paymentType: 'total' | 'partial' | 'cuotas';
      paidAmount: number;
      pendingAmount: number;
      installmentsCount?: number;
      notes?: string;
      clientEmail?: string;
      isSpecialWholesale?: boolean;
      clientType?: string;
      shippingCost?: number;
      shippingType?: string;
      shippingInvoiceUrl?: string;
      shippingTrackingNumber?: string;
    }
  ) => string;

  recordSalePayment: (ticketId: string, amount: number, note?: string) => void;
  markSaleMonthPaid: (ticketId: string, monthStr: string) => void;

  registerWebSale: (clientName: string, clientPhone: string, items: { 
    productId: string; 
    variantId: string; 
    quantity: number; 
    salePrice: number;
    productName?: string;
    size?: string;
    color?: string;
    imageUrl?: string;
  }[], customTicketId?: string) => string;

  approveOrderTicket: (ticketId: string, paidAmount: number, paymentStatus: 'partial' | 'full') => void;
  rejectOrderTicket: (ticketId: string) => void;
  updateOrderDeliveryStatus: (ticketId: string, deliveryStatus: 'pending' | 'delivered') => void;
  updateOrderDetailsAdmin: (ticketId: string, updates: { 
    status?: 'Pagada' | 'Pendiente' | 'Cancelada'; 
    paymentStatus?: 'pending' | 'partial' | 'full'; 
    deliveryStatus?: 'pending' | 'delivered'; 
    paidAmount?: number; 
    adminNotes?: string;
  }) => void;
  deleteUserOrder: (ticketId: string) => void;
  deleteSaleAndRestoreStock: (
    ticketId: string,
    fallbackItems?: Array<{
      productId?: string;
      variantId?: string;
      productName?: string;
      variantInfo?: string;
      quantity: number;
    }>
  ) => void;
  updateSaleTicketItems: (
    ticketId: string,
    newItems: Array<{
      productId: string;
      variantId?: string;
      productName: string;
      variantInfo?: string;
      quantity: number;
      price: number;
      imageUrl?: string;
    }>,
    options?: {
      shippingType?: string;
      shippingCost?: number;
      adminNotes?: string;
      originalItems?: Array<{
        productId?: string;
        variantId?: string;
        productName?: string;
        variantInfo?: string;
        quantity: number;
      }>;
    }
  ) => void;

  confirmSale: (saleId: string) => void;
  cancelSale: (saleId: string) => void;

  /** Actualiza el clientType/isSpecialWholesale en todas las ventas de un cliente de mostrador identificado por teléfono o nombre */
  updateMostradorClientType: (phone: string, name: string, newType: 'normal' | 'wholesale' | 'special_wholesale') => void;

  deleteProduct: (productId: string) => void;
  deleteVariant: (productId: string, variantId: string) => void;
  updateProduct: (productId: string, data: Partial<Product>, variants?: ProductVariant[]) => void;

  createBundleProduct: (data: {
    name: string;
    sku?: string;
    categoryId?: string;
    targetGender?: 'Hombre' | 'Mujer' | 'Unisex';
    description?: string;
    tag?: string;
    showTag?: boolean;
    imageUrls?: string[];
    components: BundleComponent[];
    suppliesCost: number;
    quantityToProduce: number;
    retailPrice: number;
    wholesalePrice?: number;
    notForPublicSale?: boolean;
  }) => { success: boolean; error?: string; product?: Product };

  produceMoreBundles: (
    productId: string,
    quantity: number
  ) => { success: boolean; error?: string };

  disassembleBundle: (
    productId: string,
    quantity: number
  ) => { success: boolean; error?: string };
  
  invoiceSettings: InvoiceSettings;
  getNextInvoiceNumber: (ticketId?: string) => string;
  updateInvoiceSettings: (settings: Partial<InvoiceSettings>) => void;

  serverUpdatedAt?: string | null;
  lastExplicitDeleteAt?: number | null;
  setServerUpdatedAt: (updatedAt: string) => void;

  importData: (data: any) => void;
}

// Initial Mock Data with Variants
// Initial Authentic Perfumes Catalog
const MOCK_PRODUCTS: Product[] = [
  {
    id: 'p-asad-zanzibar',
    name: 'Lattafa Asad Zanzibar Eau De Parfum 100ml',
    sku: 'LAT-ZAN-100',
    categoryId: 'Perfumes de Hombre',
    targetGender: 'Hombre',
    purchasePrice: 42000,
    salePrice: 68000,
    imageUrls: ['/uploads/Perfumes/1.webp'],
    variants: [{ id: 'v-p1', size: '100ml', color: 'Azul', stock: 10 }]
  },
  {
    id: 'p-surprise',
    name: 'Mega Collection Surprise Eau De Parfum 100ml',
    sku: 'MC-SUR-100',
    categoryId: 'Perfumes de Mujer',
    targetGender: 'Mujer',
    purchasePrice: 28000,
    salePrice: 45000,
    imageUrls: ['/uploads/Perfumes/26.webp'],
    variants: [{ id: 'v-p2', size: '100ml', color: 'Rosa', stock: 10 }]
  },
  {
    id: 'p-yara-tous',
    name: 'Lattafa Yara Tous Eau De Parfum 100ml',
    sku: 'LAT-TOUS-100',
    categoryId: 'Perfumes de Mujer',
    targetGender: 'Mujer',
    purchasePrice: 38000,
    salePrice: 62000,
    imageUrls: ['/uploads/Perfumes/3.webp'],
    variants: [{ id: 'v-p3', size: '100ml', color: 'Amarillo Mango', stock: 10 }]
  },
  {
    id: 'p-eclaire',
    name: 'Lattafa Eclaire Eau De Parfum 100ml',
    sku: 'LAT-ECL-100',
    categoryId: 'Perfumes de Mujer',
    targetGender: 'Mujer',
    purchasePrice: 45000,
    salePrice: 75000,
    imageUrls: ['/uploads/Perfumes/4.webp'],
    variants: [{ id: 'v-p4', size: '100ml', color: 'Dorado Caramelo', stock: 10 }]
  },
  {
    id: 'p-drive-for-man',
    name: 'Mega Collection Drive For Man Parfum 100ml',
    sku: 'MC-DRV-100',
    categoryId: 'Perfumes de Hombre',
    targetGender: 'Hombre',
    purchasePrice: 30000,
    salePrice: 48000,
    imageUrls: ['/uploads/Perfumes/5.webp'],
    variants: [{ id: 'v-p5', size: '100ml', color: 'Negro', stock: 10 }]
  },
  {
    id: 'p-karseell-oil',
    name: 'Karseell Maca Essence Oil 50ml',
    sku: 'KARS-OIL-50',
    categoryId: 'Cuidado Capilar',
    targetGender: 'Unisex',
    purchasePrice: 15000,
    salePrice: 24000,
    imageUrls: ['/uploads/Perfumes/6.webp'],
    variants: [{ id: 'v-p6', size: '50ml', color: 'Ámbar', stock: 10 }]
  },
  {
    id: 'p-layalina',
    name: 'Ard Al Zaafaran Layalina Eau De Parfum 100ml',
    sku: 'AAZ-LAY-100',
    categoryId: 'Perfumes de Mujer',
    targetGender: 'Mujer',
    purchasePrice: 34000,
    salePrice: 55000,
    imageUrls: ['/uploads/Perfumes/7.webp'],
    variants: [{ id: 'v-p7', size: '100ml', color: 'Dorado', stock: 10 }]
  },
  {
    id: 'p-ajmal-bloom',
    name: 'Ard Al Zaafaran Ajmal Ehsaas Bloom 100ml',
    sku: 'AAZ-BLOOM-100',
    categoryId: 'Perfumes de Mujer',
    targetGender: 'Mujer',
    purchasePrice: 32000,
    salePrice: 52000,
    imageUrls: ['/uploads/Perfumes/8.webp'],
    variants: [{ id: 'v-p8', size: '100ml', color: 'Blanco Floral', stock: 10 }]
  },
  {
    id: 'p-karseell-set',
    name: 'Karseell Maca Essence Repair Travel Set',
    sku: 'KARS-SET-TRV',
    categoryId: 'Set de Regalo',
    targetGender: 'Unisex',
    purchasePrice: 26000,
    salePrice: 42000,
    imageUrls: ['/uploads/Perfumes/9.webp'],
    variants: [{ id: 'v-p9', size: 'Travel Set', color: 'Dorado', stock: 10 }]
  },
  {
    id: 'p-asad-bourbon',
    name: 'Lattafa Asad Bourbon Eau De Parfum 100ml',
    sku: 'LAT-BRB-100',
    categoryId: 'Perfumes de Hombre',
    targetGender: 'Hombre',
    purchasePrice: 44000,
    salePrice: 72000,
    imageUrls: ['/uploads/Perfumes/10.webp'],
    variants: [{ id: 'v-p10', size: '100ml', color: 'Marrón Bourbon', stock: 10 }]
  },
  {
    id: 'p-pure-seduction',
    name: "Victoria's Secret Pure Seduction Mist 250ml",
    sku: 'VS-SED-250',
    categoryId: 'Body Splash / Body Mist',
    targetGender: 'Mujer',
    purchasePrice: 20000,
    salePrice: 35000,
    imageUrls: ['/uploads/Perfumes/11.webp'],
    variants: [{ id: 'v-p11', size: '250ml', color: 'Rojo Pasión', stock: 10 }]
  },
  {
    id: 'p-yara-moi',
    name: 'Lattafa Yara Moi Eau De Parfum 100ml',
    sku: 'LAT-MOI-100',
    categoryId: 'Perfumes de Mujer',
    targetGender: 'Mujer',
    purchasePrice: 38000,
    salePrice: 62000,
    imageUrls: ['/uploads/Perfumes/12.webp'],
    variants: [{ id: 'v-p12', size: '100ml', color: 'Blanco Caramelo', stock: 10 }]
  },
  {
    id: 'p-yara-elixir',
    name: 'Lattafa Yara Elixir Eau De Parfum 100ml',
    sku: 'LAT-ELX-100',
    categoryId: 'Perfumes de Mujer',
    targetGender: 'Mujer',
    purchasePrice: 42000,
    salePrice: 69000,
    imageUrls: ['/uploads/Perfumes/13.webp'],
    variants: [{ id: 'v-p13', size: '100ml', color: 'Rose Gold', stock: 10 }]
  },
  {
    id: 'p-yara-pink',
    name: 'Lattafa Yara Pink Eau De Parfum 100ml',
    sku: 'LAT-YARA-100',
    categoryId: 'Perfumes de Mujer',
    targetGender: 'Mujer',
    purchasePrice: 37000,
    salePrice: 60000,
    imageUrls: [
      '/uploads/Perfumes/14.webp',
      '/uploads/Perfumes/22.webp'
    ],
    variants: [{ id: 'v-p14', size: '100ml', color: 'Rosa Pastel', stock: 10 }]
  },
  {
    id: 'p-yara-candy',
    name: 'Lattafa Yara Candy Eau De Parfum 100ml',
    sku: 'LAT-CND-100',
    categoryId: 'Perfumes de Mujer',
    targetGender: 'Mujer',
    purchasePrice: 42000,
    salePrice: 69000,
    imageUrls: ['/uploads/Perfumes/21.webp'],
    variants: [{ id: 'v-p21', size: '100ml', color: 'Rojo Carmesí', stock: 10 }]
  },
  {
    id: 'p-bad-femme',
    name: 'Maison Alhambra B.A.D Femme Eau De Parfum 100ml',
    sku: 'MA-BAD-100',
    categoryId: 'Perfumes de Mujer',
    targetGender: 'Mujer',
    purchasePrice: 35000,
    salePrice: 58000,
    imageUrls: ['/uploads/Perfumes/15.webp'],
    variants: [{ id: 'v-p15', size: '100ml', color: 'Negro & Dorado', stock: 10 }]
  },
  {
    id: 'p-shams-pink',
    name: 'Ard Al Zaafaran Shams Al Emarat Pink Blush 100ml',
    sku: 'AAZ-SHAMS-100',
    categoryId: 'Perfumes de Mujer',
    targetGender: 'Mujer',
    purchasePrice: 33000,
    salePrice: 54000,
    imageUrls: ['/uploads/Perfumes/17.webp'],
    variants: [{ id: 'v-p16', size: '100ml', color: 'Rosa Rubor', stock: 10 }]
  },
  {
    id: 'p-vogue-night',
    name: 'Maison Alhambra Vogue Night Eau De Parfum 100ml',
    sku: 'MA-VOG-100',
    categoryId: 'Perfumes de Hombre',
    targetGender: 'Hombre',
    purchasePrice: 34000,
    salePrice: 56000,
    imageUrls: ['/uploads/Perfumes/18.webp'],
    variants: [{ id: 'v-p17', size: '100ml', color: 'Negro Noche', stock: 10 }]
  },
  {
    id: 'p-petra',
    name: 'Lattafa Petra Eau De Parfum 100ml',
    sku: 'LAT-PET-100',
    categoryId: 'Unisex',
    targetGender: 'Unisex',
    purchasePrice: 40000,
    salePrice: 65000,
    imageUrls: ['/uploads/Perfumes/19.webp'],
    variants: [{ id: 'v-p18', size: '100ml', color: 'Marfil & Oro', stock: 10 }]
  },
  {
    id: 'p-cristalite-pink',
    name: 'Mega Collection Cristalite Pink Crystal 100ml',
    sku: 'MC-CRIS-100',
    categoryId: 'Perfumes de Mujer',
    targetGender: 'Mujer',
    purchasePrice: 28000,
    salePrice: 46000,
    imageUrls: ['/uploads/Perfumes/20.webp'],
    variants: [{ id: 'v-p19', size: '100ml', color: 'Cristal Rosa', stock: 10 }]
  },
  {
    id: 'p-khamrah',
    name: 'Lattafa Khamrah Eau De Parfum 100ml',
    sku: 'LAT-KHM-100',
    categoryId: 'Unisex',
    targetGender: 'Unisex',
    purchasePrice: 48000,
    salePrice: 78000,
    imageUrls: ['/uploads/Perfumes/24.webp'],
    variants: [{ id: 'v-p20', size: '100ml', color: 'Ámbar Cristal', stock: 10 }]
  }
];

const MOCK_PURCHASES: PurchaseRecord[] = [];

const MOCK_SALES: SaleRecord[] = [];

export const useStockFlowStore = create<StockFlowState>()(
  persist(
    (set, get) => ({
      globalMarkupPrc: 50,
      wholesaleConfig: { minQuantity: 3, discountPercentage: 15, enabled: true },
      products: MOCK_PRODUCTS,
      purchases: MOCK_PURCHASES,
      sales: MOCK_SALES,
      categoriesConfig: CATEGORIAS_PERFUMERIA,
      variantGroupsConfig: DEFAULT_VARIANT_GROUPS,
      perfumeTypesConfig: DEFAULT_PERFUME_TYPES,
      invoiceSettings: DEFAULT_INVOICE_SETTINGS,
      serverUpdatedAt: null,
      lastExplicitDeleteAt: null,

      setServerUpdatedAt: (updatedAt) => set({ serverUpdatedAt: updatedAt }),

      setGlobalMarkup: (prc) => set({ globalMarkupPrc: prc }),
      setWholesaleConfig: (cfg) => set({ wholesaleConfig: cfg }),
      setCategoriesConfig: (cfg) => set({ categoriesConfig: cfg }),
      setVariantGroupsConfig: (cfg) => set({ variantGroupsConfig: cfg }),
      setPerfumeTypesConfig: (cfg) => set({ perfumeTypesConfig: cfg }),

      registerPurchases: (newPurchases) => {
        set((state) => {
          const updatedProducts = JSON.parse(JSON.stringify(state.products)) as Product[];
          const newPurchaseRecords: PurchaseRecord[] = [];
          const newProductMap = new Map<string, Product>();

          newPurchases.forEach(purchase => {
            let targetProductId = purchase.productId;
            let targetProductName = purchase.newProductName?.trim() || 'Producto';
            let targetVariantId = Math.random().toString(36).substr(2, 9);

            // 1. Check if this purchase belongs to a new product already created in this current batch
            let existingProd: Product | undefined;
            if (purchase.productId && newProductMap.has(purchase.productId)) {
              existingProd = newProductMap.get(purchase.productId);
            }

            // 2. Check if product exists in updatedProducts by ID (if not a temporary 'NEW' ID)
            if (!existingProd && purchase.productId && !purchase.productId.startsWith('NEW')) {
              existingProd = updatedProducts.find(p => p.id === purchase.productId);
            }

            // 3. Check if product exists by Name (case-insensitive)
            if (!existingProd && purchase.newProductName?.trim()) {
              existingProd = updatedProducts.find(
                p => p.name.trim().toLowerCase() === purchase.newProductName!.trim().toLowerCase()
              );
            }

            if (existingProd) {
              // --- PRODUCT ALREADY EXISTS (OR CREATED IN BATCH) ---
              targetProductId = existingProd.id;
              targetProductName = existingProd.name;

              // Update prices to latest purchase/sale price
              if (purchase.unitPurchasePrice !== undefined) {
                existingProd.purchasePrice = Number(purchase.unitPurchasePrice) || 0;
              }
              if (purchase.manualSalePrice !== undefined) {
                existingProd.salePrice = Number(purchase.manualSalePrice) || 0;
              }

              // Update category, sku, gender if provided
              if (purchase.categoryId) existingProd.categoryId = purchase.categoryId;
              if (purchase.newProductSku) existingProd.sku = purchase.newProductSku;
              if (purchase.perfumeType !== undefined) existingProd.perfumeType = purchase.perfumeType;
              if (purchase.targetGender) existingProd.targetGender = purchase.targetGender;

              // Update descriptive/feature fields if provided
              if (purchase.description !== undefined) existingProd.description = purchase.description;
              if (purchase.tag !== undefined) existingProd.tag = purchase.tag;
              if (purchase.showTag !== undefined) existingProd.showTag = purchase.showTag;
              if (purchase.olfactoryNotes !== undefined) existingProd.olfactoryNotes = purchase.olfactoryNotes;
              if (purchase.duration !== undefined) existingProd.duration = purchase.duration;
              if (purchase.intensity !== undefined) existingProd.intensity = purchase.intensity;
              if (purchase.family !== undefined) existingProd.family = purchase.family;
              if (purchase.showFeatures !== undefined) existingProd.showFeatures = purchase.showFeatures;

              // Append new images if any
              if (purchase.newProductImageUrls && purchase.newProductImageUrls.length > 0) {
                const currentImages = existingProd.imageUrls || [];
                const mergedImages = Array.from(new Set([...currentImages, ...purchase.newProductImageUrls]));
                existingProd.imageUrls = mergedImages;
              }

              // Check if variant with same size & color exists (normalizado)
              const varIndex = existingProd.variants.findIndex(v =>
                isSameVariant(v, { size: purchase.size || 'Único', color: purchase.color || '', attributeValue: purchase.attributeValue })
              );

              if (varIndex !== -1) {
                existingProd.variants[varIndex].stock += Number(purchase.quantity) || 0;
                // Update per-variant price if provided
                if (purchase.unitPurchasePrice !== undefined) {
                  existingProd.variants[varIndex].unitPurchasePrice = Number(purchase.unitPurchasePrice) || 0;
                }
                if (purchase.manualSalePrice !== undefined) {
                  existingProd.variants[varIndex].manualSalePrice = Number(purchase.manualSalePrice) || 0;
                }
                if (purchase.imageUrl) existingProd.variants[varIndex].imageUrl = purchase.imageUrl;
                if (purchase.colorHex) existingProd.variants[varIndex].colorHex = purchase.colorHex;
                if (purchase.attributeName) existingProd.variants[varIndex].attributeName = purchase.attributeName;
                if (purchase.attributeValue) existingProd.variants[varIndex].attributeValue = purchase.attributeValue;
                targetVariantId = existingProd.variants[varIndex].id;
              } else {
                targetVariantId = Math.random().toString(36).substr(2, 9);
                existingProd.variants.push({
                  id: targetVariantId,
                  size: purchase.size || 'Único',
                  color: purchase.color || '',
                  colorHex: purchase.colorHex || getColorHex(purchase.color),
                  imageUrl: purchase.imageUrl,
                  attributeName: purchase.attributeName,
                  attributeValue: purchase.attributeValue || purchase.size,
                  stock: Number(purchase.quantity) || 0,
                  unitPurchasePrice: Number(purchase.unitPurchasePrice) || 0,
                  manualSalePrice: Number(purchase.manualSalePrice) || 0,
                });
              }
            } else {
              // --- COMPLETELY NEW PRODUCT ---
              const createdProductId = 'prod-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6);
              targetProductId = createdProductId;
              targetProductName = purchase.newProductName?.trim() || 'Nuevo Producto';
              targetVariantId = Math.random().toString(36).substr(2, 9);

              const newProduct: Product = {
                id: createdProductId,
                name: targetProductName,
                sku: purchase.newProductSku || '',
                perfumeType: purchase.perfumeType || '',
                categoryId: purchase.categoryId || 'Perfumes de Mujer',
                targetGender: purchase.targetGender || 'Unisex',
                purchasePrice: Number(purchase.unitPurchasePrice) || 0,
                salePrice: Number(purchase.manualSalePrice) || 0,
                imageUrls: purchase.newProductImageUrls || [],
                description: purchase.description,
                tag: purchase.tag,
                showTag: purchase.showTag,
                olfactoryNotes: purchase.olfactoryNotes,
                duration: purchase.duration,
                intensity: purchase.intensity,
                family: purchase.family,
                showFeatures: purchase.showFeatures,
                variants: [
                  {
                    id: targetVariantId,
                    size: purchase.size || 'Único',
                    color: purchase.color || '',
                    colorHex: purchase.colorHex || getColorHex(purchase.color),
                    imageUrl: purchase.imageUrl,
                    attributeName: purchase.attributeName,
                    attributeValue: purchase.attributeValue || purchase.size,
                    stock: Number(purchase.quantity) || 0,
                    unitPurchasePrice: Number(purchase.unitPurchasePrice) || 0,
                    manualSalePrice: Number(purchase.manualSalePrice) || 0,
                  }
                ]

              };

              updatedProducts.push(newProduct);

              // Map temporary ID and name so subsequent variants in the same batch attach to this product
              if (purchase.productId) {
                newProductMap.set(purchase.productId, newProduct);
              }
              if (purchase.newProductName?.trim()) {
                newProductMap.set(purchase.newProductName.trim().toLowerCase(), newProduct);
              }
            }

            // Create purchase history record
            newPurchaseRecords.push({
              id: 'pch-' + Math.random().toString(36).substr(2, 9),
              date: new Date().toISOString(),
              productId: targetProductId,
              productName: targetProductName,
              variantId: targetVariantId,
              size: purchase.size || 'Único',
              color: purchase.color || '',
              quantity: Number(purchase.quantity) || 0,
              unitPurchasePrice: Number(purchase.unitPurchasePrice) || 0,
              totalCost: (Number(purchase.quantity) || 0) * (Number(purchase.unitPurchasePrice) || 0)
            });
          });

          return {
            products: updatedProducts,
            purchases: [...state.purchases, ...newPurchaseRecords]
          };
        });
      },

      registerPurchaseBatch: (payload) => {
        set((state) => {
          const updatedProducts = JSON.parse(JSON.stringify(state.products)) as Product[];
          const newPurchaseRecords: PurchaseRecord[] = [];
          const newProductMap = new Map<string, Product>();

          payload.items.forEach(item => {
            // ─── 1. Resolver producto ───────────────────────────────────────
            let existingProd: Product | undefined;

            if (item.productId && newProductMap.has(item.productId)) {
              existingProd = newProductMap.get(item.productId);
            }
            if (!existingProd && item.productId && !item.productId.startsWith('NEW')) {
              existingProd = updatedProducts.find(p => p.id === item.productId);
            }
            if (!existingProd && item.newProductName?.trim()) {
              existingProd = updatedProducts.find(
                p => p.name.trim().toLowerCase() === item.newProductName!.trim().toLowerCase()
              );
            }

            let targetProductId = item.productId;
            let targetProductName = item.productName || item.newProductName || 'Producto';
            let targetVariantId = item.variantId;

            // ─── 2. Determinar PV final según decisión de conflicto ─────────
            let finalSalePrice = item.salePrice;
            if (item.salePriceConflict === 'keep' && existingProd) {
              finalSalePrice = existingProd.salePrice; // mantener el PV viejo
            } else if (item.salePriceConflict === 'custom' && item.customSalePrice !== undefined) {
              finalSalePrice = item.customSalePrice;
            }
            // 'update' o sin conflicto → usa item.salePrice (ya calculado)

            if (existingProd) {
              // ─── Producto existente ─────────────────────────────────────
              targetProductId = existingProd.id;
              targetProductName = existingProd.name;

              // Preservar precios de variantes existentes que no tuvieran precio manual asignado
              existingProd.variants.forEach(v => {
                if (v.manualSalePrice === undefined || v.manualSalePrice === null || v.manualSalePrice === 0) {
                  v.manualSalePrice = existingProd.salePrice;
                }
                if (v.unitPurchasePrice === undefined || v.unitPurchasePrice === null || v.unitPurchasePrice === 0) {
                  v.unitPurchasePrice = existingProd.purchasePrice;
                }
              });

              // Actualizar metadata si se proveyó
              if (item.categoryId) existingProd.categoryId = item.categoryId;
              if (item.newProductSku) existingProd.sku = item.newProductSku;
              if (item.perfumeType !== undefined) existingProd.perfumeType = item.perfumeType;
              if (item.targetGender) existingProd.targetGender = item.targetGender;
              if (item.description !== undefined) existingProd.description = item.description;
              if (item.tag !== undefined) existingProd.tag = item.tag;
              if (item.showTag !== undefined) existingProd.showTag = item.showTag;
              if (item.olfactoryNotes !== undefined) existingProd.olfactoryNotes = item.olfactoryNotes;
              if (item.duration !== undefined) existingProd.duration = item.duration;
              if (item.intensity !== undefined) existingProd.intensity = item.intensity;
              if (item.family !== undefined) existingProd.family = item.family;
              if (item.showFeatures !== undefined) existingProd.showFeatures = item.showFeatures;
              if (item.notForPublicSale !== undefined) existingProd.notForPublicSale = Boolean(item.notForPublicSale);
              if (item.hasVariantPricing !== undefined) existingProd.hasVariantPricing = Boolean(item.hasVariantPricing);
              if (item.newProductImageUrls?.length) {
                const merged = Array.from(new Set([...(existingProd.imageUrls || []), ...item.newProductImageUrls]));
                existingProd.imageUrls = merged;
              }
              if (item.imageUrl && !existingProd.imageUrls?.includes(item.imageUrl)) {
                existingProd.imageUrls = [...(existingProd.imageUrls || []), item.imageUrl];
              }

              // Buscar variante por tamaño + color (normalizado)
              const varIndex = existingProd.variants.findIndex(v =>
                isSameVariant(v, { size: item.size, color: item.color || (item as any).description || '', attributeValue: item.attributeValue })
              );

              if (varIndex !== -1) {
                existingProd.variants[varIndex].stock += item.quantity;
                existingProd.variants[varIndex].unitPurchasePrice = item.totalCostPerUnitARS;
                if (item.imageUrl) existingProd.variants[varIndex].imageUrl = item.imageUrl;
                if (item.colorHex) existingProd.variants[varIndex].colorHex = item.colorHex;
                if (item.attributeName) existingProd.variants[varIndex].attributeName = item.attributeName;
                if (item.attributeValue) existingProd.variants[varIndex].attributeValue = item.attributeValue;
                existingProd.variants[varIndex].manualSalePrice = existingProd.notForPublicSale
                  ? 0
                  : (item.salePriceConflict !== 'keep'
                    ? finalSalePrice
                    : (existingProd.variants[varIndex].manualSalePrice || finalSalePrice));
                if (item.hasVisualVariants !== undefined) {
                existingProd.hasVisualVariants = item.hasVisualVariants;
              }

              if (existingProd.notForPublicSale) {
                  existingProd.variants[varIndex].manualWholesalePrice = undefined;
                } else if (item.manualWholesalePrice !== undefined && item.manualWholesalePrice > 0) {
                  existingProd.variants[varIndex].manualWholesalePrice = item.manualWholesalePrice;
                } else if (item.wholesalePrice !== undefined && item.wholesalePrice > 0) {
                  existingProd.variants[varIndex].manualWholesalePrice = item.wholesalePrice;
                }
                targetVariantId = existingProd.variants[varIndex].id;
              } else {
                targetVariantId = 'v-' + Math.random().toString(36).substr(2, 9);
                const finalVariantWholesale = existingProd.notForPublicSale
                  ? undefined
                  : (item.manualWholesalePrice && item.manualWholesalePrice > 0
                    ? item.manualWholesalePrice
                    : (item.wholesalePrice && item.wholesalePrice > 0 ? item.wholesalePrice : undefined));
                existingProd.variants.push({
                  id: targetVariantId,
                  size: item.size,
                  color: item.color,
                  colorHex: item.colorHex || getColorHex(item.color),
                  imageUrl: item.imageUrl,
                  attributeName: item.attributeName,
                  attributeValue: item.attributeValue || item.size,
                  stock: item.quantity,
                  unitPurchasePrice: item.totalCostPerUnitARS,
                  manualSalePrice: existingProd.notForPublicSale ? 0 : finalSalePrice,
                  manualWholesalePrice: finalVariantWholesale,
                });
              }

              if (item.hasVisualVariants !== undefined) {
                existingProd.hasVisualVariants = item.hasVisualVariants;
              }

              if (existingProd.notForPublicSale) {
                existingProd.salePrice = 0;
                existingProd.wholesalePrice = undefined;
                existingProd.variants.forEach(v => {
                  v.manualSalePrice = 0;
                  v.manualWholesalePrice = undefined;
                });
              } else {
                // El precio base general del producto en el catálogo refleja el precio accesible desde el cual arranca
                const allValidSalePrices = existingProd.variants.map(v => v.manualSalePrice).filter((p): p is number => !!p && p > 0);
                if (allValidSalePrices.length > 0) {
                  existingProd.salePrice = Math.min(...allValidSalePrices);
                }
                const allValidWholesalePrices = existingProd.variants.map(v => v.manualWholesalePrice).filter((p): p is number => !!p && p > 0);
                if (allValidWholesalePrices.length > 0) {
                  existingProd.wholesalePrice = Math.min(...allValidWholesalePrices);
                }
              }
              const allValidCostPrices = existingProd.variants.map(v => v.unitPurchasePrice).filter((p): p is number => !!p && p > 0);
              if (allValidCostPrices.length > 0) {
                existingProd.purchasePrice = Math.min(...allValidCostPrices);
              }
            } else {
              // ─── Producto nuevo ─────────────────────────────────────────
              const createdId = 'prod-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6);
              targetProductId = createdId;
              targetProductName = item.newProductName?.trim() || item.productName || 'Nuevo Producto';
              targetVariantId = 'v-' + Math.random().toString(36).substr(2, 9);

              const isNotForSale = Boolean(item.notForPublicSale);
              const newProductWholesale = isNotForSale
                ? undefined
                : (item.manualWholesalePrice && item.manualWholesalePrice > 0
                  ? item.manualWholesalePrice
                  : (item.wholesalePrice && item.wholesalePrice > 0 ? item.wholesalePrice : undefined));

              const initialImages = item.newProductImageUrls ? [...item.newProductImageUrls] : [];
              if (item.imageUrl && !initialImages.includes(item.imageUrl)) {
                initialImages.push(item.imageUrl);
              }

              const newProduct: Product = {
                id: createdId,
                name: targetProductName,
                sku: item.newProductSku || '',
                perfumeType: item.perfumeType || '',
                categoryId: item.categoryId || 'Perfumes de Mujer',
                targetGender: item.targetGender || 'Unisex',
                purchasePrice: item.totalCostPerUnitARS,
                salePrice: isNotForSale ? 0 : finalSalePrice,
                wholesalePrice: newProductWholesale,
                notForPublicSale: isNotForSale,
                hasVariantPricing: item.hasVariantPricing,
                hasVisualVariants: Boolean(item.hasVisualVariants),
                imageUrls: initialImages,
                description: item.description,
                tag: item.tag,
                showTag: item.showTag,
                olfactoryNotes: item.olfactoryNotes,
                duration: item.duration,
                intensity: item.intensity,
                family: item.family,
                showFeatures: item.showFeatures,
                variants: [{
                  id: targetVariantId,
                  size: item.size,
                  color: item.color,
                  colorHex: item.colorHex || getColorHex(item.color),
                  imageUrl: item.imageUrl,
                  attributeName: item.attributeName,
                  attributeValue: item.attributeValue || item.size,
                  stock: item.quantity,
                  unitPurchasePrice: item.totalCostPerUnitARS,
                  manualSalePrice: isNotForSale ? 0 : finalSalePrice,
                  manualWholesalePrice: newProductWholesale,
                }],
              };

              updatedProducts.push(newProduct);
              if (item.productId) newProductMap.set(item.productId, newProduct);
              if (item.newProductName?.trim()) newProductMap.set(item.newProductName.trim().toLowerCase(), newProduct);
            }

            // ─── 3. Crear registro en historial ────────────────────────────
            newPurchaseRecords.push({
              id: 'pch-' + Math.random().toString(36).substr(2, 9),
              date: new Date().toISOString(),
              productId: targetProductId,
              productName: targetProductName,
              variantId: targetVariantId,
              size: item.size,
              color: item.color,
              quantity: item.quantity,
              unitPurchasePrice: item.totalCostPerUnitARS, // costo final con envío
              totalCost: item.quantity * item.totalCostPerUnitARS,
              // Campos extendidos
              batchId: payload.batchNumber,
              purchaseCurrency: payload.purchaseCurrency,
              exchangeRate: payload.exchangeRate,
              unitCostOriginal: item.unitCostOriginal,
              shippingPerUnitARS: item.shippingPerUnitARS,
              supplierName: payload.supplierName,
            });
          });

          return {
            products: updatedProducts,
            purchases: [...state.purchases, ...newPurchaseRecords],
          };
        });
      },

      deletePurchaseBatch: (payload) => {
        set((state) => {
          const updatedProducts = JSON.parse(JSON.stringify(state.products)) as Product[];

          payload.items.forEach(item => {
            let prod = updatedProducts.find(p => p.id === item.productId);
            if (!prod && item.productName) {
              prod = updatedProducts.find(
                p => p.name.trim().toLowerCase() === item.productName!.trim().toLowerCase()
              );
            }
            if (prod) {
              const sizeFromLabel = item.variantLabel ? item.variantLabel.split(' –')[0].trim().toLowerCase() : '';
              const colorFromLabel = item.variantLabel && item.variantLabel.includes(' – ') ? item.variantLabel.split(' – ')[1].trim().toLowerCase() : '';

              const vIdx = prod.variants.findIndex(v =>
                (item.variantId && v.id === item.variantId) ||
                isSameVariant(v, { size: sizeFromLabel, color: colorFromLabel })
              );

              if (vIdx !== -1) {
                prod.variants[vIdx].stock = Math.max(0, prod.variants[vIdx].stock - item.quantity);
              } else if (prod.variants.length === 1) {
                prod.variants[0].stock = Math.max(0, prod.variants[0].stock - item.quantity);
              }
            }
          });

          const updatedPurchases = state.purchases.filter(p => p.batchId !== payload.batchNumber);

          return {
            products: updatedProducts,
            purchases: updatedPurchases,
          };
        });
      },

      updatePurchaseBatch: (payload) => {
        set((state) => {
          const updatedProducts = JSON.parse(JSON.stringify(state.products)) as Product[];

          payload.itemsDiff.forEach(diff => {
            let prod = updatedProducts.find(p => p.id === diff.productId);
            if (!prod && diff.productName) {
              prod = updatedProducts.find(
                p => p.name.trim().toLowerCase() === diff.productName!.trim().toLowerCase()
              );
            }
            if (prod) {
              const sizeFromLabel = diff.variantLabel ? diff.variantLabel.split(' –')[0].trim().toLowerCase() : '';
              const vIdx = prod.variants.findIndex(v =>
                (diff.variantId && v.id === diff.variantId) ||
                isSameVariant(v, { size: sizeFromLabel })
              );
              if (vIdx !== -1) {
                prod.variants[vIdx].stock = Math.max(0, prod.variants[vIdx].stock + diff.quantityDelta);
                if (diff.newSalePrice !== undefined) {
                  prod.variants[vIdx].manualSalePrice = diff.newSalePrice;
                  prod.salePrice = diff.newSalePrice;
                }
                if (diff.newTotalCostPerUnit !== undefined) {
                  prod.variants[vIdx].unitPurchasePrice = diff.newTotalCostPerUnit;
                  prod.purchasePrice = diff.newTotalCostPerUnit;
                }
              }
            }
          });

          const updatedPurchases = state.purchases.map(p => {
            if (p.batchId === payload.batchNumber) {
              const diff = payload.itemsDiff.find(d => d.productId === p.productId || (d.productName && d.productName === p.productName));
              const newQty = diff ? Math.max(0, p.quantity + diff.quantityDelta) : p.quantity;
              const newCost = diff?.newTotalCostPerUnit !== undefined ? diff.newTotalCostPerUnit : p.unitPurchasePrice;
              return {
                ...p,
                supplierName: payload.supplierName !== undefined ? payload.supplierName : p.supplierName,
                quantity: newQty,
                unitPurchasePrice: newCost,
                totalCost: newQty * newCost,
              };
            }
            return p;
          });

          return {
            products: updatedProducts,
            purchases: updatedPurchases,
          };
        });
      },

      registerSale: (clientName, clientPhone, items, paymentOptions) => {

        const ticketId = 'TICK-' + Math.random().toString(36).substr(2, 9).toUpperCase();
        set((state) => {
          const updatedProducts = JSON.parse(JSON.stringify(state.products)) as Product[];
          const newSaleRecords: SaleRecord[] = [];

          items.forEach(item => {
            const productIndex = updatedProducts.findIndex(p => p.id === item.productId);
            let pName = 'Producto Eliminado';
            let pSize = 'N/A';
            let pColor = 'N/A';
            let varIndex = -1;

            if (productIndex !== -1) {
              pName = updatedProducts[productIndex].name;
              varIndex = updatedProducts[productIndex].variants.findIndex(v => v.id === item.variantId);
              if(varIndex !== -1) {
                  updatedProducts[productIndex].variants[varIndex].stock -= item.quantity;
                  pSize = updatedProducts[productIndex].variants[varIndex].size;
                  pColor = updatedProducts[productIndex].variants[varIndex].color;
              }
            }

            const matchedProd = productIndex !== -1 ? updatedProducts[productIndex] : undefined;
            // En venta de Punto de Venta / Mostrador, se respeta el precio unitario fijado en el carrito (item.salePrice)
            let unitPrice = (typeof item.salePrice === 'number' && !isNaN(item.salePrice))
              ? item.salePrice
              : (matchedProd?.salePrice || 0);

            const itemRevenue = item.quantity * unitPrice;
            const hasPending = paymentOptions ? (paymentOptions.pendingAmount > 0) : false;

            newSaleRecords.push({
              id: Math.random().toString(36).substr(2, 9),
              ticketId,
              date: new Date().toISOString(),
              productId: item.productId,
              productName: pName,
              variantId: item.variantId,
              size: pSize,
              color: pColor,
              clientName,
              clientPhone,
              clientEmail: paymentOptions?.clientEmail || '',
              quantity: item.quantity,
              unitSalePrice: unitPrice,
              revenue: itemRevenue,
              status: hasPending ? 'Pendiente' : 'Pagada',
              paymentType: paymentOptions?.paymentType || 'total',
              paidAmount: paymentOptions ? paymentOptions.paidAmount : itemRevenue,
              pendingAmount: paymentOptions ? paymentOptions.pendingAmount : 0,
              remainingAmount: paymentOptions ? paymentOptions.pendingAmount : 0,
              paymentStatus: paymentOptions ? (paymentOptions.pendingAmount <= 0 ? 'full' : (paymentOptions.paidAmount > 0 ? 'partial' : 'pending')) : 'full',
              installmentsCount: paymentOptions?.installmentsCount || 1,
              installmentMonthlyAmount: (paymentOptions && paymentOptions.installmentsCount && paymentOptions.installmentsCount > 0)
                ? Math.round((paymentOptions.pendingAmount / paymentOptions.installmentsCount) * 100) / 100
                : 0,
              lastNotifiedMonth: paymentOptions && paymentOptions.paidAmount > 0 ? new Date().toISOString().substring(0, 7) : undefined,
              notes: paymentOptions?.notes || '',
              shippingCost: paymentOptions?.shippingCost || 0,
              shippingType: paymentOptions?.shippingType,
              shippingInvoiceUrl: paymentOptions?.shippingInvoiceUrl,
              shippingTrackingNumber: paymentOptions?.shippingTrackingNumber
            });
          });

          return {
            products: updatedProducts,
            sales: [...state.sales, ...newSaleRecords]
          };
        });
        return ticketId;
      },

      recordSalePayment: (ticketId, amount, note) => {
        const currentMonth = new Date().toISOString().substring(0, 7);
        set((state) => {
          const updatedSales = state.sales.map(s => {
            if (s.ticketId !== ticketId) return s;
            const currentPending = s.pendingAmount ?? s.remainingAmount ?? 0;
            const currentPaid = s.paidAmount ?? 0;
            const newPaid = currentPaid + amount;
            const newPending = Math.max(0, currentPending - amount);
            const isFullyPaid = newPending <= 0;
            return {
              ...s,
              paidAmount: newPaid,
              pendingAmount: newPending,
              remainingAmount: newPending,
              lastNotifiedMonth: currentMonth,
              status: (isFullyPaid ? 'Pagada' : 'Pendiente') as SaleRecord['status'],
              paymentStatus: (isFullyPaid ? 'full' : 'partial') as SaleRecord['paymentStatus'],
              adminNotes: note ? (s.adminNotes ? `${s.adminNotes} | ${note}` : note) : s.adminNotes
            };
          });
          return { sales: updatedSales };
        });
      },

      markSaleMonthPaid: (ticketId, monthStr) => {
        set((state) => {
          const updatedSales = state.sales.map(s => {
            if (s.ticketId !== ticketId) return s;
            return { ...s, lastNotifiedMonth: monthStr };
          });
          return { sales: updatedSales };
        });
      },

      registerWebSale: (clientName, clientPhone, items, customTicketId) => {
        const ticketId = customTicketId || ('WEB-' + Math.random().toString(36).substr(2, 9).toUpperCase());
        set((state) => {
          const updatedProducts = JSON.parse(JSON.stringify(state.products)) as Product[];
          const newSaleRecords: SaleRecord[] = [];

          items.forEach(item => {
            const productIndex = updatedProducts.findIndex(p => p.id === item.productId);
            let pName = item.productName || 'Producto';
            let pSize = item.size || 'N/A';
            let pColor = item.color || 'N/A';
            let pImage = item.imageUrl || '';
            let varIndex = -1;

            if (productIndex !== -1) {
              if (!item.productName) pName = updatedProducts[productIndex].name;
              if (!pImage && updatedProducts[productIndex].imageUrls?.length) {
                pImage = updatedProducts[productIndex].imageUrls![0];
              }
              varIndex = updatedProducts[productIndex].variants.findIndex(v => v.id === item.variantId);
              if(varIndex !== -1) {
                  // Retain / deduct stock immediately
                  updatedProducts[productIndex].variants[varIndex].stock -= item.quantity;
                  if (!item.size) pSize = updatedProducts[productIndex].variants[varIndex].size;
                  if (!item.color) pColor = updatedProducts[productIndex].variants[varIndex].color;
              }
            }

            // Apply Wholesale / Promo pricing
            let unitPrice = item.salePrice;
            const matchedProd = updatedProducts[productIndex];
            const matchedVar = varIndex !== -1 ? matchedProd?.variants[varIndex] : undefined;

            let wouldApplyWholesale = false;
            let wholesaleP: number | null = null;
            if (item.quantity >= state.wholesaleConfig.minQuantity) {
              wouldApplyWholesale = true;
              const customWholesale = (matchedVar?.manualWholesalePrice !== undefined && matchedVar.manualWholesalePrice > 0)
                ? matchedVar.manualWholesalePrice
                : (matchedProd?.wholesalePrice !== undefined && matchedProd.wholesalePrice > 0 ? matchedProd.wholesalePrice : null);

              if (customWholesale != null) {
                wholesaleP = customWholesale;
              } else if (state.wholesaleConfig.enabled !== false && state.wholesaleConfig.discountPercentage > 0) {
                wholesaleP = Math.round(unitPrice * (1 - state.wholesaleConfig.discountPercentage / 100));
              }
            }

            const promoActive = Boolean(matchedProd?.promoEnabled && matchedProd.promoPrice && matchedProd.promoPrice > 0);
            const promoP = promoActive ? matchedProd!.promoPrice! : null;

            if (promoActive && promoP != null) {
              if (wouldApplyWholesale && wholesaleP != null) {
                unitPrice = promoP < wholesaleP ? promoP : wholesaleP;
              } else {
                unitPrice = promoP < unitPrice ? promoP : unitPrice;
              }
            } else if (wouldApplyWholesale && wholesaleP != null) {
              unitPrice = wholesaleP;
            }

            newSaleRecords.push({
              id: Math.random().toString(36).substr(2, 9),
              ticketId,
              date: new Date().toISOString(),
              productId: item.productId,
              productName: pName,
              variantId: item.variantId,
              size: pSize,
              color: pColor,
              clientName,
              clientPhone,
              quantity: item.quantity,
              unitSalePrice: unitPrice,
              revenue: item.quantity * unitPrice,
              status: 'Pendiente',
              paidAmount: 0,
              remainingAmount: item.quantity * unitPrice,
              paymentStatus: 'pending',
              productImageUrl: pImage
            });
          });

          return {
            products: updatedProducts,
            sales: [...state.sales, ...newSaleRecords]
          };
        });
        return ticketId;
      },

      approveOrderTicket: (ticketId, paidAmount, paymentStatus) => {
        set((state) => {
          const ticketSales = state.sales.filter(s => s.ticketId === ticketId);
          const ticketTotal = ticketSales.reduce((sum, s) => sum + s.revenue, 0);
          const remaining = Math.max(0, ticketTotal - paidAmount);

          const updatedSales = state.sales.map(s => {
            if (s.ticketId === ticketId) {
              return {
                ...s,
                status: 'Pagada' as const,
                paidAmount,
                remainingAmount: remaining,
                paymentStatus,
                confirmationDate: new Date().toISOString()
              };
            }
            return s;
          });

          return { sales: updatedSales };
        });
      },

      rejectOrderTicket: (ticketId) => {
        set((state) => {
          let updatedProducts = JSON.parse(JSON.stringify(state.products)) as Product[];
          const updatedSales = state.sales.map(s => {
            if (s.ticketId === ticketId && s.status !== 'Cancelada') {
              // Restore stock back to the product variant
              const productIndex = updatedProducts.findIndex(p => p.id === s.productId);
              if (productIndex !== -1) {
                const varIndex = updatedProducts[productIndex].variants.findIndex(v => v.id === s.variantId);
                if (varIndex !== -1) {
                  updatedProducts[productIndex].variants[varIndex].stock += s.quantity;
                }
              }
              return { ...s, status: 'Cancelada' as const };
            }
            return s;
          });

          return { products: updatedProducts, sales: updatedSales };
        });
      },

      updateOrderDeliveryStatus: (ticketId, deliveryStatus) => {
        set((state) => {
          const updatedSales = state.sales.map(s => {
            if (s.ticketId === ticketId) {
              return {
                ...s,
                deliveryStatus
              };
            }
            return s;
          });
          return { sales: updatedSales };
        });
      },

      updateOrderDetailsAdmin: (ticketId, updates) => {
        set((state) => {
          const ticketSales = state.sales.filter(s => s.ticketId === ticketId);
          const ticketTotal = ticketSales.reduce((sum, s) => sum + s.revenue, 0);
          const paid = updates.paidAmount !== undefined ? updates.paidAmount : (ticketSales[0]?.paidAmount || 0);
          const remaining = Math.max(0, ticketTotal - paid);

          const updatedSales = state.sales.map(s => {
            if (s.ticketId === ticketId) {
              return {
                ...s,
                ...(updates.status ? { status: updates.status } : {}),
                ...(updates.paymentStatus ? { paymentStatus: updates.paymentStatus } : {}),
                ...(updates.deliveryStatus ? { deliveryStatus: updates.deliveryStatus } : {}),
                ...(updates.adminNotes !== undefined ? { adminNotes: updates.adminNotes } : {}),
                paidAmount: paid,
                remainingAmount: remaining,
              };
            }
            return s;
          });
          return { sales: updatedSales };
        });
      },

      deleteSaleAndRestoreStock: (ticketId, fallbackItems) => {
        set((state) => {
          let updatedProducts = JSON.parse(JSON.stringify(state.products)) as Product[];
          const salesForTicket = state.sales.filter(s => s.ticketId === ticketId || s.id === ticketId);

          const itemsToRestore: Array<{
            productId?: string;
            variantId?: string;
            productName?: string;
            variantInfo?: string;
            quantity: number;
          }> = [];

          if (salesForTicket.length > 0) {
            salesForTicket.forEach(s => {
              if (s.status !== 'Cancelada') {
                itemsToRestore.push({
                  productId: s.productId,
                  variantId: s.variantId,
                  productName: s.productName,
                  variantInfo: `${s.color || ''} ${s.size || ''}`.trim(),
                  quantity: s.quantity || 1,
                });
              }
            });
          } else if (fallbackItems && fallbackItems.length > 0) {
            fallbackItems.forEach(item => {
              itemsToRestore.push({
                productId: item.productId,
                variantId: item.variantId,
                productName: item.productName,
                variantInfo: item.variantInfo,
                quantity: item.quantity || 1,
              });
            });
          }

          itemsToRestore.forEach(item => {
            let productIndex = -1;
            if (item.productId) {
              productIndex = updatedProducts.findIndex(p => p.id === item.productId);
            }
            if (productIndex === -1 && item.productName) {
              const lowerName = item.productName.trim().toLowerCase();
              productIndex = updatedProducts.findIndex(p => p.name.trim().toLowerCase() === lowerName);
            }

            if (productIndex !== -1) {
              const prod = updatedProducts[productIndex];
              let varIndex = -1;
              if (item.variantId) {
                varIndex = prod.variants.findIndex(v => v.id === item.variantId);
              }
              if (varIndex === -1 && item.variantInfo) {
                const info = item.variantInfo.toLowerCase();
                varIndex = prod.variants.findIndex(v =>
                  (v.size && info.includes(v.size.toLowerCase())) ||
                  (v.color && info.includes(v.color.toLowerCase()))
                );
              }
              if (varIndex === -1 && prod.variants.length === 1) {
                varIndex = 0;
              }

              if (varIndex !== -1) {
                prod.variants[varIndex].stock = (Number(prod.variants[varIndex].stock) || 0) + item.quantity;
              } else if (prod.variants.length > 0) {
                prod.variants[0].stock = (Number(prod.variants[0].stock) || 0) + item.quantity;
              }
            }
          });

          const updatedSales = state.sales.filter(s => s.ticketId !== ticketId && s.id !== ticketId);
          return { products: updatedProducts, sales: updatedSales };
        });
      },

      updateSaleTicketItems: (ticketId, newItems, options) => {
        set((state) => {
          let updatedProducts = JSON.parse(JSON.stringify(state.products)) as Product[];
          const salesForTicket = state.sales.filter(s => s.ticketId === ticketId || s.id === ticketId);

          if (salesForTicket.length === 0) {
            // Si la venta no está en state.sales (por ej. pedidos web o tickets externos),
            // actualizamos el stock de los productos si se proporcionaron items originales y nuevos items.
            if (options?.originalItems && Array.isArray(options.originalItems)) {
              // 1. Restaurar stock de los items que tenía antes
              options.originalItems.forEach(orig => {
                let pIdx = -1;
                if (orig.productId) {
                  pIdx = updatedProducts.findIndex(p => p.id === orig.productId);
                }
                if (pIdx === -1 && orig.productName) {
                  pIdx = updatedProducts.findIndex(p => p.name.trim().toLowerCase() === orig.productName!.trim().toLowerCase());
                }
                if (pIdx !== -1) {
                  const prod = updatedProducts[pIdx];
                  let vIdx = -1;
                  if (orig.variantId) vIdx = prod.variants.findIndex(v => v.id === orig.variantId);
                  if (vIdx === -1 && orig.variantInfo) {
                    const info = orig.variantInfo.toLowerCase();
                    vIdx = prod.variants.findIndex(v =>
                      (v.size && info.includes(v.size.toLowerCase())) ||
                      (v.color && info.includes(v.color.toLowerCase()))
                    );
                  }
                  if (vIdx === -1 && prod.variants.length > 0) vIdx = 0;
                  if (vIdx !== -1) {
                    prod.variants[vIdx].stock = (Number(prod.variants[vIdx].stock) || 0) + (Number(orig.quantity) || 1);
                  }
                }
              });

              // 2. Descontar stock para los nuevos items
              newItems.forEach(item => {
                let pIdx = -1;
                if (item.productId) {
                  pIdx = updatedProducts.findIndex(p => p.id === item.productId);
                }
                if (pIdx === -1 && item.productName) {
                  pIdx = updatedProducts.findIndex(p => p.name.trim().toLowerCase() === item.productName.trim().toLowerCase());
                }
                if (pIdx !== -1) {
                  const prod = updatedProducts[pIdx];
                  let vIdx = -1;
                  if (item.variantId) vIdx = prod.variants.findIndex(v => v.id === item.variantId);
                  if (vIdx === -1 && item.variantInfo) {
                    const info = item.variantInfo.toLowerCase();
                    vIdx = prod.variants.findIndex(v =>
                      (v.size && info.includes(v.size.toLowerCase())) ||
                      (v.color && info.includes(v.color.toLowerCase()))
                    );
                  }
                  if (vIdx === -1 && prod.variants.length > 0) vIdx = 0;
                  if (vIdx !== -1) {
                    prod.variants[vIdx].stock = Math.max(0, (Number(prod.variants[vIdx].stock) || 0) - (Number(item.quantity) || 1));
                  }
                }
              });

              return { products: updatedProducts };
            }
            return {};
          }

          const firstSale = salesForTicket[0];
          const clientName = firstSale.clientName || 'Consumidor Final';
          const clientPhone = firstSale.clientPhone || '';
          const originalDate = firstSale.date || new Date().toISOString();
          const paidAmount = Number(firstSale.paidAmount) || 0;
          const isSpecialWholesale = firstSale.isSpecialWholesale;
          const clientType = firstSale.clientType;
          const paymentType = firstSale.paymentType || 'cuotas';
          const installmentsCount = firstSale.installmentsCount || 1;
          const invoiceNumber = firstSale.invoiceNumber;

          // 1. Restaurar stock de los items que tenía antes
          salesForTicket.forEach(s => {
            if (s.status !== 'Cancelada') {
              let pIdx = updatedProducts.findIndex(p => p.id === s.productId);
              if (pIdx === -1 && s.productName) {
                pIdx = updatedProducts.findIndex(p => p.name.trim().toLowerCase() === s.productName.trim().toLowerCase());
              }
              if (pIdx !== -1) {
                const prod = updatedProducts[pIdx];
                let vIdx = -1;
                if (s.variantId) vIdx = prod.variants.findIndex(v => v.id === s.variantId);
                if (vIdx === -1 && (s.color || s.size)) {
                  vIdx = prod.variants.findIndex(v =>
                    (s.size && v.size === s.size) || (s.color && v.color === s.color)
                  );
                }
                if (vIdx === -1 && prod.variants.length > 0) vIdx = 0;
                if (vIdx !== -1) {
                  prod.variants[vIdx].stock = (Number(prod.variants[vIdx].stock) || 0) + (Number(s.quantity) || 1);
                }
              }
            }
          });

          // 2. Descontar stock para los nuevos items
          const newSaleRecords: SaleRecord[] = [];
          const effShippingType = options?.shippingType !== undefined ? options.shippingType : (firstSale.shippingType || 'pickup');
          const effShippingCost = effShippingType === 'pickup' ? 0 : (options?.shippingCost !== undefined ? Math.max(0, Number(options.shippingCost)) : (Number(firstSale.shippingCost) || 0));
          const effNotes = options?.adminNotes !== undefined ? options.adminNotes : (firstSale.notes || firstSale.adminNotes);

          const itemsSum = newItems.reduce((acc, it) => acc + ((Number(it.quantity) || 1) * (Number(it.price) || 0)), 0);
          const grandTotal = itemsSum + effShippingCost;
          const remaining = Math.max(0, grandTotal - paidAmount);
          const status = remaining <= 0 ? ('Pagada' as const) : ('Pendiente' as const);
          const paymentStatus = remaining <= 0 ? ('full' as const) : (paidAmount > 0 ? ('partial' as const) : ('pending' as const));

          newItems.forEach(item => {
            let pIdx = -1;
            if (item.productId) {
              pIdx = updatedProducts.findIndex(p => p.id === item.productId);
            }
            if (pIdx === -1 && item.productName) {
              pIdx = updatedProducts.findIndex(p => p.name.trim().toLowerCase() === item.productName.trim().toLowerCase());
            }

            let pName = item.productName || 'Producto';
            let pSize = 'N/A';
            let pColor = 'N/A';
            let pImage = item.imageUrl || '';

            if (pIdx !== -1) {
              const prod = updatedProducts[pIdx];
              pName = prod.name;
              if (!pImage && prod.imageUrls?.length) pImage = prod.imageUrls[0];

              let vIdx = -1;
              if (item.variantId) {
                vIdx = prod.variants.findIndex(v => v.id === item.variantId);
              }
              if (vIdx === -1 && item.variantInfo) {
                const info = item.variantInfo.toLowerCase();
                vIdx = prod.variants.findIndex(v =>
                  (v.size && info.includes(v.size.toLowerCase())) ||
                  (v.color && info.includes(v.color.toLowerCase()))
                );
              }
              if (vIdx === -1 && prod.variants.length > 0) vIdx = 0;

              if (vIdx !== -1) {
                prod.variants[vIdx].stock = Math.max(0, (Number(prod.variants[vIdx].stock) || 0) - item.quantity);
                if (prod.variants[vIdx].size) pSize = prod.variants[vIdx].size!;
                if (prod.variants[vIdx].color) pColor = prod.variants[vIdx].color!;
                if (!pImage && prod.variants[vIdx].imageUrl) pImage = prod.variants[vIdx].imageUrl!;
              }
            }

            const lineRevenue = (Number(item.quantity) || 1) * (Number(item.price) || 0);

            newSaleRecords.push({
              id: Math.random().toString(36).substr(2, 9),
              ticketId,
              date: originalDate,
              productId: item.productId || '',
              productName: pName,
              variantId: item.variantId,
              size: pSize,
              color: pColor,
              clientName,
              clientPhone,
              quantity: item.quantity,
              unitSalePrice: item.price,
              revenue: lineRevenue,
              status,
              paidAmount,
              remainingAmount: remaining,
              paymentStatus,
              paymentType,
              installmentsCount,
              shippingCost: effShippingCost,
              shippingType: effShippingType,
              notes: effNotes,
              adminNotes: effNotes,
              productImageUrl: pImage,
              isSpecialWholesale,
              clientType,
              invoiceNumber,
            });
          });

          // 3. Reemplazar los registros viejos con los nuevos en state.sales
          const otherSales = state.sales.filter(s => s.ticketId !== ticketId && s.id !== ticketId);
          return {
            products: updatedProducts,
            sales: [...otherSales, ...newSaleRecords],
          };
        });
      },

      deleteUserOrder: (ticketId) => {
        set((state) => {
          let updatedProducts = JSON.parse(JSON.stringify(state.products)) as Product[];
          const salesForTicket = state.sales.filter(s => s.ticketId === ticketId || s.id === ticketId);

          salesForTicket.forEach(s => {
            if (s.status !== 'Cancelada') {
              let productIndex = updatedProducts.findIndex(p => p.id === s.productId);
              if (productIndex === -1 && s.productName) {
                const lowerName = s.productName.trim().toLowerCase();
                productIndex = updatedProducts.findIndex(p => p.name.trim().toLowerCase() === lowerName);
              }
              if (productIndex !== -1) {
                const prod = updatedProducts[productIndex];
                let varIndex = prod.variants.findIndex(v => v.id === s.variantId);
                if (varIndex === -1 && (s.size || s.color)) {
                  varIndex = prod.variants.findIndex(v =>
                    (s.size && v.size === s.size) || (s.color && v.color === s.color)
                  );
                }
                if (varIndex === -1 && prod.variants.length === 1) {
                  varIndex = 0;
                }
                if (varIndex !== -1) {
                  prod.variants[varIndex].stock = (Number(prod.variants[varIndex].stock) || 0) + (s.quantity || 1);
                } else if (prod.variants.length > 0) {
                  prod.variants[0].stock = (Number(prod.variants[0].stock) || 0) + (s.quantity || 1);
                }
              }
            }
          });

          const updatedSales = state.sales.filter(s => s.ticketId !== ticketId && s.id !== ticketId);
          return { products: updatedProducts, sales: updatedSales };
        });
      },

      confirmSale: (saleId) => {
        set((state) => {
          // Check if saleId is a ticketId or individual item id
          const targetSale = state.sales.find(s => s.id === saleId || s.ticketId === saleId);
          const targetTicketId = targetSale?.ticketId || saleId;

          const updatedSales = state.sales.map(s => {
            if ((s.id === saleId || s.ticketId === targetTicketId) && s.status === 'Pendiente') {
              return { 
                ...s, 
                status: 'Pagada' as const, 
                paidAmount: s.revenue,
                remainingAmount: 0,
                paymentStatus: 'full' as const,
                confirmationDate: new Date().toISOString() 
              };
            }
            return s;
          });
          return { sales: updatedSales };
        });
      },

      cancelSale: (saleId) => {
        set((state) => {
          let updatedProducts = JSON.parse(JSON.stringify(state.products)) as Product[];
          const targetSale = state.sales.find(s => s.id === saleId || s.ticketId === saleId);
          const targetTicketId = targetSale?.ticketId || saleId;

          const updatedSales = state.sales.map(s => {
            if ((s.id === saleId || s.ticketId === targetTicketId) && s.status === 'Pendiente') {
              // Restore stock
              const productIndex = updatedProducts.findIndex(p => p.id === s.productId);
              if (productIndex !== -1) {
                const varIndex = updatedProducts[productIndex].variants.findIndex(v => v.id === s.variantId);
                if (varIndex !== -1) {
                  updatedProducts[productIndex].variants[varIndex].stock += s.quantity;
                }
              }
              return { ...s, status: 'Cancelada' as const };
            }
            return s;
          });

          return { products: updatedProducts, sales: updatedSales };
        });
      },

      updateMostradorClientType: (phone, name, newType) => {
        set((state) => {
          const cleanPhone = (phone || '').replace(/\D/g, '');
          const cleanName = (name || '').trim().toLowerCase();
          const updatedSales = state.sales.map(s => {
            const sPhone = (s.clientPhone || '').replace(/\D/g, '');
            const sName = (s.clientName || '').trim().toLowerCase();
            const matchPhone = cleanPhone && sPhone && (sPhone === cleanPhone || (cleanPhone.length >= 8 && sPhone.slice(-8) === cleanPhone.slice(-8)));
            const matchName = !cleanPhone && cleanName && sName === cleanName;
            if (matchPhone || matchName) {
              return {
                ...s,
                clientType: newType,
                isSpecialWholesale: newType === 'special_wholesale',
              };
            }
            return s;
          });
          return { sales: updatedSales };
        });
      },

      deleteProduct: (productId) => {
        set((state) => ({
          products: state.products.filter(p => p.id !== productId),
          lastExplicitDeleteAt: Date.now(),
          // Conservar compras y ventas en el historial: el costo de compra permanece como gasto/pérdida contable
        }));
      },

      deleteVariant: (productId, variantId) => {
           set((state) => {
               const newProducts = [...state.products];
               const pIdx = newProducts.findIndex(p => p.id === productId);
               if(pIdx !== -1) {
                   newProducts[pIdx] = { 
                     ...newProducts[pIdx], 
                     variants: newProducts[pIdx].variants.filter(v => v.id !== variantId) 
                   };
               }
               return {
                   products: newProducts,
               };
           });
      },

      updateProduct: (productId, data, variants) => {
         set((state) => {
            const newProducts = [...state.products];
            let newPurchases = [...state.purchases];
            let newSales = [...state.sales];
            const pIdx = newProducts.findIndex(p => p.id === productId);
            
            if(pIdx !== -1) {
              const oldProduct = newProducts[pIdx];
              const oldName = oldProduct.name;
              const newName = (data.name && data.name.trim()) ? data.name.trim() : oldProduct.name;

              // Si se cambió el nombre del producto, actualizarlo en cascada en purchases y sales
              if (data.name && data.name.trim() !== '' && newName.toLowerCase() !== oldName.toLowerCase()) {
                newPurchases = newPurchases.map(p =>
                  (p.productId === productId || (p.productName && p.productName.trim().toLowerCase() === oldName.trim().toLowerCase()))
                    ? { ...p, productName: newName }
                    : p
                );
                newSales = newSales.map(s =>
                  (s.productId === productId || (s.productName && s.productName.trim().toLowerCase() === oldName.trim().toLowerCase()))
                    ? { ...s, productName: newName }
                    : s
                );
              }
              
              if (variants) {
                  variants.forEach(newVar => {
                      const oldVar = oldProduct.variants.find(v => v.id === newVar.id);
                      if (oldVar) {
                          const diff = newVar.stock - oldVar.stock;
                          if (diff !== 0) {
                              // Generar ajuste en finanzas
                              newPurchases.push({
                                  id: 'adj-' + Math.random().toString(36).substr(2, 9),
                                  date: new Date().toISOString(),
                                  productId: oldProduct.id,
                                  productName: newName,
                                  variantId: newVar.id,
                                  size: newVar.size,
                                  color: newVar.color,
                                  quantity: diff, // Can be negative (refund) or positive (expense)
                                  unitPurchasePrice: data.purchasePrice !== undefined ? data.purchasePrice : oldProduct.purchasePrice,
                                  totalCost: diff * (data.purchasePrice !== undefined ? data.purchasePrice : oldProduct.purchasePrice)
                              });
                          }
                      } else {
                          // Es una variante totalmente nueva
                          newPurchases.push({
                              id: 'pch-' + Math.random().toString(36).substr(2, 9),
                              date: new Date().toISOString(),
                              productId: oldProduct.id,
                              productName: newName,
                              variantId: newVar.id,
                              size: newVar.size,
                              color: newVar.color,
                              quantity: newVar.stock,
                              unitPurchasePrice: data.purchasePrice !== undefined ? data.purchasePrice : oldProduct.purchasePrice,
                              totalCost: newVar.stock * (data.purchasePrice !== undefined ? data.purchasePrice : oldProduct.purchasePrice)
                          });
                      }
                  });
              }

              newProducts[pIdx] = { ...newProducts[pIdx], ...data };
              if (variants) {
                newProducts[pIdx].variants = variants;
              }
            }
            
            // ⚠️ IMPORTANTE: NO actualizamos las ventas históricas con el nuevo precio.
            // Las ventas ya realizadas tienen su precio unitario fijo al momento de la venta.
            // Solo actualizamos el nombre del producto en purchases/sales si cambió (ya hecho arriba),
            // pero JAMÁS el precio unitario registrado.

            return { products: newProducts, purchases: newPurchases, sales: newSales };
         });
      },

      createBundleProduct: (data) => {
        if (!data.name || !data.name.trim()) {
          return { success: false, error: 'Debes indicar un nombre para el combo.' };
        }
        if (!data.components || data.components.length === 0) {
          return { success: false, error: 'Debes agregar al menos un producto al combo.' };
        }
        const qtyToProduce = Math.max(1, Math.floor(Number(data.quantityToProduce) || 1));

        let errorMsg: string | null = null;
        const state = get();
        const updatedProducts = JSON.parse(JSON.stringify(state.products)) as Product[];
        const newPurchaseRecords: PurchaseRecord[] = [];

        // 1. Validar stock suficiente de cada componente
        for (const comp of data.components) {
          const prod = updatedProducts.find(p => p.id === comp.productId);
          if (!prod) {
            errorMsg = `El producto componente "${comp.productName}" no fue encontrado.`;
            break;
          }
          const variant = prod.variants.find(v => v.id === comp.variantId);
          if (!variant) {
            errorMsg = `La variante de "${comp.productName}" no fue encontrada.`;
            break;
          }
          const needed = (Number(comp.quantityPerBundle) || 1) * qtyToProduce;
          if ((Number(variant.stock) || 0) < needed) {
            errorMsg = `Stock insuficiente de "${comp.productName}" (${comp.variantInfo || variant.size}). Disponible: ${variant.stock}, Requerido: ${needed}`;
            break;
          }
        }

        if (errorMsg) {
          return { success: false, error: errorMsg };
        }

        // 2. Descontar stock físico de cada componente
        for (const comp of data.components) {
          const prod = updatedProducts.find(p => p.id === comp.productId)!;
          const variant = prod.variants.find(v => v.id === comp.variantId)!;
          const needed = (Number(comp.quantityPerBundle) || 1) * qtyToProduce;
          variant.stock = Math.max(0, (Number(variant.stock) || 0) - needed);
        }

        // 3. Calcular costo unitario total = suma(costo componentes) + costo insumos
        const componentsUnitCost = data.components.reduce(
          (sum, c) => sum + (Number(c.unitCost) || 0) * (Number(c.quantityPerBundle) || 1),
          0
        );
        const suppliesCost = Math.max(0, Number(data.suppliesCost) || 0);
        const totalUnitCost = componentsUnitCost + suppliesCost;

        const bundleId = 'bundle-' + Date.now().toString(36) + '-' + Math.random().toString(36).substr(2, 5);
        const variantId = 'v-bnd-' + Math.random().toString(36).substr(2, 9);

        // Registrar costo de insumos en compras/finanzas si aplica
        if (suppliesCost > 0) {
          newPurchaseRecords.push({
            id: 'pch-sup-' + Math.random().toString(36).substr(2, 9),
            date: new Date().toISOString(),
            productId: bundleId,
            productName: `Insumos / Packaging (${data.name.trim()})`,
            variantId,
            size: 'Insumos',
            color: 'Packaging',
            quantity: qtyToProduce,
            unitPurchasePrice: suppliesCost,
            totalCost: suppliesCost * qtyToProduce,
            purchaseCurrency: 'ARS',
            unitCostOriginal: suppliesCost,
            shippingPerUnitARS: 0,
            exchangeRate: 1,
          });
        }

        const comboGrp = findComboCategoryGroup(state.categoriesConfig);
        const defaultCat = comboGrp?.opciones?.[0] || comboGrp?.grupo || 'Set de Regalos';

        const newBundleProduct: Product = {
          id: bundleId,
          name: data.name.trim(),
          sku: data.sku?.trim() || ('SET-' + Math.random().toString(36).substr(2, 6).toUpperCase()),
          categoryId: data.categoryId?.trim() || defaultCat,
          targetGender: data.targetGender || 'Unisex',
          purchasePrice: totalUnitCost,
          salePrice: Number(data.retailPrice) || 0,
          wholesalePrice: data.wholesalePrice !== undefined && Number(data.wholesalePrice) > 0 ? Number(data.wholesalePrice) : (Number(data.retailPrice) || 0),
          notForPublicSale: Boolean(data.notForPublicSale),
          imageUrls: data.imageUrls && data.imageUrls.length > 0 ? data.imageUrls : [],
          description: data.description || '',
          tag: data.tag,
          showTag: data.showTag,
          isBundle: true,
          bundleComponents: data.components,
          suppliesCost,
          variants: [
            {
              id: variantId,
              size: 'Set Completo',
              color: 'Único',
              stock: qtyToProduce,
              unitPurchasePrice: totalUnitCost,
              manualSalePrice: Number(data.retailPrice) || 0,
              manualWholesalePrice: data.wholesalePrice !== undefined && Number(data.wholesalePrice) > 0 ? Number(data.wholesalePrice) : (Number(data.retailPrice) || 0)
            }
          ]
        };

        updatedProducts.unshift(newBundleProduct);

        set((prev) => ({
          products: updatedProducts,
          purchases: newPurchaseRecords.length > 0 ? [...prev.purchases, ...newPurchaseRecords] : prev.purchases,
        }));

        return { success: true, product: newBundleProduct };
      },

      produceMoreBundles: (productId, quantity) => {
        const qty = Math.max(1, Math.floor(Number(quantity) || 1));
        const state = get();
        const updatedProducts = JSON.parse(JSON.stringify(state.products)) as Product[];
        const bundle = updatedProducts.find(p => p.id === productId);

        if (!bundle) return { success: false, error: 'Combo no encontrado' };
        if (!bundle.isBundle || !bundle.bundleComponents || bundle.bundleComponents.length === 0) {
          return { success: false, error: 'Este producto no es un combo o no tiene componentes definidos.' };
        }

        // Validar stock de cada componente
        for (const comp of bundle.bundleComponents) {
          const prod = updatedProducts.find(p => p.id === comp.productId);
          if (!prod) return { success: false, error: `Componente "${comp.productName}" no encontrado.` };
          const variant = prod.variants.find(v => v.id === comp.variantId);
          if (!variant) return { success: false, error: `Variante de "${comp.productName}" no encontrada.` };
          const needed = (Number(comp.quantityPerBundle) || 1) * qty;
          if ((Number(variant.stock) || 0) < needed) {
            return {
              success: false,
              error: `Stock insuficiente de "${comp.productName}" (${comp.variantInfo || variant.size}). Disponible: ${variant.stock}, Requerido: ${needed}`
            };
          }
        }

        // Descontar componentes
        for (const comp of bundle.bundleComponents) {
          const prod = updatedProducts.find(p => p.id === comp.productId)!;
          const variant = prod.variants.find(v => v.id === comp.variantId)!;
          variant.stock = Math.max(0, (Number(variant.stock) || 0) - (Number(comp.quantityPerBundle) || 1) * qty);
        }

        // Agregar al stock del combo
        if (bundle.variants && bundle.variants.length > 0) {
          bundle.variants[0].stock = (Number(bundle.variants[0].stock) || 0) + qty;
        } else {
          bundle.variants = [{
            id: 'v-' + Math.random().toString(36).substr(2, 9),
            size: 'Set Completo',
            color: 'Único',
            stock: qty,
            unitPurchasePrice: bundle.purchasePrice,
            manualSalePrice: bundle.salePrice,
            manualWholesalePrice: bundle.wholesalePrice,
          }];
        }

        const newPurchases: PurchaseRecord[] = [];
        const suppliesCost = Math.max(0, Number(bundle.suppliesCost) || 0);
        if (suppliesCost > 0) {
          newPurchases.push({
            id: 'pch-sup-' + Math.random().toString(36).substr(2, 9),
            date: new Date().toISOString(),
            productId: bundle.id,
            productName: `Insumos / Packaging (${bundle.name})`,
            variantId: bundle.variants[0].id,
            size: 'Insumos',
            color: 'Packaging',
            quantity: qty,
            unitPurchasePrice: suppliesCost,
            totalCost: suppliesCost * qty,
            purchaseCurrency: 'ARS',
            unitCostOriginal: suppliesCost,
            shippingPerUnitARS: 0,
            exchangeRate: 1,
          });
        }

        set((prev) => ({
          products: updatedProducts,
          purchases: newPurchases.length > 0 ? [...prev.purchases, ...newPurchases] : prev.purchases,
        }));

        return { success: true };
      },

      disassembleBundle: (productId, quantity) => {
        const qty = Math.max(1, Math.floor(Number(quantity) || 1));
        const state = get();
        const updatedProducts = JSON.parse(JSON.stringify(state.products)) as Product[];
        const bundle = updatedProducts.find(p => p.id === productId);

        if (!bundle) return { success: false, error: 'Combo no encontrado' };
        if (!bundle.isBundle || !bundle.bundleComponents || bundle.bundleComponents.length === 0) {
          return { success: false, error: 'Este producto no es un combo configurado.' };
        }

        const currentStock = bundle.variants?.[0]?.stock || 0;
        if (currentStock < qty) {
          return {
            success: false,
            error: `Stock insuficiente en el combo para desarmar. Tienes ${currentStock} en stock e intentas desarmar ${qty}.`
          };
        }

        // Restar del combo
        bundle.variants[0].stock = Math.max(0, currentStock - qty);

        // Restaurar a componentes individuales
        for (const comp of bundle.bundleComponents) {
          const prod = updatedProducts.find(p => p.id === comp.productId);
          if (prod) {
            const variant = prod.variants.find(v => v.id === comp.variantId);
            if (variant) {
              variant.stock = (Number(variant.stock) || 0) + (Number(comp.quantityPerBundle) || 1) * qty;
            }
          }
        }

        set({ products: updatedProducts });
        return { success: true };
      },

      importData: (data: any) => {
          set((state) => {
            const rawProducts = data.products ?? state.products;
            const sanitizedProducts = Array.isArray(rawProducts)
              ? rawProducts.map((p: any) => ({
                  ...p,
                  variants: consolidateProductVariants(p.variants || [])
                }))
              : rawProducts;

            return {
              globalMarkupPrc: data.globalMarkupPrc ?? state.globalMarkupPrc,
              wholesaleConfig: data.wholesaleConfig ?? state.wholesaleConfig,
              categoriesConfig: data.categoriesConfig ?? state.categoriesConfig,
              variantGroupsConfig: data.variantGroupsConfig ?? state.variantGroupsConfig,
              perfumeTypesConfig: data.perfumeTypesConfig ?? state.perfumeTypesConfig ?? DEFAULT_PERFUME_TYPES,
              invoiceSettings: data.invoiceSettings ? { ...DEFAULT_INVOICE_SETTINGS, ...data.invoiceSettings } : state.invoiceSettings,
              products: sanitizedProducts,
              purchases: data.purchases ?? state.purchases,
              sales: data.sales ?? state.sales,
              serverUpdatedAt: data.updatedAt ?? state.serverUpdatedAt ?? null,
            };
          });
      },

      updateInvoiceSettings: (settings) => {
        set((state) => ({
          invoiceSettings: {
            ...(state.invoiceSettings || DEFAULT_INVOICE_SETTINGS),
            ...settings,
          },
        }));
      },

      getNextInvoiceNumber: (ticketId?: string) => {
        const state = get();
        if (ticketId) {
          const existing = state.sales.find((s) => s.ticketId === ticketId && s.invoiceNumber);
          if (existing?.invoiceNumber) {
            return existing.invoiceNumber;
          }
        }

        const currentCounter = (state.invoiceSettings?.invoiceCounter || 0) + 1;
        const pos = String(state.invoiceSettings?.pointOfSale || 1).padStart(4, '0');
        const num = String(currentCounter).padStart(8, '0');
        const formatted = `${pos}-${num}`;

        set((prev) => {
          const nextSales = ticketId
            ? prev.sales.map((s) => (s.ticketId === ticketId ? { ...s, invoiceNumber: formatted } : s))
            : prev.sales;
          return {
            invoiceSettings: {
              ...(prev.invoiceSettings || DEFAULT_INVOICE_SETTINGS),
              invoiceCounter: currentCounter,
            },
            sales: nextSales,
          };
        });

        return formatted;
      },
    }),
    {
      name: 'perfumeria-data-v9',
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        if (!state.perfumeTypesConfig || !state.perfumeTypesConfig.length) {
          state.perfumeTypesConfig = DEFAULT_PERFUME_TYPES;
        }
        if (!state.invoiceSettings) {
          state.invoiceSettings = DEFAULT_INVOICE_SETTINGS;
        } else {
          state.invoiceSettings = {
            ...DEFAULT_INVOICE_SETTINGS,
            ...state.invoiceSettings,
          };
        }
        if (Array.isArray(state.categoriesConfig)) {
          let combosGroup = state.categoriesConfig.find(c => isComboCategoryName(c?.grupo));
          if (!combosGroup) {
            combosGroup = {
              grupo: 'Combos & Regalos',
              variantGroupId: 'none',
              opciones: [
                'Set de Regalos',
                'Ramos de Maquillaje',
                'Cajas Sorpresa',
                'Sets de Perfumería',
                'Combos Especiales'
              ]
            };
            state.categoriesConfig.push(combosGroup);
          } else {
            // Ya existe una categoría que comienza con la palabra "Combo" (ej. "Combos & Regalos", "Combos", etc.)
            // No creamos otra categoría. Aseguramos que tenga al menos una opción válida si estuviera vacía.
            if (!Array.isArray(combosGroup.opciones) || combosGroup.opciones.length === 0) {
              combosGroup.opciones = ['Set de Regalos'];
            }
          }
        }
        if (Array.isArray(state.products)) {
          state.products = state.products.map(p => ({
            ...p,
            variants: consolidateProductVariants(p.variants || [])
          }));
        }
      }
    }
  )
);

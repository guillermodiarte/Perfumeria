import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// GET /api/store/sync - Recupera el catálogo y finanzas completo guardado en la base de datos
export async function GET(req: NextRequest) {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: 'catalog_store_data' },
    });

    if (!setting || !setting.value) {
      return NextResponse.json({ data: null });
    }

    let parsed = setting.value;
    try {
      if (typeof parsed === 'string') {
        parsed = JSON.parse(parsed);
      }
    } catch (e) {
      console.error('Error parsing catalog_store_data from DB:', e);
      return NextResponse.json({ data: null });
    }

    return NextResponse.json({ data: parsed }, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (error: any) {
    console.error('GET /api/store/sync error:', error);
    return NextResponse.json({ error: error.message, data: null }, { status: 500 });
  }
}

// POST /api/store/sync - Guarda y sincroniza todo el estado del catálogo en la base de datos SQLite
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Payload inválido' }, { status: 400 });
    }

    const incomingProducts = Array.isArray(body.products) ? body.products : [];
    const forceOverwrite = body.forceOverwrite === true;
    const allowProductDeletion = body.allowProductDeletion === true;
    const baseUpdatedAt = typeof body.baseUpdatedAt === 'string' ? body.baseUpdatedAt : null;

    // Verificar estado actual en la BD para evitar sobrescritura accidental con datos viejos o vacíos
    const existingSetting = await prisma.siteSetting.findUnique({
      where: { key: 'catalog_store_data' },
    });

    let existingData: any = null;
    if (existingSetting?.value) {
      try {
        existingData = typeof existingSetting.value === 'string'
          ? JSON.parse(existingSetting.value)
          : existingSetting.value;
      } catch {
        existingData = null;
      }
    }

    const existingProducts: any[] = Array.isArray(existingData?.products) ? existingData.products : [];
    const existingUpdatedAt: string | null = existingData?.updatedAt || null;

    if (!forceOverwrite && existingProducts.length > 0) {
      // 1. Nunca permitir vaciar todo el catálogo sin forceOverwrite
      if (incomingProducts.length === 0) {
        console.warn(`[POST /api/store/sync] BLOQUEADO intento de vaciar catálogo (${existingProducts.length} -> 0 productos).`);
        return NextResponse.json(
          {
            error: 'conflict',
            message: 'Se bloqueó la sincronización porque intentaba vaciar todo el catálogo.',
            serverUpdatedAt: existingUpdatedAt,
          },
          { status: 409 }
        );
      }

      // 2. Detectar si desaparecerían productos que existen en la BD
      const incomingIds = new Set(incomingProducts.map((p: any) => String(p?.id || '')));
      const missingProducts = existingProducts.filter((p: any) => p?.id && !incomingIds.has(String(p.id)));

      if (missingProducts.length > 0) {
        const isStaleVersion = Boolean(baseUpdatedAt && existingUpdatedAt && baseUpdatedAt !== existingUpdatedAt);

        if (isStaleVersion || !allowProductDeletion) {
          console.warn(
            `[POST /api/store/sync] BLOQUEADO por pérdida de ${missingProducts.length} producto(s) ` +
            `(existing: ${existingProducts.length}, incoming: ${incomingProducts.length}, ` +
            `isStale: ${isStaleVersion}, allowDeletion: ${allowProductDeletion}).`
          );
          return NextResponse.json(
            {
              error: 'conflict',
              message: 'Tu sesión tenía datos desactualizados. Se recargará la última versión del servidor para proteger tus productos.',
              serverUpdatedAt: existingUpdatedAt,
              missingCount: missingProducts.length,
            },
            { status: 409 }
          );
        }
      }
    }

    if (existingProducts.length !== incomingProducts.length) {
      console.log(
        `[POST /api/store/sync] Cambio en cantidad de productos: ${existingProducts.length} -> ${incomingProducts.length}` +
        (allowProductDeletion ? ' (eliminación explícita)' : '') +
        (forceOverwrite ? ' (restauración/overwrite)' : '')
      );
    }

    const nowIso = new Date().toISOString();

    // Preservar y enriquecer campos extendidos de compras (moneda original, tasa de cambio, costo original)
    let processedPurchases = body.purchases || [];
    if (Array.isArray(processedPurchases) && processedPurchases.length > 0) {
      const batches = await prisma.purchaseBatch.findMany({
        include: { items: true, supplier: true },
      });
      const batchMap = new Map();
      batches.forEach(b => batchMap.set(b.batch_number, b));

      processedPurchases = processedPurchases.map((p: any) => {
        if (p.batchId && batchMap.has(p.batchId)) {
          const b = batchMap.get(p.batchId);
          const item = b.items.find((it: any) =>
            (it.product_id && it.product_id === p.productId) ||
            (it.product_name && p.productName && it.product_name.toLowerCase().includes(p.productName.toLowerCase())) ||
            (p.productName && it.product_name && p.productName.toLowerCase().includes(it.product_name.toLowerCase()))
          );
          return {
            ...p,
            purchaseCurrency: p.purchaseCurrency || b.currency || 'ARS',
            exchangeRate: p.exchangeRate !== undefined ? p.exchangeRate : (b.exchange_rate ?? 1),
            unitCostOriginal: p.unitCostOriginal !== undefined ? p.unitCostOriginal : (item ? item.unit_cost_original : undefined),
            shippingPerUnitARS: p.shippingPerUnitARS !== undefined ? p.shippingPerUnitARS : (item ? item.shipping_per_unit_ars : undefined),
            supplierName: p.supplierName || b.supplier?.name || undefined,
          };
        }
        return p;
      });
    }

    const valueToStore = JSON.stringify({
      products: body.products || [],
      categoriesConfig: body.categoriesConfig || [],
      variantGroupsConfig: body.variantGroupsConfig || [],
      perfumeTypesConfig: body.perfumeTypesConfig || [],
      purchases: processedPurchases,
      sales: body.sales || [],
      globalMarkupPrc: body.globalMarkupPrc ?? 50,
      wholesaleConfig: body.wholesaleConfig ? {
        minQuantity: body.wholesaleConfig.minQuantity ?? 3,
        discountPercentage: body.wholesaleConfig.discountPercentage ?? 15,
        enabled: body.wholesaleConfig.enabled !== false,
      } : { minQuantity: 3, discountPercentage: 15, enabled: true },
      updatedAt: nowIso,
    });

    await prisma.siteSetting.upsert({
      where: { key: 'catalog_store_data' },
      update: { value: valueToStore },
      create: { key: 'catalog_store_data', value: valueToStore },
    });

    // Sincronizar nombres actualizados en purchase_batch_items solo si se solicita explícitamente
    if (body.syncBatchItemNames && Array.isArray(body.products)) {
      for (const prod of body.products) {
        if (prod.id && prod.name) {
          await prisma.purchaseBatchItem.updateMany({
            where: { product_id: prod.id },
            data: { product_name: prod.name },
          }).catch(() => {});
        }
      }
    }

    try {
      revalidatePath('/');
      revalidatePath('/catalog');
      revalidatePath('/admin');
    } catch {}

    return NextResponse.json({
      success: true,
      message: 'Catálogo y datos sincronizados correctamente en la base de datos.',
      updatedAt: nowIso,
    });
  } catch (error: any) {
    if (error.code === 'ECONNRESET' || error.message === 'aborted' || error.name === 'AbortError') {
      console.warn('[POST /api/store/sync] Petición cancelada por el cliente (desconexión / navegación)');
      return new Response(null, { status: 499 });
    }
    console.error('POST /api/store/sync error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

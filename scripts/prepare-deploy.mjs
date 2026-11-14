/**
 * prepare-deploy.mjs
 *
 * Limpia los datos de desarrollo del dev.db antes de hacer commit/push.
 *
 * El registro "catalog_store_data" en site_settings contiene todos los productos,
 * precios, ventas y compras del entorno LOCAL de desarrollo. Si este registro se
 * sube a git y se deploya en el VPS (cuando el volumen de producción está vacío o
 * es nuevo), pisa los precios/datos de producción con los de la máquina del desarrollador.
 *
 * Este script elimina ese registro del dev.db local para que, al deployar en el VPS,
 * la db no tenga precios de desarrollo "contaminando" producción. Los datos de producción
 * se restauran automáticamente desde el localStorage del navegador del admin cuando este
 * abre el panel de administración por primera vez en la nueva instancia.
 *
 * USO: node scripts/prepare-deploy.mjs
 *      npm run prepare-deploy  (si está configurado en package.json)
 */

import { execSync } from 'child_process';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../frontend/prisma/dev.db');

if (!existsSync(dbPath)) {
  console.error('❌ No se encontró el archivo frontend/prisma/dev.db');
  process.exit(1);
}

try {
  // Verificar si sqlite3 está disponible
  execSync('which sqlite3', { stdio: 'pipe' });
} catch {
  console.error('❌ sqlite3 no está instalado. Instalalo con: brew install sqlite3');
  process.exit(1);
}

try {
  // Verificar que el registro existe antes
  const before = execSync(
    `sqlite3 "${dbPath}" "SELECT COUNT(*) FROM site_settings WHERE key = 'catalog_store_data';"`,
    { encoding: 'utf8', stdio: 'pipe' }
  ).trim();

  if (before === '0') {
    console.log('✅ catalog_store_data ya estaba limpio en dev.db — nada que hacer.');
  } else {
    // Borrar el registro de catalog_store_data
    execSync(
      `sqlite3 "${dbPath}" "DELETE FROM site_settings WHERE key = 'catalog_store_data';"`,
      { stdio: 'inherit' }
    );
    console.log('✅ catalog_store_data eliminado del dev.db.');
    console.log('');
    console.log('📌 IMPORTANTE: Los datos de producción (precios, productos, ventas) NO se borraron');
    console.log('   del VPS. Solo se limpió la copia local de desarrollo del dev.db.');
    console.log('   Al deployar en el VPS con volumen existente, el VPS sigue usando su propia db.');
    console.log('   Si es un volumen nuevo/vacío, el admin deberá abrir el panel para sincronizar sus datos.');
  }

  // También limpiar admin_purchase_draft y admin_sale_draft para no subir borradores de desarrollo
  execSync(
    `sqlite3 "${dbPath}" "DELETE FROM site_settings WHERE key IN ('admin_purchase_draft', 'admin_sale_draft');"`,
    { stdio: 'pipe' }
  );
  console.log('✅ Borradores de compra/venta limpiados.');

  console.log('');
  console.log('🚀 dev.db listo para commit y deploy. Ahora podés hacer:');
  console.log('   git add frontend/prisma/dev.db');
  console.log('   git commit -m "deploy: limpieza de catalog_store_data"');
  console.log('   git push');

} catch (err) {
  console.error('❌ Error al limpiar dev.db:', err.message);
  process.exit(1);
}


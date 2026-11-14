#!/bin/sh
set -e

echo "=== Arrancando Aplicación Full-Stack Perfumería ==="

# Crear carpetas de persistencia
mkdir -p /app/data
mkdir -p /app/uploads

# Si dev.db fue montado como directorio por error de Docker en el host, advertir y corregir
if [ -d "/app/data/dev.db" ]; then
  echo "AVISO: /app/data/dev.db es un directorio (posible montaje erróneo). Removiendo directorio..."
  rm -rf "/app/data/dev.db"
fi

if [ -d "/app/prisma/dev.db" ]; then
  echo "AVISO: /app/prisma/dev.db es un directorio. Removiendo..."
  rm -rf "/app/prisma/dev.db"
fi

# Inicializar base de datos si no existe en el volumen persistente /app/data/dev.db
if [ ! -f "/app/data/dev.db" ]; then
  if [ -f "/app/prisma/dev.db" ]; then
    echo "Copiando base de datos inicial (estructura + admins) a /app/data/dev.db..."
    cp "/app/prisma/dev.db" "/app/data/dev.db"
    # ─────────────────────────────────────────────────────────────────────────
    # MUY IMPORTANTE: borrar catalog_store_data de la db recién copiada.
    # Este registro contiene los productos, precios y ventas que estaban en la
    # máquina del desarrollador al momento del commit.
    # En producción, el catálogo de precios/ventas SOLO debe venir del
    # localStorage del navegador del admin, que luego se sincroniza via
    # POST /api/store/sync. Si no borramos este registro, los precios del
    # entorno de desarrollo pisan los de producción cada vez que se redeploya
    # con una db vacía (volumen nuevo o reiniciado).
    # ─────────────────────────────────────────────────────────────────────────
    echo "Limpiando catalog_store_data de desarrollo del volumen nuevo de producción..."
    sqlite3 /app/data/dev.db "DELETE FROM site_settings WHERE key = 'catalog_store_data';" 2>/dev/null || true
    echo "✅ catalog_store_data limpiado. Los precios se cargarán desde el navegador del admin al iniciar sesión."
  else
    echo "Creando base de datos nueva en /app/data/dev.db..."
    touch "/app/data/dev.db"
  fi
else
  echo "✅ Base de datos de producción existente detectada en /app/data/dev.db — no se sobreescribe."
fi

# Mantener sincronizado prisma/dev.db con data/dev.db mediante symlink si es necesario
if [ -f "/app/data/dev.db" ] && [ ! -e "/app/prisma/dev.db" ]; then
  ln -s /app/data/dev.db /app/prisma/dev.db || true
fi

# Sincronizar catálogo de imágenes al volumen persistente /app/uploads
echo "Sincronizando catálogo de imágenes a /app/uploads..."
if [ -d "/app/uploads_init" ]; then
  cp -r /app/uploads_init/* /app/uploads/ 2>/dev/null || true
fi
if [ -d "/app/public/uploads" ]; then
  cp -r /app/public/uploads/* /app/uploads/ 2>/dev/null || true
fi

# Ajustar permisos
chmod -R 777 /app/data 2>/dev/null || true
chmod -R 777 /app/uploads 2>/dev/null || true

# Migración automática del esquema de base de datos SQLite
echo "Verificando y aplicando migraciones de Prisma..."
if [ -f "/app/prisma/migrate.js" ]; then
  node /app/prisma/migrate.js || true
fi

echo "Iniciando servidor Next.js en el puerto 3000..."
exec node server.js

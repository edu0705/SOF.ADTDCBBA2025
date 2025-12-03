#!/bin/bash

# --- CONFIGURACIÓN ---
# Nombre del contenedor de base de datos (según tu docker-compose.yml)
CONTAINER_NAME="adtdcbba_db"
DB_USER="postgres"

# Directorio donde guardar los backups (ruta absoluta recomendada)
# Ajusta esto a la ruta real de tu proyecto, ej: /home/tu-usuario/adtdcbba_project/backups
BACKUP_DIR="/home/edu-bel/adtdcbba_project/backups"

# Fecha para el nombre del archivo
DATE=$(date +%Y-%m-%d_%H-%M-%S)
FILENAME="backup_adtdcbba_$DATE.sql"

# --- PROCESO ---

echo "--- 🕒 Iniciando Respaldo: $DATE ---"

# 1. Asegurar que el directorio existe
mkdir -p $BACKUP_DIR

# 2. Ejecutar el dump (Volcado de datos)
# Usamos 'docker exec' para correr el comando dentro del contenedor sin entrar en él
if docker exec $CONTAINER_NAME pg_dumpall -c -U $DB_USER > "$BACKUP_DIR/$FILENAME"; then
    echo "✅ Base de datos exportada correctamente."
else
    echo "❌ Error al exportar la base de datos."
    exit 1
fi

# 3. Comprimir el archivo (Reduce el tamaño un 80-90%)
gzip "$BACKUP_DIR/$FILENAME"
echo "📦 Archivo comprimido: $FILENAME.gz"

# 4. LIMPIEZA: Borrar respaldos mayores a 7 días
# Esto evita que el disco se llene infinitamente
find $BACKUP_DIR -type f -name "backup_adtdcbba_*.gz" -mtime +7 -delete
echo "🗑️  Limpieza completada (se borraron archivos de +7 días)."

echo "--- 🎉 Respaldo Finalizado Exitosamente ---"
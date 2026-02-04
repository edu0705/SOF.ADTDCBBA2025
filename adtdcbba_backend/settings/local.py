from .base import *  # noqa: F403,F405

# MODO DESARROLLO
# Activa la pantalla amarilla de errores (Solo para tu PC, nunca en Producción)
DEBUG = True

ALLOWED_HOSTS = ["*"]
CORS_ALLOW_ALL_ORIGINS = True

# --- BASE DE DATOS ---
# Conectamos a PostgreSQL corriendo en Docker.
# Usamos el puerto externo 5433 para evitar conflictos con instalaciones locales en el 5432.
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": "adtdcbba_db",
        "USER": "postgres",
        "PASSWORD": "postgres",
        "HOST": "localhost",  # Tu máquina (Host)
        "PORT": "5433",  # Puerto expuesto por Docker
    }
}

# --- CHANNELS (TIEMPO REAL) ---
# Conectamos a Redis corriendo en Docker.
# Usamos el puerto externo 6380.
CHANNEL_LAYERS = {
    "default": {
        "BACKEND": "channels_redis.core.RedisChannelLayer",
        "CONFIG": {
            "hosts": [("127.0.0.1", 6380)],
        },
    },
}

print("🔧 CARGADA CONFIGURACIÓN: LOCAL (DOCKER PUERTOS 5433/6380)")

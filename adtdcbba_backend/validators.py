import os
from django.core.exceptions import ValidationError
from django.utils.translation import gettext_lazy as _


def validate_file_integrity(file):
    """
    Valida que el archivo sea realmente una imagen o PDF analizando sus cabeceras (Magic Bytes).
    Evita que se suban scripts maliciosos renombrados (ej: virus.exe -> foto.jpg).
    """
    # 1. Validación de Extensión (Primer filtro superficial)
    ext = os.path.splitext(file.name)[1].lower()
    valid_extensions = [".pdf", ".jpg", ".jpeg", ".png"]

    if ext not in valid_extensions:
        raise ValidationError(
            _("Extensión no permitida. Solo se aceptan: .jpg, .png, .pdf")
        )

    # 2. Validación de Contenido Real (Magic Bytes)
    # Leemos los primeros 4 bytes del archivo para ver su firma real
    try:
        file.seek(0)
        header = file.read(4)
        file.seek(
            0
        )  # IMPORTANTE: Reseteamos el cursor para que Django pueda guardar el archivo después
    except Exception:
        raise ValidationError(_("Error al leer el archivo. Puede estar corrupto."))

    # Firmas hexadecimales estándar:
    # JPEG: FF D8 FF ...
    # PNG:  89 50 4E 47 ...
    # PDF:  25 50 44 46 (%PDF)

    hex_header = header.hex().upper()

    is_jpeg = hex_header.startswith("FFD8FF")
    is_png = hex_header.startswith("89504E47")
    is_pdf = hex_header.startswith("25504446")

    if not (is_jpeg or is_png or is_pdf):
        # Si la firma no coincide, rechazamos el archivo aunque tenga extensión .jpg
        raise ValidationError(
            _("El archivo parece estar corrupto o es un tipo no permitido disfrazado.")
        )

    # 3. Validación de Tamaño (Máximo 5MB)
    limit_mb = 5
    if file.size > limit_mb * 1024 * 1024:
        raise ValidationError(
            _(f"El archivo es demasiado grande. Máximo {limit_mb}MB permitido.")
        )

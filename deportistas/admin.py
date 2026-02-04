from django.contrib import admin
from .models import Deportista, Arma, DocumentoDeportista, PrestamoArma


class ArmaInline(admin.TabularInline):
    """Muestra las armas que posee el deportista en su perfil"""

    model = Arma
    extra = 0
    show_change_link = True


class DocumentoInline(admin.StackedInline):
    """Muestra documentos escaneados (Cédula, Licencias)"""

    model = DocumentoDeportista
    extra = 0


@admin.register(Deportista)
class DeportistaAdmin(admin.ModelAdmin):
    # Alineamos los campos con los que realmente existen en el modelo Deportista
    list_display = (
        "full_name",
        "ci",
        "club",
        "tipo_modalidad",
        "vencimiento_credencial",
        "status",
    )
    list_filter = ("tipo_modalidad", "club", "status")
    search_fields = ("first_name", "apellido_paterno", "apellido_materno", "ci")
    inlines = [ArmaInline, DocumentoInline]
    ordering = ["apellido_paterno"]

    def full_name(self, obj):
        return f"{obj.apellido_paterno} {obj.apellido_materno or ''}, {obj.first_name}"

    full_name.short_description = "Nombre Completo"


@admin.register(Arma)
class ArmaAdmin(admin.ModelAdmin):
    list_display = ("marca", "modelo", "calibre", "matricula", "deportista")
    search_fields = (
        "matricula",
        "deportista__first_name",
        "deportista__apellido_paterno",
        "marca",
    )
    list_filter = ("calibre", "tipo")
    autocomplete_fields = ["deportista"]


@admin.register(DocumentoDeportista)
class DocumentoDeportistaAdmin(admin.ModelAdmin):
    # Campos reales: document_type, file, expiration_date, uploaded_at
    list_display = ("deportista", "document_type", "uploaded_at", "file")
    list_filter = ("document_type", "uploaded_at")
    search_fields = ("deportista__first_name", "deportista__ci")


@admin.register(PrestamoArma)
class PrestamoArmaAdmin(admin.ModelAdmin):
    # PrestamoArma actual tiene: arma, deportista_propietario, deportista_receptor, competencia, fecha_prestamo, observaciones
    list_display = ("arma", "deportista_receptor", "fecha_prestamo", "competencia")
    list_filter = ("fecha_prestamo",)
    search_fields = ("arma__matricula", "deportista_receptor__first_name")
    autocomplete_fields = ["arma", "deportista_receptor"]

from django.contrib import admin
from .models import (
    Competencia,
    Modalidad,
    Categoria,
    Poligono,
    Juez,
    Inscripcion,
    Resultado,
    Gasto,
    AutoridadFirma,
    CategoriaCompetencia,
    Participacion,
    Record,
    CompetenciaJuez,
)

# --- INLINES (Para editar cosas dentro de otras) ---


class CategoriaInline(admin.TabularInline):
    """Permite agregar categorías directamente desde la pantalla de Modalidad"""

    model = Categoria
    extra = 1


class ParticipacionInline(admin.TabularInline):
    """Muestra en qué categorías participa un deportista dentro de su inscripción"""

    model = Participacion
    extra = 0
    readonly_fields = ("costo_cobrado",)


class CategoriaCompetenciaInline(admin.TabularInline):
    """Permite definir costos por categoría al crear la competencia"""

    model = CategoriaCompetencia
    extra = 1


# --- ADMINS PRINCIPALES ---


@admin.register(Modalidad)
class ModalidadAdmin(admin.ModelAdmin):
    list_display = ("name", "es_fuego")
    list_filter = ("es_fuego",)
    search_fields = ("name",)
    inlines = [CategoriaInline]


@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ("name", "modalidad", "calibre_permitido")
    list_filter = ("modalidad",)
    search_fields = ("name", "modalidad__name")


@admin.register(Competencia)
class CompetenciaAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "start_date",
        "type",
        "status",
        "poligono",
        "costo_inscripcion_base",
    )
    list_filter = ("status", "type", "start_date")
    search_fields = ("name",)
    date_hierarchy = "start_date"
    filter_horizontal = (
        "jueces",
        "firmas_reportes",
    )  # Widget bonito para selección múltiple
    inlines = [CategoriaCompetenciaInline]

    fieldsets = (
        (
            "Datos Generales",
            {"fields": ("name", "description", "type", "status", "poligono")},
        ),
        (
            "Fechas y Horarios",
            {
                "fields": (
                    ("start_date", "end_date"),
                    ("hora_apertura", "hora_competencia"),
                )
            },
        ),
        (
            "Configuración Económica",
            {
                "fields": (
                    ("costo_inscripcion_base", "costo_limite_global"),
                    "banco_info",
                )
            },
        ),
        (
            "Documentación y Reportes",
            {
                "fields": (
                    "numero_convocatoria",
                    "contacto_nombre",
                    "contacto_telefono",
                    "archivo_convocatoria",
                    "resultados_pdf",
                    "firmas_reportes",
                )
            },
        ),
        ("Personal", {"fields": ("jueces",)}),
    )


@admin.register(Inscripcion)
class InscripcionAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "deportista",
        "competencia",
        "club",
        "estado",
        "monto_pagado",
        "costo_inscripcion",
    )
    list_filter = ("estado", "competencia", "club")
    search_fields = (
        "deportista__first_name",
        "deportista__apellido_paterno",
        "competencia__name",
    )
    inlines = [ParticipacionInline]
    autocomplete_fields = ["deportista", "competencia", "club"]
    readonly_fields = ("costo_inscripcion",)  # Calculado automáticamente


@admin.register(Resultado)
class ResultadoAdmin(admin.ModelAdmin):
    list_display = (
        "inscripcion",
        "puntaje",
        "ronda_o_serie",
        "es_descalificado",
        "fecha_registro",
    )
    list_filter = ("es_descalificado", "inscripcion__competencia")
    search_fields = (
        "inscripcion__deportista__first_name",
        "inscripcion__deportista__apellido_paterno",
    )
    readonly_fields = ("codigo_verificacion",)


@admin.register(Poligono)
class PoligonoAdmin(admin.ModelAdmin):
    list_display = ("name", "address", "numero_licencia", "user")
    search_fields = ("name",)
    raw_id_fields = ("user",)


@admin.register(Juez)
class JuezAdmin(admin.ModelAdmin):
    list_display = ("full_name", "license_number", "user")
    search_fields = ("full_name",)
    raw_id_fields = ("user",)


@admin.register(Gasto)
class GastoAdmin(admin.ModelAdmin):
    list_display = ("descripcion", "monto", "competencia", "fecha", "registrado_por")
    list_filter = ("competencia", "fecha")
    search_fields = ("descripcion",)


@admin.register(Record)
class RecordAdmin(admin.ModelAdmin):
    list_display = (
        "deportista",
        "puntaje",
        "modalidad",
        "categoria",
        "fecha_registro",
        "es_actual",
    )
    list_filter = ("modalidad", "es_actual")
    search_fields = ("deportista__first_name", "deportista__apellido_paterno")


# Registros simples
admin.site.register(AutoridadFirma)
admin.site.register(Participacion)  # Opcional, ya se ve dentro de Inscripcion
admin.site.register(CompetenciaJuez)

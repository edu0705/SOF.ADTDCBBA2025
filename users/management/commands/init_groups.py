from django.core.management.base import BaseCommand
from django.contrib.auth.models import Group, Permission
from django.contrib.contenttypes.models import ContentType

# Importamos tus modelos para sacar sus permisos
from competencias.models import Competencia, Resultado, Inscripcion, Gasto
from deportistas.models import Deportista, Arma
from clubs.models import Club


class Command(BaseCommand):
    help = "Configura los Grupos y Permisos iniciales del sistema (RBAC)"

    def handle(self, *args, **options):
        self.stdout.write("🔨 Iniciando configuración de grupos de seguridad...")

        # 1. Definición de la Matriz de Permisos
        # Formato: 'NombreGrupo': [ (Modelo, ['permiso_1', 'permiso_2']) ]
        # Permisos estándar: 'add', 'change', 'delete', 'view'

        configuracion_grupos = {
            # JUEZ: Solo registra puntajes y ve competencias. NO borra.
            "Juez": [
                (Competencia, ["view"]),
                (
                    Resultado,
                    ["add", "change", "view"],
                ),  # Puede crear y corregir puntajes
                (Inscripcion, ["view"]),  # Necesita ver quién compite
                (Deportista, ["view"]),  # Ver datos básicos
                (Arma, ["view"]),
            ],
            # ADMINISTRADOR DE POLÍGONO: Ve calendarios y reportes.
            "Encargado Polígono": [
                (Competencia, ["view"]),
                (Inscripcion, ["view"]),
                # Podría ver gastos si es relevante para su sede
            ],
            # TESORERO: Gestiona gastos e inscripciones (pagos).
            "Tesorero": [
                (Gasto, ["add", "change", "delete", "view"]),
                (Inscripcion, ["change", "view"]),  # Para aprobar pagos
                (Competencia, ["view"]),
            ],
            # REAFUC / AUDITORÍA: Solo lectura de todo lo sensible.
            "Autoridad REAFUC": [
                (Deportista, ["view"]),
                (Arma, ["view"]),
                (Competencia, ["view"]),
                (Resultado, ["view"]),
                (Club, ["view"]),
            ],
            # ADMINISTRADOR (Presidente/Secretaria): Control Total
            # Nota: El superusuario ya tiene todo, pero este grupo es útil para admins secundarios.
            "Administrador": [
                (Competencia, ["add", "change", "delete", "view"]),
                (Inscripcion, ["add", "change", "delete", "view"]),
                (Resultado, ["add", "change", "delete", "view"]),
                (Deportista, ["add", "change", "delete", "view"]),
                (Club, ["add", "change", "delete", "view"]),
                (Arma, ["add", "change", "delete", "view"]),
                (Gasto, ["add", "change", "delete", "view"]),
            ],
        }

        # 2. Proceso de Creación
        for nombre_grupo, modelos_permisos in configuracion_grupos.items():
            grupo, created = Group.objects.get_or_create(name=nombre_grupo)
            if created:
                self.stdout.write(f"   ✅ Grupo creado: {nombre_grupo}")
            else:
                self.stdout.write(f"   🔄 Actualizando grupo: {nombre_grupo}")

            # Limpiamos permisos anteriores para asegurar estado limpio
            grupo.permissions.clear()

            for modelo, acciones in modelos_permisos:
                ct = ContentType.objects.get_for_model(modelo)
                for accion in acciones:
                    codename = f"{accion}_{modelo._meta.model_name}"
                    try:
                        permiso = Permission.objects.get(
                            content_type=ct, codename=codename
                        )
                        grupo.permissions.add(permiso)
                    except Permission.DoesNotExist:
                        self.stdout.write(
                            self.style.WARNING(
                                f"      ⚠️ Permiso no encontrado: {codename}"
                            )
                        )

            self.stdout.write("      -> Permisos asignados correctamente.")

        self.stdout.write(
            self.style.SUCCESS(
                "✨ ¡Configuración de Grupos completada exitosamente! ✨"
            )
        )

from django.db import models
from django.conf import settings


class Club(models.Model):
    name = models.CharField(max_length=100)
    sigla = models.CharField(
        max_length=20, blank=True, null=True, help_text="Ej: CTT, CTI"
    )
    ciudad = models.CharField(max_length=100, blank=True, null=True)
    presidente = models.CharField(max_length=100, blank=True, null=True)
    logo = models.ImageField(upload_to="logos_clubes/", blank=True, null=True)

    # Usuario encargado del club (opcional)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="club_managed",
    )

    def __str__(self):
        return f"{self.name} ({self.sigla})" if self.sigla else self.name

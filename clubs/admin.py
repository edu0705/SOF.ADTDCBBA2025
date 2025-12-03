from django.contrib import admin
from .models import Club

@admin.register(Club)
class ClubAdmin(admin.ModelAdmin):
    list_display = ('name', 'siglas', 'president_name', 'fecha_fundacion', 'ciudad')
    search_fields = ('name', 'siglas', 'president_name')
    list_filter = ('ciudad',)
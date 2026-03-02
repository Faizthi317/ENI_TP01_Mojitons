from django.contrib import admin
from .models import Recipe

@admin.register(Recipe)
class RecipeAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "prep_time_minutes", "difficulty", "created_at")
    list_filter = ("category", "difficulty")
    search_fields = ("title",)
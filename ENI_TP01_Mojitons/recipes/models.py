from django.db import models

class Recipe(models.Model):
    class Category(models.TextChoices):
        ENTREE = "entree", "Entrée"
        PLAT = "plat", "Plat"
        DESSERT = "dessert", "Dessert"
        COCKTAIL = "cocktail", "Cocktail"

    class Difficulty(models.IntegerChoices):
        FACILE = 1, "Facile"
        MOYEN = 2, "Moyen"
        DIFFICILE = 3, "Difficile"

    title = models.CharField(max_length=120)
    category = models.CharField(max_length=20, choices=Category.choices)
    prep_time_minutes = models.PositiveIntegerField()
    image = models.ImageField(upload_to="recipes/", blank=True, null=True)

    portions = models.PositiveIntegerField(default=1)
    difficulty = models.IntegerField(choices=Difficulty.choices, default=Difficulty.FACILE)

    ingredients = models.TextField(help_text="1 ingrédient par ligne")
    steps = models.TextField(help_text="1 étape par ligne")
    utensils = models.TextField(blank=True, help_text="1 ustensile par ligne")

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
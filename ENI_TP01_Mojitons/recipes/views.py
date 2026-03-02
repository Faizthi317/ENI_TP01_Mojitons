from django.shortcuts import get_object_or_404, render
from .models import Recipe

def recipe_list(request):
    q = request.GET.get("q", "").strip()
    category = request.GET.get("category", "").strip()

    recipes = Recipe.objects.all().order_by("-created_at")

    if q:
        recipes = recipes.filter(title__icontains=q)
    if category:
        recipes = recipes.filter(category=category)

    return render(request, "recipes/listRecipe.html", {
        "recipes": recipes,
        "q": q,
        "category": category,
        "categories": Recipe.Category.choices,
    })

def recipe_detail(request, pk):
    recipe = get_object_or_404(Recipe, pk=pk)
    return render(request, "recipes/detailRecipe.html", {"recipe": recipe})
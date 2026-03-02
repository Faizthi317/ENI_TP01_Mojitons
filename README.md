# ENI TP01 — Mojitons

Application Django de gestion et consultation de recettes (entrées, plats, desserts, cocktails), avec recherche en direct et accès à l’administration.

## Fonctionnalités

- Liste des recettes sur la page d’accueil
- Filtre par catégorie
- Recherche en direct (mise à jour sans rechargement complet)
- Page détail d’une recette
- Upload d’image pour les recettes
- Accès à l’administration Django avec authentification

## Stack technique

- Python 3.13
- Django 6
- SQLite
- HTML/CSS/JavaScript (assets statiques séparés)

## Installation

Depuis la racine du projet :

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install django pillow
```

## Lancement du projet

```bash
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Application : http://127.0.0.1:8000/

Admin : http://127.0.0.1:8000/admin/

## Utilisation

- Aller sur l’accueil pour consulter les recettes.
- Écrire dans la barre de recherche : les résultats se filtrent automatiquement.
- Utiliser le sélecteur de catégorie pour affiner.
- Cliquer sur une recette pour voir le détail.
- Utiliser le bouton **Espace admin** pour se connecter et gérer les recettes.

## Structure du projet

```text
ENI_TP01_Mojitons/
├── manage.py
├── db.sqlite3
├── ENI_TP01_Mojitons/
│   ├── settings.py
│   ├── urls.py
│   └── recipes/
│       ├── models.py
│       ├── views.py
│       ├── urls.py
│       ├── migrations/
│       ├── templates/recipes/
│       │   ├── base.html
│       │   ├── listRecipe.html
│       │   ├── detailRecipe.html
│       │   └── index.html
│       └── static/recipes/
│           ├── styles/styles.css
│           └── scripts/listRecipe.js
└── .gitignore
```

## Commandes utiles

```bash
python manage.py check
python manage.py showmigrations
python manage.py createsuperuser
```

## Git

Le projet inclut un `.gitignore` adapté Python/Django (`__pycache__`, `.venv`, `db.sqlite3`, caches outils, etc.).

## Auteur

Thibault

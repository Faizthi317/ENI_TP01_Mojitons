import logging
import secrets
import requests
from urllib.parse import urlencode
from django.conf import settings
from django.shortcuts import redirect
from django.http import HttpResponse
from django.urls import reverse

logger = logging.getLogger(__name__)

def login(request):
    state = secrets.token_urlsafe(16)
    request.session["oidc_state"] = state
    redirect_uri = request.build_absolute_uri(reverse("kc_callback"))
    request.session["oidc_redirect_uri"] = redirect_uri
    request.session.modified = True

    params = urlencode({
        "client_id": settings.KEYCLOAK_CLIENT_ID,
        "response_type": "code",
        "scope": "openid",
        "redirect_uri": redirect_uri,
        "state": state,
        "prompt": "login",
    })

    auth_url = (
        f"{settings.KEYCLOAK_BASE_URL}/realms/{settings.KEYCLOAK_REALM}"
        f"/protocol/openid-connect/auth"
        f"?{params}"
    )
    return redirect(auth_url)

def callback(request):
    if request.GET.get("error"):
        error = request.GET.get("error")
        description = request.GET.get("error_description", "")
        logger.warning("OIDC callback error: %s - %s", error, description)
        return HttpResponse("OIDC authentication error.", status=400)

    code = request.GET.get("code")
    state = request.GET.get("state")
    expected_state = request.session.get("oidc_state")
    if not code:
        return HttpResponse("Missing authorization code", status=400)

    if expected_state and (not state or state != expected_state):
        return HttpResponse("Invalid OIDC state", status=400)

    redirect_uri = request.session.get("oidc_redirect_uri", settings.KEYCLOAK_REDIRECT_URI)

    client_secret = settings.KEYCLOAK_CLIENT_SECRET
    if not client_secret or client_secret == "COLLE_ICI_LE_SECRET":
        return HttpResponse(
            "Keycloak client secret manquant dans les settings Django.",
            status=500,
        )

    token_url = (
        f"{settings.KEYCLOAK_BASE_URL}/realms/{settings.KEYCLOAK_REALM}"
        f"/protocol/openid-connect/token"
    )

    data = {
        "grant_type": "authorization_code",
        "client_id": settings.KEYCLOAK_CLIENT_ID,
        "client_secret": client_secret,
        "code": code,
        "redirect_uri": redirect_uri,
    }

    r = requests.post(token_url, data=data, timeout=10)
    if not r.ok:
        logger.warning("Keycloak token exchange failed: %s - %s", r.status_code, r.text)
        return HttpResponse(
            "Token exchange failed.",
            status=401,
        )
    tokens = r.json()

    request.session.pop("oidc_state", None)
    request.session.pop("oidc_redirect_uri", None)
    request.session["access_token"] = tokens["access_token"]
    return redirect("recipes:list")

def logout(request):
    request.session.pop("access_token", None)
    return redirect("recipes:list")
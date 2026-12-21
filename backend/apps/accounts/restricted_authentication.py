"""Enforce per-account temporary CMS restrictions for authenticated API calls."""

from rest_framework.exceptions import PermissionDenied
from rest_framework_simplejwt.authentication import JWTAuthentication

RESTRICTED_CMS_PREFIXES = (
    "/api/cms/gallery/",
    "/api/cms/media/",
    "/api/cms/virtual-tour/",
    "/api/cms/content/",
    "/api/cms/static-pages/",
    "/api/cms/news/",
    "/api/cms/announcements/",
    "/api/cms/shop/payments/",
    "/api/shop/payments/",
    "/api/cms/users/",
)


class RestrictedAdminJWTAuthentication(JWTAuthentication):
    def authenticate(self, request):
        result = super().authenticate(request)
        if result is None:
            return None
        user, token = result
        profile = getattr(user, "profile", None)
        if (
            profile is not None
            and profile.restricted_admin
            and request.path.startswith(RESTRICTED_CMS_PREFIXES)
        ):
            raise PermissionDenied("دسترسی این حساب به این بخش موقتاً بسته است.")
        return user, token

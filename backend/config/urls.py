import re

from django.conf import settings
from django.contrib import admin
from django.urls import path, include, re_path
from django.views.decorators.cache import cache_control
from django.views.static import serve as serve_static
from drf_spectacular.views import SpectacularAPIView ,SpectacularSwaggerView


admin.site.site_header = "پنل مدیریت سایت"
admin.site.site_title = "مدیریت سایت"
admin.site.index_title = "داشبورد مدیریت"


urlpatterns = [
    path(settings.ADMIN_URL, admin.site.urls),
    path("api/", include("apps.core.urls")),
    path("api/", include("apps.site_settings.urls")),
    path("api/", include("apps.units.urls")),
    path("api/", include("apps.departments.urls")),
    path("api/", include("apps.news.urls")),
    path("api/", include("apps.accounts.urls")),
    path("api/", include("apps.announcements.urls")),
    path("api/", include("apps.content.urls")),
    path("api/", include("apps.gallery.urls")),
    path("api/", include("apps.dashboard.urls")),
    path("api/", include("apps.contact.urls")),
    path("api/", include("apps.registration.urls")),
    path("api/", include("apps.about.urls")),
    path("api/", include("apps.home.urls")),
    path("api/", include("apps.achievements.urls")),
    path("api/", include("apps.events.urls")),
    path("api/", include("apps.staff.urls")),
    path("api/", include("apps.shop.urls")),
    path("api/", include("apps.virtual_tour.urls")),
]



if settings.ENABLE_API_DOCS:
    urlpatterns += [
        path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
        path(
            "api/docs/",
            SpectacularSwaggerView.as_view(url_name="schema"),
            name="swagger-ui",
        ),
    ]

if settings.SERVE_MEDIA and settings.MEDIA_URL and not re.match(r"^[a-z]+://", settings.MEDIA_URL):
    # Upload names are random UUIDs and never reused, so they are safe to cache.
    urlpatterns += [
        re_path(
            r"^%s(?P<path>.*)$" % re.escape(settings.MEDIA_URL.lstrip("/")),
            cache_control(public=True, max_age=60 * 60 * 24 * 7)(serve_static),
            {"document_root": settings.MEDIA_ROOT},
        ),
    ]
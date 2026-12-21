from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import AccessToken

from apps.accounts.models import UserProfile


class RestrictedAdminAccessTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(username="limited-admin", password="unused-test-password")
        profile, _ = UserProfile.objects.get_or_create(user=self.user)
        profile.role = UserProfile.Role.GENERAL_MANAGER
        profile.restricted_admin = True
        profile.save()
        self.client = APIClient()
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {AccessToken.for_user(self.user)}")

    def test_cms_restrictions_reject_direct_api_access(self):
        for path in ("/api/cms/gallery/", "/api/cms/virtual-tour/scenes/", "/api/cms/news/categories/", "/api/cms/static-pages/"):
            with self.subTest(path=path):
                self.assertEqual(self.client.get(path).status_code, 403)

    def test_other_dashboard_endpoints_remain_available(self):
        response = self.client.get("/api/me/")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["restricted_admin"])

    def test_unrestricted_manager_keeps_gallery_access(self):
        manager = get_user_model().objects.create_user(username="regular-manager", password="unused-test-password")
        profile, _ = UserProfile.objects.get_or_create(user=manager)
        profile.role = UserProfile.Role.GENERAL_MANAGER
        profile.restricted_admin = False
        profile.save()
        client = APIClient()
        client.credentials(HTTP_AUTHORIZATION=f"Bearer {AccessToken.for_user(manager)}")
        self.assertEqual(client.get("/api/cms/gallery/").status_code, 200)

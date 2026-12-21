"""Provision one limited dashboard administrator without hardcoding credentials."""

import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.accounts.models import UserProfile


class Command(BaseCommand):
    help = "Create the restricted 'admin' dashboard account; set BESAT_RESTRICTED_ADMIN_PASSWORD first."

    @transaction.atomic
    def handle(self, *args, **options):
        password = os.environ.get("BESAT_RESTRICTED_ADMIN_PASSWORD", "")
        if len(password) < 16:
            raise CommandError("BESAT_RESTRICTED_ADMIN_PASSWORD must contain at least 16 characters.")
        User = get_user_model()
        if User.objects.filter(username="admin").exists():
            raise CommandError("Username admin already exists; refusing to alter an existing account.")
        user = User.objects.create_user(username="admin", password=password)
        profile, _ = UserProfile.objects.get_or_create(user=user)
        profile.role = UserProfile.Role.GENERAL_MANAGER
        profile.is_active = True
        profile.restricted_admin = True
        profile.full_name = "مدیر محدود"
        profile.save()
        self.stdout.write(self.style.SUCCESS("Restricted dashboard account 'admin' created."))

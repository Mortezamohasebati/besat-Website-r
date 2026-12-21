from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("accounts", "0002_userinvitation")]

    operations = [
        migrations.AddField(
            model_name="userprofile",
            name="restricted_admin",
            field=models.BooleanField(default=False, verbose_name="محدودیت موقت بخش‌های در حال به‌روزرسانی"),
        ),
    ]

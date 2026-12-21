from django.contrib import admin

from .models import StaffMember


@admin.register(StaffMember)
class StaffMemberAdmin(admin.ModelAdmin):
    list_display = (
        "full_name",
        "staff_type",
        "role_title",
        "scope",
        "unit",
        "department",
        "is_active",
        "is_featured",
        "order",
        "updated_at",
    )
    list_editable = (
        "is_active",
        "is_featured",
        "order",
    )
    list_filter = (
        "is_active",
        "is_featured",
        "staff_type",
        "scope",
        "unit",
        "department",
    )
    search_fields = (
        "full_name",
        "slug",
        "role_title",
        "bio",
        "email",
        "phone",
        "unit__title",
        "department__title",
    )
    readonly_fields = (
        "created_by",
        "updated_by",
        "created_at",
        "updated_at",
    )
    autocomplete_fields = (
        "unit",
        "department",
    )
    save_on_top = True

    fieldsets = (
        (
            "اطلاعات اصلی",
            {
                "fields": (
                    "is_active",
                    "full_name",
                    "slug",
                    "staff_type",
                    "role_title",
                    "bio",
                    "avatar",
                ),
            },
        ),
        (
            "اطلاعات تماس",
            {
                "fields": (
                    "email",
                    "phone",
                ),
            },
        ),
        (
            "ارتباط سازمانی",
            {
                "fields": (
                    "scope",
                    "unit",
                    "department",
                ),
            },
        ),
        (
            "نمایش",
            {
                "fields": (
                    "is_featured",
                    "order",
                ),
            },
        ),
        (
            "کاربران",
            {
                "fields": (
                    "created_by",
                    "updated_by",
                ),
            },
        ),
        (
            "تاریخ‌ها",
            {
                "fields": (
                    "created_at",
                    "updated_at",
                ),
            },
        ),
    )

    def get_queryset(self, request):
        return (
            super()
            .get_queryset(request)
            .select_related("unit", "department", "created_by", "updated_by")
        )

    def save_model(self, request, obj, form, change):
        if not change and obj.created_by_id is None:
            obj.created_by = request.user

        obj.updated_by = request.user

        super().save_model(request, obj, form, change)
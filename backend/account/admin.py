# # accounts/admin.py
# from django.contrib import admin
# from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

# from .models import (
#     User, 
#     Organization, 
#     Customer, 
#     Zone, 
#     Circle, 
#     Branch, Building, Floor, Room,
#     Site, 
#     LoginAudit,

#     ACBrand,
#     ACMasterModel,
#     ACOperatingMode,
#     ACTechnicalSpecification,
#     ACPowerSpecification,
#     ACModelLabelHistory,
#     ACModelSource,
# )


# @admin.register(User)
# class UserAdmin(BaseUserAdmin):
#     # list_display  = ("email", "name", "role", "scope_name", "is_active", "is_staff")
#     list_display = (
#         "email",
#         "name",
#         "role",
#         "scope_name",
#         "is_active",
#     )

#     @admin.display(description="Scope", ordering="role")
#     def scope_name(self, obj):
#         return obj.scope_name
    
#     list_filter   = ("role", "is_active", "is_staff")
#     search_fields = ("email", "name")
#     ordering      = ("name",)

#     fieldsets = (
#         (None, {"fields": ("email", "password")}),
#         ("Personal", {"fields": ("name", "phone")}),
#         ("Role & Scope", {
#             "fields": (
#                 "role",
#                 "organization", "customer", "zone", "circle", "branch", "site",
#             )
#         }),
#         ("Permissions", {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
#         ("Dates", {"fields": ("last_login", "date_joined", "last_login_ip")}),
#     )

#     add_fieldsets = (
#         (None, {
#             "classes": ("wide",),
#             "fields": (
#                 "email", "name", "password1", "password2",
#                 "role", "organization", "customer", "zone",
#                 "circle", "branch", "site",
#                 "is_active", "is_staff",
#             ),
#         }),
#     )


# @admin.register(Organization)
# class OrganizationAdmin(admin.ModelAdmin):
#     list_display  = ("name", "code", "is_active")
#     list_filter   = ("is_active",)
#     search_fields = ("name", "code")


# @admin.register(Customer)
# class CustomerAdmin(admin.ModelAdmin):
#     # was ("name", ...) — model field is `company`, not `name`
#     list_display   = ("company", "code", "organization", "is_active")
#     list_filter    = ("organization", "is_active")
#     search_fields  = ("company", "code", "company_email",
#                       "contact_person", "contact_person_email", "phone")
#     readonly_fields = ("created_at", "updated_at")


# # @admin.register(Zone)
# # class ZoneAdmin(admin.ModelAdmin):
# #     list_display = ("name", "code", "customer", "is_active")
# #     list_filter = ("customer", "is_active")


# # @admin.register(Circle)
# # class CircleAdmin(admin.ModelAdmin):
# #     list_display = ("name", "code", "zone", "is_active")
# #     list_filter = ("zone", "is_active")


# @admin.register(Branch)
# class BranchAdmin(admin.ModelAdmin):
#     list_display  = ("name", "code", "circle", "is_active")
#     list_filter   = ("circle", "is_active")

#     list_display = (
#         "name",
#         "code",
#         "customer",
#         "city",
#         "division",
#         "is_active",
#     )

#     list_filter = (
#         "is_active",
#         "customer",
#     )

#     search_fields = (
#         "name",
#         "code",
#         "customer__company",
#         "city__name",
#         "division__name",
#     )


# @admin.register(Site)
# class SiteAdmin(admin.ModelAdmin):
#     list_display  = ("name", "code", "branch", "is_active")
#     list_filter   = ("branch", "is_active")


# @admin.register(LoginAudit)
# class LoginAuditAdmin(admin.ModelAdmin):
#     list_display    = ("email_attempted", "role_attempted", "success", "ip_address", "created_at")
#     list_filter     = ("success", "role_attempted")
#     readonly_fields = [f.name for f in LoginAudit._meta.fields]
    

# @admin.register(Building)
# class BuildingAdmin(admin.ModelAdmin):
#     list_display = ("name", "code", "branch", "total_floors", "is_active")
#     list_filter = ("is_active",)
#     search_fields = ("name", "code", "branch__name")


# @admin.register(Floor)
# class FloorAdmin(admin.ModelAdmin):
#     list_display = ("name", "code", "branch", "building", "floor_number", "is_active")
#     list_filter = ("is_active",)
#     search_fields = ("name", "code", "branch__name", "building__name")


# @admin.register(Room)
# class RoomAdmin(admin.ModelAdmin):
#     list_display = ("name", "code", "floor", "is_active")
#     list_filter = ("is_active",)
#     search_fields = ("name", "code", "floor__name")


# # ============================================================
# # AC MASTER DATABASE ADMIN
# # ============================================================

# @admin.register(ACBrand)
# class ACBrandAdmin(admin.ModelAdmin):
#     list_display = ("brand_name", "manufacturer_name", "country_of_origin", "is_active")
#     search_fields = ("brand_name", "manufacturer_name")
#     list_filter = ("is_active",)


# @admin.register(ACMasterModel)
# class ACMasterModelAdmin(admin.ModelAdmin):
#     list_display = ("model_number", "brand", "ac_type", "launch_year", "inverter_technology", "is_active")
#     list_filter = ("brand", "ac_type", "inverter_technology", "is_active")
#     search_fields = ("model_number", "model_name", "brand__brand_name")
#     autocomplete_fields = ("brand",)
#     list_select_related = ("brand",)


# @admin.register(ACOperatingMode)
# class ACOperatingModeAdmin(admin.ModelAdmin):
#     list_display = ("mode_name",)
#     search_fields = ("mode_name",)


# @admin.register(ACTechnicalSpecification)
# class ACTechnicalSpecificationAdmin(admin.ModelAdmin):
#     list_display = ("model", "capacity_ton", "cooling_capacity_w", "refrigerant", "compressor_type")
#     search_fields = ("model__model_number", "model__brand__brand_name", "refrigerant")
#     autocomplete_fields = ("model",)


# @admin.register(ACPowerSpecification)
# class ACPowerSpecificationAdmin(admin.ModelAdmin):
#     list_display = ("model", "rated_input_power_w", "rated_voltage_v", "frequency_hz")
#     search_fields = ("model__model_number", "model__brand__brand_name")
#     autocomplete_fields = ("model",)


# @admin.register(ACModelLabelHistory)
# class ACModelLabelHistoryAdmin(admin.ModelAdmin):
#     list_display = ("model", "label_year", "star_rating", "iseer_rating", "annual_energy_consumption_kwh", "valid_from", "valid_to")
#     list_filter = ("label_year", "star_rating")
#     search_fields = ("model__model_number", "model__brand__brand_name", "bee_registration_number")
#     autocomplete_fields = ("model",)


# @admin.register(ACModelSource)
# class ACModelSourceAdmin(admin.ModelAdmin):
#     list_display = ("model", "source_type", "verification_status", "verified_at", "created_at")
#     list_filter = ("source_type", "verification_status")
#     search_fields = ("model__model_number", "model__brand__brand_name", "source_url")
#     autocomplete_fields = ("model",)




# accounts/admin.py
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import (
    User,
    Organization,
    Customer,
    Zone,
    Circle,
    Branch, Building, Floor, Room,
    Site,
    LoginAudit,

    ACBrand,
    ACMasterModel,
    ACOperatingMode,
    ACTechnicalSpecification,
    ACPowerSpecification,
    ACModelLabelHistory,
    ACModelSource,
)

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ("email", "name", "role", "scope_name", "is_active")
    list_filter = ("role", "is_active", "is_staff")
    search_fields = ("email", "name")
    ordering = ("name",)

    @admin.display(description="Scope", ordering="role")
    def scope_name(self, obj):
        return obj.scope_name

    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Personal", {"fields": ("name", "phone")}),
        ("Role & Scope", {"fields": ("role", "organization", "customer", "zone", "circle", "branch", "site")}),
        ("Permissions", {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
        ("Dates", {"fields": ("last_login", "date_joined", "last_login_ip")}),
    )

    add_fieldsets = (
        (None, {
            "classes": ("wide",),
            "fields": (
                "email", "name", "password1", "password2",
                "role", "organization", "customer", "zone",
                "circle", "branch", "site",
                "is_active", "is_staff",
            ),
        }),
    )

@admin.register(Organization)
class OrganizationAdmin(admin.ModelAdmin):
    list_display = ("name", "code", "is_active")
    list_filter = ("is_active",)
    search_fields = ("name", "code")

@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ("company", "code", "organization", "is_active")
    list_filter = ("organization", "is_active")
    search_fields = ("company", "code", "company_email", "contact_person", "contact_person_email", "phone")
    readonly_fields = ("created_at", "updated_at")

@admin.register(Branch)
class BranchAdmin(admin.ModelAdmin):
    list_display = ("name", "code", "customer", "city", "division", "is_active")
    list_filter = ("is_active", "customer")
    search_fields = ("name", "code", "customer__company", "city__name", "division__name")

@admin.register(Site)
class SiteAdmin(admin.ModelAdmin):
    list_display = ("name", "code", "branch", "is_active")
    list_filter = ("branch", "is_active")

@admin.register(LoginAudit)
class LoginAuditAdmin(admin.ModelAdmin):
    list_display = ("email_attempted", "role_attempted", "success", "ip_address", "created_at")
    list_filter = ("success", "role_attempted")
    readonly_fields = [f.name for f in LoginAudit._meta.fields]

@admin.register(Building)
class BuildingAdmin(admin.ModelAdmin):
    list_display = ("name", "code", "branch", "total_floors", "is_active")
    list_filter = ("is_active",)
    search_fields = ("name", "code", "branch__name")

@admin.register(Floor)
class FloorAdmin(admin.ModelAdmin):
    list_display = ("name", "code", "branch", "building", "floor_number", "is_active")
    list_filter = ("is_active",)
    search_fields = ("name", "code", "branch__name", "building__name")

@admin.register(Room)
class RoomAdmin(admin.ModelAdmin):
    list_display = ("name", "code", "floor", "is_active")
    list_filter = ("is_active",)
    search_fields = ("name", "code", "floor__name")

# AC MASTER DATABASE ADMIN
@admin.register(ACBrand)
class ACBrandAdmin(admin.ModelAdmin):
    list_display = ("brand_name", "manufacturer_name", "country_of_origin", "is_active")
    search_fields = ("brand_name", "manufacturer_name")
    list_filter = ("is_active",)

@admin.register(ACMasterModel)
class ACMasterModelAdmin(admin.ModelAdmin):
    list_display = ("model_number", "brand", "ac_type", "launch_year", "inverter_technology", "is_active")
    list_filter = ("brand", "ac_type", "inverter_technology", "is_active")
    search_fields = ("model_number", "model_name", "brand__brand_name")
    autocomplete_fields = ("brand",)
    list_select_related = ("brand",)

@admin.register(ACOperatingMode)
class ACOperatingModeAdmin(admin.ModelAdmin):
    list_display = ("mode_name",)
    search_fields = ("mode_name",)

@admin.register(ACTechnicalSpecification)
class ACTechnicalSpecificationAdmin(admin.ModelAdmin):
    list_display = ("model", "capacity_ton", "cooling_capacity_w", "refrigerant", "compressor_type")
    search_fields = ("model__model_number", "model__brand__brand_name", "refrigerant")
    autocomplete_fields = ("model",)

@admin.register(ACPowerSpecification)
class ACPowerSpecificationAdmin(admin.ModelAdmin):
    list_display = ("model", "rated_input_power_w", "rated_voltage_v", "frequency_hz")
    search_fields = ("model__model_number", "model__brand__brand_name")
    autocomplete_fields = ("model",)

@admin.register(ACModelLabelHistory)
class ACModelLabelHistoryAdmin(admin.ModelAdmin):
    list_display = ("model", "label_year", "star_rating", "iseer_rating", "annual_energy_consumption_kwh", "valid_from", "valid_to")
    list_filter = ("label_year", "star_rating")
    search_fields = ("model__model_number", "model__brand__brand_name", "bee_registration_number")
    autocomplete_fields = ("model",)

@admin.register(ACModelSource)
class ACModelSourceAdmin(admin.ModelAdmin):
    list_display = ("model", "source_type", "verification_status", "verified_at", "created_at")
    list_filter = ("source_type", "verification_status")
    search_fields = ("model__model_number", "model__brand__brand_name", "source_url")
    autocomplete_fields = ("model",)

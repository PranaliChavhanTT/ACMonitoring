
# import re

# from rest_framework import serializers
# from django.contrib.auth import authenticate
# from django.db import transaction
# from django.db.models import Q
# from django.core.exceptions import ValidationError as DjangoValidationError
# from .models import (
#     ACData, Country, DashboardPreference, User, Organization, Customer,
#     HierarchyType, Zone, Circle, Region, Division, State, District, Taluka,
#     City, Branch, Building, Floor, Room, Site, ACDevice, CustomerSiteMapping, SiteDeviceMapping,
#     CustomerDeviceMapping, Role, zonal_branch_parent_level,
# )

# class OrganizationSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Organization
#         fields = "__all__"

# class CustomerSerializer(serializers.ModelSerializer):
#     password = serializers.CharField(
#         write_only=True,
#         required=False,
#         allow_blank=True,
#         min_length=6,
#     )
#     login_email = serializers.SerializerMethodField()
#     head_office_hierarchy = serializers.SerializerMethodField()
#     filter_defaults = serializers.SerializerMethodField()

#     # Name-strings the React form sends (used to populate flat fields
#     # and/or resolve the head_office_city FK).
#     state = serializers.CharField(required=False, allow_blank=True)
#     district = serializers.CharField(required=False, allow_blank=True)
#     taluka = serializers.CharField(required=False, allow_blank=True)
#     city = serializers.CharField(required=False, allow_blank=True)

#     class Meta:
#         model = Customer
#         fields = "__all__"
#         read_only_fields = [
#             "organization",
#             "tpt_customer_id",
#             "created_at",
#             "updated_at",
#         ]
#         validators = []

#     def validate_zonal_hierarchy_config(self, value):
#         from .models import validate_zonal_hierarchy_config
#         try:
#             validate_zonal_hierarchy_config(value)
#         except DjangoValidationError as exc:
#             raise serializers.ValidationError(getattr(exc, "message_dict", str(exc)))
#         return value

#     def validate(self, attrs):
#         attrs = super().validate(attrs)
#         hierarchy_type = attrs.get("hierarchy_type", getattr(self.instance, "hierarchy_type", None))
#         config = attrs.get(
#             "zonal_hierarchy_config",
#             getattr(self.instance, "zonal_hierarchy_config", None),
#         )
#         if hierarchy_type == "ZONAL":
#             self.validate_zonal_hierarchy_config(config)
#             if self.instance is not None and "zonal_hierarchy_config" in attrs:
#                 old_zone_type = (self.instance.zonal_hierarchy_config or {}).get("zone_type")
#                 new_zone_type = (config or {}).get("zone_type")
#                 if old_zone_type and new_zone_type != old_zone_type:
#                     raise serializers.ValidationError({
#                         "zonal_hierarchy_config": (
#                             f"Zone classification is already fixed as {old_zone_type} and cannot be changed "
#                             "while this customer has an established Zonal hierarchy."
#                         )
#                     })
#                 if not old_zone_type and new_zone_type:
#                     existing_types = set(
#                         self.instance.zones.exclude(zone_type__isnull=True)
#                         .exclude(zone_type="")
#                         .values_list("zone_type", flat=True)
#                     )
#                     if existing_types and existing_types != {new_zone_type}:
#                         raise serializers.ValidationError({
#                             "zonal_hierarchy_config": (
#                                 "The selected classification does not match all existing Zones. "
#                                 "Standardize existing Zones before saving this setting."
#                             )
#                         })
#             # if self.instance and "zonal_hierarchy_config" in attrs:
#             config_changed = (
#                 self.instance is not None
#                 and "zonal_hierarchy_config" in attrs
#                 and attrs["zonal_hierarchy_config"]
#                     != (self.instance.zonal_hierarchy_config or {})
#             )

#             if config_changed:    
#                 levels = config.get("levels", [])
#                 expected_parent = zonal_branch_parent_level(config)
#                 existing_styles = []
#                 for field in ("division", "circle", "region", "zone"):
#                     if self.instance.branches.filter(**{f"{field}__isnull": False}).exists():
#                         existing_styles.append(field)
#                 if existing_styles and any(style != expected_parent for style in existing_styles):
#                     raise serializers.ValidationError({
#                         "zonal_hierarchy_config": (
#                             "The selected administrative path does not match existing branch parents. "
#                             "Re-parent existing branches before changing this setting."
#                         )
#                     })
#                 if "circle" in levels and expected_parent in ("region", "division"):
#                     direct_zone_regions = Branch.objects.filter(customer=self.instance).filter(
#                         Q(region__zone__isnull=False) | Q(division__region__zone__isnull=False)
#                     ).exists()
#                     if direct_zone_regions:
#                         raise serializers.ValidationError({
#                             "zonal_hierarchy_config": (
#                                 "This configuration includes Circle, but existing Region/Division records are directly under Zone. "
#                                 "Re-parent them under a Circle before enabling Circle."
#                             )
#                         })
#                 existing_locations = {
#                     "building": Building.objects.filter(branch__customer=self.instance).exists(),
#                     "floor": Floor.objects.filter(branch__customer=self.instance).exists(),
#                     "room": Room.objects.filter(floor__branch__customer=self.instance).exists(),
#                 }
#                 removed_in_use = [level for level, exists in existing_locations.items() if exists and level not in levels]
#                 if removed_in_use:
#                     raise serializers.ValidationError({
#                         "zonal_hierarchy_config": (
#                             "Cannot disable existing physical levels with saved records: "
#                             + ", ".join(removed_in_use)
#                             + ". Remove or migrate those records first."
#                         )
#                     })
#                 if (
#                     "building" in levels
#                     and not Building.objects.filter(branch__customer=self.instance).exists()
#                     and Floor.objects.filter(branch__customer=self.instance, building__isnull=True).exists()
#                 ):
#                     raise serializers.ValidationError({
#                         "zonal_hierarchy_config": (
#                             "Existing floors are linked directly to branches. Assign them to Buildings before enabling Building."
#                         )
#                     })
#         return attrs

#     # ------------------------------------------------------------------
#     # READ-ONLY OUTPUT
#     # ------------------------------------------------------------------
#     def get_head_office_hierarchy(self, obj):
#         if obj.hierarchy_type == "GEOGRAPHICAL":
#             city = getattr(obj, "head_office_city", None)
#             if not city:
#                 return ""
#             taluka = city.taluka
#             district = taluka.district if taluka else None
#             state = district.state if district else None
#             country = state.country if state else None
#             parts = [
#                 country.name if country else None,
#                 state.name if state else None,
#                 district.name if district else None,
#                 taluka.name if taluka else None,
#                 city.name,
#             ]
#             return " → ".join(p for p in parts if p)

#         if obj.hierarchy_type == "ZONAL":
#             division = getattr(obj, "head_office_division", None)
#             if not division:
#                 return ""
#             region = division.region
#             circle = region.circle if region else None
#             zone = circle.zone if circle else None
#             country = zone.country if zone else None
#             parts = [
#                 country.name if country else None,
#                 zone.name if zone else None,
#                 circle.name if circle else None,
#                 region.name if region else None,
#                 division.name,
#             ]
#             return " → ".join(p for p in parts if p)

#         return ""

#     def get_login_email(self, obj):
#         return (
#             User.objects
#             .filter(customer=obj, role=Role.CUSTOMER)
#             .values_list("email", flat=True)
#             .first()
#         )

#     def get_filter_defaults(self, obj):
#         defaults = {
#             "hierarchy": obj.hierarchy_type,
#             "country": "India",
#             "state": "",
#             "district": "",
#             "taluka": "",
#             "branch": "",
#             "floor": "",
#         }

#         if obj.hierarchy_type == "GEOGRAPHICAL":
#             city = getattr(obj, "head_office_city", None)
#             if city:
#                 taluka = city.taluka
#                 district = taluka.district if taluka else None
#                 state = district.state if district else None
#                 country = state.country if state else None
#                 defaults.update({
#                     "country": country.name if country else "India",
#                     "state": state.name if state else "",
#                     "district": district.name if district else "",
#                     "taluka": taluka.name if taluka else "",
#                 })

#         elif obj.hierarchy_type == "ZONAL":
#             division = getattr(obj, "head_office_division", None)
#             if division:
#                 region = division.region
#                 circle = region.circle if region else None
#                 zone = circle.zone if circle else None
#                 country = zone.country if zone else None
#                 defaults.update({
#                     "country": country.name if country else "India",
#                     "zone": zone.name if zone else "",
#                     "circle": circle.name if circle else "",
#                     "region": region.name if region else "",
#                     "division": division.name,
#                 })

#         return defaults

#     # ------------------------------------------------------------------
#     # LOGIN USER (kept for any endpoint that calls it)
#     # ------------------------------------------------------------------
#     def _ensure_login(self, customer):
#         email = (
#             customer.contact_person_email
#             or customer.company_email
#             or self.initial_data.get("contact_person_email")
#             or self.initial_data.get("company_email")
#         )
#         password = self.initial_data.get("password") or None
#         if not email:
#             return None

#         user = User.objects.filter(email__iexact=email).first()
#         if user is None:
#             user = User(
#                 email=email,
#                 customer=customer,
#                 role=Role.CUSTOMER,
#                 is_active=True,
#             )
#             if hasattr(user, "username"):
#                 user.username = email
#             if password:
#                 user.set_password(password)
#             else:
#                 user.set_unusable_password()
#             user.save()
#         else:
#             user.customer = customer
#             user.role = Role.CUSTOMER
#             if password:
#                 user.set_password(password)
#             user.save()
#         return user

#     # ------------------------------------------------------------------
#     # Helpers
#     # ------------------------------------------------------------------
#     def _model_field_names(self):
#         return {f.name for f in Customer._meta.get_fields()}

#     def _resolve_city(self, state_name, district_name, taluka_name, city_name):
#         if not all([state_name, district_name, taluka_name, city_name]):
#             return None
#         city = City.objects.filter(
#             name__iexact=city_name,
#             taluka__name__iexact=taluka_name,
#             taluka__district__name__iexact=district_name,
#             taluka__district__state__name__iexact=state_name,
#         ).first()
#         if city is None:
#             raise serializers.ValidationError(
#                 {"city": "Could not resolve the selected location."}
#             )
#         return city

#     def _apply_location_fields(self, validated_data, instance=None):
#         """
#         Apply only location fields supplied by the request.

#         This is important for PATCH: omitted location fields must retain their
#         current values instead of being overwritten with empty strings.
#         """
#         location_names = ("state", "district", "taluka", "city")
#         supplied = {
#             name: validated_data.pop(name)
#             for name in location_names
#             if name in validated_data
#         }

#         if not supplied:
#             return

#         model_fields = self._model_field_names()

#         # Preserve omitted values on update; use empty values on create.
#         current_values = {}
#         for name in location_names:
#             if name in supplied:
#                 current_values[name] = supplied[name] or ""
#             elif instance is not None:
#                 current_values[name] = getattr(instance, name, "") or ""
#             else:
#                 current_values[name] = ""

#         for name, value in supplied.items():
#             if name in model_fields:
#                 if instance is None:
#                     validated_data[name] = value or ""
#                 else:
#                     setattr(instance, name, value or "")

#         # Customer stores both the display strings and a City FK. Resolve the
#         # FK using the complete resulting chain, but do not clear it merely
#         # because a PATCH omitted one of the location fields.
#         if "head_office_city" in model_fields:
#             city_name = current_values["city"]
#             if "city" in supplied and not city_name:
#                 if instance is None:
#                     validated_data["head_office_city"] = None
#                 else:
#                     instance.head_office_city = None
#             elif all(current_values[name] for name in location_names):
#                 resolved = self._resolve_city(
#                     current_values["state"],
#                     current_values["district"],
#                     current_values["taluka"],
#                     city_name,
#                 )
#                 if instance is None:
#                     validated_data["head_office_city"] = resolved
#                 else:
#                     instance.head_office_city = resolved

#     # CREATE / UPDATE
#     @transaction.atomic
#     def create(self, validated_data):
#         validated_data.pop("password", None)
#         self._apply_location_fields(validated_data, instance=None)
#         return Customer.objects.create(**validated_data)

#     @transaction.atomic
#     def update(self, instance, validated_data):
#         validated_data.pop("password", None)

#         # Apply location values directly to the instance (create-safe path)
#         self._apply_location_fields(validated_data, instance=instance)

#         for attr, value in validated_data.items():
#             setattr(instance, attr, value)

#         instance.save()
#         return instance


# class CountrySerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Country
#         fields = ["id", "name", "code", "is_active"]
#         read_only_fields = ["id"]

# class ZoneSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Zone
#         fields = "__all__"

#     def validate_customer(self, customer):
#         if customer.hierarchy_type != "ZONAL":
#             raise serializers.ValidationError("Zone is only available for Zonal customers.")
#         return customer

#     def validate(self, attrs):
#         config = attrs.get("hierarchy_config", getattr(self.instance, "hierarchy_config", {})) or {}
#         customer = attrs.get("customer") or getattr(self.instance, "customer", None)
#         zone_type = attrs.get("zone_type", getattr(self.instance, "zone_type", None))
#         if zone_type and zone_type not in {choice[0] for choice in Zone.ZONE_TYPE_CHOICES}:
#             raise serializers.ValidationError({"zone_type": "Select a valid Zone classification."})
#         fixed_type = (customer.zonal_hierarchy_config or {}).get("zone_type") if customer else None
#         if fixed_type and zone_type and zone_type != fixed_type:
#             raise serializers.ValidationError({
#                 "zone_type": f"This customer is configured for {fixed_type}. Every Zone must use the same classification."
#             })
#         if fixed_type and not zone_type:
#             attrs["zone_type"] = fixed_type
#         if config:
#             levels = config.get("levels")
#             allowed = ["zone", "circle", "region", "division", "branch"]
#             if not isinstance(levels, list) or not levels or levels[0] != "zone" or levels[-1] != "branch":
#                 raise serializers.ValidationError({"hierarchy_config": "Hierarchy must start with Zone and end with Branch."})
#             if len(levels) != len(set(levels)) or any(level not in allowed for level in levels):
#                 raise serializers.ValidationError({"hierarchy_config": "Use each supported hierarchy level once."})
#             if levels != [level for level in allowed if level in levels]:
#                 raise serializers.ValidationError({"hierarchy_config": "Keep levels in Zone → Circle → Region → Division → Branch order."})
#             customer_levels = (customer.zonal_hierarchy_config or {}).get("levels") if customer else None
#             if customer_levels:
#                 branch_index = customer_levels.index("branch") if "branch" in customer_levels else -1
#                 customer_admin_levels = customer_levels[: branch_index + 1] if branch_index >= 0 else customer_levels
#                 if levels != customer_admin_levels:
#                     # Keep older clients compatible while ensuring Zones cannot
#                     # define a separate administrative path.
#                     config = {**config, "levels": customer_admin_levels}
#                     attrs["hierarchy_config"] = config
#             labels = config.get("labels", {})
#             if not isinstance(labels, dict) or any(k not in allowed or not isinstance(v, str) or not v.strip() or len(v.strip()) > 60 for k, v in labels.items()):
#                 raise serializers.ValidationError({"hierarchy_config": "Each custom level label must be a non-empty string of at most 60 characters."})
#             coverage = config.get("coverage_type", "NONE")
#             if coverage not in {"STATE", "CITY", "MULTI_STATE", "MULTI_CITY", "CUSTOM", "NONE"}:
#                 raise serializers.ValidationError({"hierarchy_config": "Invalid geographical coverage type."})
#         return attrs

# class CircleSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Circle
#         fields = "__all__"

#     def validate_zone(self, zone):
#         if zone.customer.hierarchy_type != "ZONAL":
#             raise serializers.ValidationError("Circle is only available for Zonal customers.")
#         levels = (zone.customer.zonal_hierarchy_config or {}).get("levels", [])
#         if "circle" not in levels:
#             raise serializers.ValidationError("Circle is not enabled in this customer's hierarchy.")
#         return zone


# class RegionSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Region
#         fields = "__all__"

#     def validate(self, attrs):
#         circle = attrs.get("circle", getattr(self.instance, "circle", None))
#         zone = attrs.get("zone", getattr(self.instance, "zone", None))
#         if bool(circle) == bool(zone):
#             raise serializers.ValidationError("A Region must belong to exactly one parent: Circle or Zone.")
#         customer = circle.zone.customer if circle else zone.customer
#         parent_zone = zone if zone else (circle.zone if circle else None)
#         levels = (customer.zonal_hierarchy_config or {}).get("levels", [])
#         if zone and "region" not in levels:
#             raise serializers.ValidationError({"zone": "Region is not enabled in this customer's hierarchy."})
#         if zone and "circle" in levels:
#             raise serializers.ValidationError({"circle": "This customer's configuration requires Region to be under Circle."})
#         if circle and "division" not in levels and "region" not in levels:
#             raise serializers.ValidationError({"circle": "Circle → Region is not enabled for this customer."})
#         return attrs

# class DivisionSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Division
#         fields = "__all__"

#     def validate_region(self, region):
#         if not region:
#             raise serializers.ValidationError("Region is required for a Division.")
#         customer = region.zone.customer if region.zone_id else region.circle.zone.customer
#         zone = region.zone if region.zone_id else region.circle.zone
#         levels = (customer.zonal_hierarchy_config or {}).get("levels", [])
#         if customer.hierarchy_type != "ZONAL" or "division" not in levels:
#             raise serializers.ValidationError("Division is not enabled in this customer's hierarchy configuration.")
#         if "circle" in levels and not region.circle_id:
#             raise serializers.ValidationError("This customer's Division must belong to a Region under a Circle.")
#         return region

# class StateSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = State
#         fields = "__all__"

# class DistrictSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = District
#         fields = "__all__"

# class TalukaSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Taluka
#         fields = "__all__"

# class CitySerializer(serializers.ModelSerializer):
#     class Meta:
#         model = City
#         fields = "__all__"

# class BranchSerializer(serializers.ModelSerializer):
#     city_name = serializers.SerializerMethodField()
#     taluka_name = serializers.SerializerMethodField()
#     district_name = serializers.SerializerMethodField()
#     state_name = serializers.SerializerMethodField()
#     division_name = serializers.CharField(source="division.name", read_only=True, default=None)
#     circle_name = serializers.SerializerMethodField()
#     region_name = serializers.SerializerMethodField()
#     zone_name = serializers.SerializerMethodField()
#     customer_name = serializers.CharField(source="customer.company", read_only=True, default=None)
#     ifsc_code = serializers.CharField(max_length=11, required=False, allow_blank=True, trim_whitespace=True)

#     class Meta:
#         model = Branch
#         fields = "__all__"
#         read_only_fields = [
#             "city_name", "taluka_name", "district_name", "state_name",
#             "division_name", "circle_name", "region_name", "zone_name", "customer_name",
#         ]

#     def get_city_name(self, obj):
#         if obj.geographic_city_id:
#             return obj.geographic_city.name
#         return obj.city.name if obj.city_id else None

#     def get_taluka_name(self, obj):
#         return obj.taluka.name if obj.taluka_id else (obj.city.taluka.name if obj.city_id else None)

#     def get_district_name(self, obj):
#         taluka = obj.taluka if obj.taluka_id else (obj.city.taluka if obj.city_id else None)
#         return taluka.district.name if taluka else None

#     def get_state_name(self, obj):
#         if obj.geographic_state_id:
#             return obj.geographic_state.name
#         taluka = obj.taluka if obj.taluka_id else (obj.city.taluka if obj.city_id else None)
#         return taluka.district.state.name if taluka else None

#     def get_circle_name(self, obj):
#         levels = (obj.customer.zonal_hierarchy_config or {}).get("levels", []) if obj.customer_id else []
#         if obj.customer_id and obj.customer.hierarchy_type == "ZONAL" and "circle" not in levels:
#             return None
#         if obj.circle_id:
#             return obj.circle.name
#         if obj.region_id and obj.region.circle_id:
#             return obj.region.circle.name
#         if obj.division_id and obj.division.region.circle_id:
#             return obj.division.region.circle.name
#         return None

#     def get_region_name(self, obj):
#         levels = (obj.customer.zonal_hierarchy_config or {}).get("levels", []) if obj.customer_id else []
#         if obj.customer_id and obj.customer.hierarchy_type == "ZONAL" and "region" not in levels:
#             return None
#         if obj.region_id:
#             return obj.region.name
#         if obj.division_id:
#             return obj.division.region.name
#         return None

#     def get_zone_name(self, obj):
#         if obj.zone_id:
#             return obj.zone.name
#         if obj.circle_id:
#             return obj.circle.zone.name
#         if obj.region_id:
#             return obj.region.zone.name if obj.region.zone_id else (obj.region.circle.zone.name if obj.region.circle_id else None)
#         if obj.division_id:
#             region = obj.division.region
#             return region.zone.name if region.zone_id else (region.circle.zone.name if region.circle_id else None)
#         return None

#     def validate(self, attrs):
#         customer = attrs.get("customer") or getattr(self.instance, "customer", None)
#         parents = {
#             "city": attrs.get("city", getattr(self.instance, "city", None)),
#             "taluka": attrs.get("taluka", getattr(self.instance, "taluka", None)),
#             "division": attrs.get("division", getattr(self.instance, "division", None)),
#             "circle": attrs.get("circle", getattr(self.instance, "circle", None)),
#             "region": attrs.get("region", getattr(self.instance, "region", None)),
#             "zone": attrs.get("zone", getattr(self.instance, "zone", None)),
#         }
#         if not customer:
#             raise serializers.ValidationError({"customer": "Customer is required."})

#         org_unit = attrs.get("org_unit", getattr(self.instance, "org_unit", None))
#         if org_unit:
#             if customer.hierarchy_type != "ZONAL":
#                 raise serializers.ValidationError({"org_unit": "Organisational hierarchy links are disabled for Geographical customers. Their State → District → Taluka → City → Branch structure remains unchanged."})
#             if org_unit.customer_id != customer.pk:
#                 raise serializers.ValidationError({"org_unit": "The organisational unit must belong to this customer."})
#             if org_unit.unit_type.code != "BO":
#                 raise serializers.ValidationError({"org_unit": "A Branch record can only link to an organisational unit of type BO (Branch)."})
#             duplicate = Branch.objects.filter(org_unit=org_unit)
#             if self.instance:
#                 duplicate = duplicate.exclude(pk=self.instance.pk)
#             if duplicate.exists():
#                 raise serializers.ValidationError({"org_unit": "This organisational Branch unit is already linked to another Branch record."})

#         geographic_state = attrs.get("geographic_state", getattr(self.instance, "geographic_state", None))
#         geographic_city = attrs.get("geographic_city", getattr(self.instance, "geographic_city", None))
#         if geographic_city:
#             city_state = geographic_city.taluka.district.state
#             if geographic_state and geographic_state.pk != city_state.pk:
#                 raise serializers.ValidationError({"geographic_city": "The selected City does not belong to the selected State."})
#             geographic_state = city_state
#         if geographic_state and geographic_state.customer_id != customer.pk:
#             raise serializers.ValidationError({"geographic_state": "The selected State does not belong to this customer."})
#         if geographic_city and geographic_city.taluka.district.state.customer_id != customer.pk:
#             raise serializers.ValidationError({"geographic_city": "The selected City does not belong to this customer."})

#         if sum(bool(value) for value in parents.values()) != 1:
#             raise serializers.ValidationError("A branch must belong to exactly one hierarchy parent.")
#         if customer.hierarchy_type == "GEOGRAPHICAL":
#             if not (parents["city"] or parents["taluka"]) or any(parents[k] for k in ("division", "circle", "region", "zone")):
#                 raise serializers.ValidationError("Geographical branches must be under City or Taluka.")
#         elif customer.hierarchy_type == "ZONAL":
#             selected_zone = parents.get("zone")
#             selected_parent = next((parent for key, parent in parents.items() if key != "zone" and parent), None)
#             if not selected_zone and selected_parent:
#                 if hasattr(selected_parent, "zone_id"):
#                     selected_zone = selected_parent.zone if selected_parent.zone_id else None
#                 if not selected_zone and hasattr(selected_parent, "circle_id") and selected_parent.circle_id:
#                     selected_zone = selected_parent.circle.zone
#                 if not selected_zone and hasattr(selected_parent, "region"):
#                     region = selected_parent.region
#                     selected_zone = region.zone if region.zone_id else region.circle.zone
#             # Customer configuration is the single source of truth for every Zone.
#             zone_config = customer.zonal_hierarchy_config or {}
#             expected = zonal_branch_parent_level(zone_config)
#             if expected not in parents or not parents[expected]:
#                 raise serializers.ValidationError({str(expected or "parent"): "Select the direct Branch parent required by this customer's hierarchy."})
#             forbidden = [key for key in ("city", "taluka", "division", "circle", "region", "zone") if key != expected]
#             if any(parents[k] for k in forbidden):
#                 raise serializers.ValidationError("This customer configuration does not allow the selected parent.")

#             parent = parents[expected]
#             if expected == "zone":
#                 if parent.geography_mode == "STATE" and (not geographic_state or geographic_city):
#                     raise serializers.ValidationError({"geographic_state": "This Zone requires a State and does not accept a City."})
#                 if parent.geography_mode == "CITY" and not geographic_city:
#                     raise serializers.ValidationError({"geographic_city": "This Zone requires a City."})
#                 parent_customer_id = parent.customer_id
#             elif expected == "circle":
#                 parent_customer_id = parent.zone.customer_id
#             elif expected == "region":
#                 parent_customer_id = parent.zone.customer_id if parent.zone_id else parent.circle.zone.customer_id
#                 if "circle" in (zone_config or {}).get("levels", []) and not parent.circle_id:
#                     raise serializers.ValidationError({"region": "This customer's Region must belong to a Circle."})
#             else:
#                 region = parent.region
#                 parent_customer_id = region.zone.customer_id if region.zone_id else region.circle.zone.customer_id
#                 if "circle" in (zone_config or {}).get("levels", []) and not region.circle_id:
#                     raise serializers.ValidationError({"division": "This customer's Division must belong to a Region under a Circle."})
#             if parent_customer_id != customer.pk:
#                 raise serializers.ValidationError({expected: f"The selected {expected.title()} does not belong to this customer."})
#         else:
#             raise serializers.ValidationError({"customer": "Customer hierarchy is not configured."})
#         return attrs


# def _physical_levels(branch):
#     """Physical levels (building/floor/room) the branch's customer has in its hierarchy.

#     Zonal customers: taken from zonal_hierarchy_config.levels.
#     Geographical customers: floor and room only (no buildings).
#     """
#     customer = branch.customer
#     if str(getattr(customer, "hierarchy_type", "")).upper() == "ZONAL":
#         levels = (customer.zonal_hierarchy_config or {}).get("levels") or ["zone", "circle", "branch", "floor"]
#         return {x for x in levels if x in ("building", "floor", "room")}
#     return {"floor", "room"}


# def _require_level(branch, level):
#     if level not in _physical_levels(branch):
#         raise serializers.ValidationError(
#             {"non_field_errors": [f"{level.title()} is not part of this customer's hierarchy."]}
#         )


# class BuildingSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Building
#         fields = "__all__"
#         extra_kwargs = {"total_floors": {"min_value": 1, "max_value": 100, "required": False}}

#     def validate(self, attrs):
#         branch = attrs.get("branch") or getattr(self.instance, "branch", None)
#         if branch:
#             _require_level(branch, "building")
#         total = attrs.get("total_floors")
#         if self.instance and total is not None:
#             highest = self.instance.floors.exclude(floor_number__isnull=True).order_by("-floor_number").values_list("floor_number", flat=True).first()
#             if highest is not None and total < highest:
#                 raise serializers.ValidationError({"total_floors": f"This building already has Floor {highest}; total floors must be at least {highest}."})
#         return attrs


# class RoomSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Room
#         fields = "__all__"

#     def validate(self, attrs):
#         floor = attrs.get("floor") or getattr(self.instance, "floor", None)
#         if not floor:
#             raise serializers.ValidationError({"floor": "Select a floor for this room."})
#         _require_level(floor.branch, "room")
#         return attrs


# class FloorSerializer(serializers.ModelSerializer):
#     branch_name = serializers.CharField(source="branch.name", read_only=True)
#     customer_id = serializers.IntegerField(source="branch.customer_id", read_only=True)

#     class Meta:
#         model = Floor
#         fields = ["id", "name", "code", "branch", "building", "branch_name", "customer_id", "is_active", "created_at"]

#     def validate(self, attrs):
#         branch = attrs.get("branch") or getattr(self.instance, "branch", None)
#         building = attrs.get("building", getattr(self.instance, "building", None))
#         if not branch:
#             raise serializers.ValidationError({"branch": "Select a branch."})
#         levels = _physical_levels(branch)
#         if "floor" not in levels:
#             raise serializers.ValidationError({"non_field_errors": ["Floor is not part of this customer's hierarchy."]})
#         if building and "building" not in levels:
#             raise serializers.ValidationError({"building": "Building is not part of this customer's hierarchy."})
#         if "building" in levels and not building:
#             raise serializers.ValidationError({"building": "Select a building for this floor."})
#         if building and building.branch_id != branch.pk:
#             raise serializers.ValidationError({"building": "Building must belong to the selected branch."})
#         number = attrs.get("floor_number", getattr(self.instance, "floor_number", None))
#         if building and number is not None:
#             if not 1 <= number <= building.total_floors:
#                 raise serializers.ValidationError({"floor_number": f"Floor number must be between 1 and {building.total_floors} for {building.name}."})
#             clash = Floor.objects.filter(building=building, floor_number=number)
#             if self.instance:
#                 clash = clash.exclude(pk=self.instance.pk)
#             if clash.exists():
#                 raise serializers.ValidationError({"floor_number": f"{building.name} already has a floor with number {number}."})
#         return attrs


# class SiteSerializer(serializers.ModelSerializer):
#     branch_name = serializers.CharField(source="branch.name", read_only=True)
#     floor_name = serializers.CharField(source="floor.name", read_only=True, default=None)
#     building_name = serializers.CharField(source="building.name", read_only=True, default=None)
#     room_name = serializers.CharField(source="room.name", read_only=True, default=None)
#     tpt_site_id = serializers.CharField(read_only=True, allow_null=True)

#     customer_id = serializers.IntegerField(source="branch.customer_id", read_only=True, allow_null=True)
#     customer_name = serializers.CharField(source="branch.customer.company", read_only=True, allow_null=True)
#     organization_id = serializers.UUIDField(source="branch.customer.organization_id", read_only=True, allow_null=True)

#     admins = serializers.SerializerMethodField()
#     engineers = serializers.SerializerMethodField()

#     class Meta:
#         model = Site
#         fields = [
#             "id", "name", "code", "address", "latitude", "longitude", "tpt_site_id",
#             "branch", "branch_name", "building", "building_name", "floor", "floor_name", "room", "room_name",
#             "customer_id", "customer_name", "organization_id",
#             "admins", "engineers", "is_active", "created_at",
#         ]
#         read_only_fields = [
#             "id", "branch_name", "floor_name", "building_name", "room_name", "customer_id", "customer_name",
#             "organization_id", "admins", "engineers", "created_at",
#         ]

#     def get_admins(self, obj):
#         return list(
#             obj.users.filter(role=Role.BR_ADMIN, is_active=True)
#             .values("id", "name", "email", "phone", "role", "branch_id", "site_id")
#         )

#     def get_engineers(self, obj):
#         return list(
#             obj.users.filter(role=Role.ENGINEER, is_active=True)
#             .values("id", "name", "email", "phone", "role", "branch_id", "site_id")
#         )

#     def validate(self, attrs):
#         branch = attrs.get("branch") or getattr(self.instance, "branch", None)
#         floor = attrs.get("floor", getattr(self.instance, "floor", None))
#         building = attrs.get("building", getattr(self.instance, "building", None))
#         room = attrs.get("room", getattr(self.instance, "room", None))

#         if not branch:
#             raise serializers.ValidationError({"branch": "A site must belong to a branch."})
#         if not branch.customer_id:
#             raise serializers.ValidationError({"branch": "The selected branch is not assigned to a customer."})
#         if floor and floor.branch_id != branch.id:
#             raise serializers.ValidationError({"floor": "Selected floor does not belong to the selected branch."})
#         if building and building.branch_id != branch.id:
#             raise serializers.ValidationError({"building": "Selected building does not belong to the selected branch."})
#         if floor and building and floor.building_id != building.id:
#             raise serializers.ValidationError({"floor": "Selected floor does not belong to the selected building."})
#         if room and (not floor or room.floor_id != floor.id):
#             raise serializers.ValidationError({"room": "Selected room must belong to the selected floor."})
#         if branch.customer.hierarchy_type == "ZONAL":
#             levels = (branch.customer.zonal_hierarchy_config or {}).get("levels", [])
#             if building and "building" not in levels:
#                 raise serializers.ValidationError({"building": "Building is not enabled in this customer's hierarchy."})
#             if floor and "building" in levels and not building:
#                 raise serializers.ValidationError({"building": "Select the Building for this Floor."})
#             if floor and "floor" not in levels:
#                 raise serializers.ValidationError({"floor": "Floor is not enabled in this customer's hierarchy."})
#             if room and "room" not in levels:
#                 raise serializers.ValidationError({"room": "Room is not enabled in this customer's hierarchy."})

#         request = self.context.get("request")
#         user = getattr(request, "user", None)

#         if user and user.is_authenticated:
#             if user.role == Role.CUSTOMER:
#                 if branch.customer_id != user.customer_id:
#                     raise serializers.ValidationError({
#                         "branch": "You can only use sites belonging to your customer."
#                     })
#             elif user.role == Role.BR_ADMIN:
#                 if branch.id != user.branch_id:
#                     raise serializers.ValidationError({
#                         "branch": "You can only use sites belonging to your branch."
#                     })
#             elif user.role == Role.ENGINEER:
#                 if self.instance is None or self.instance.id != user.site_id:
#                     raise serializers.ValidationError({"branch": "You can only use your assigned site."})
#             elif user.role == Role.ORG_SUPER_ADMIN:
#                 if branch.customer.organization_id != user.organization_id:
#                     raise serializers.ValidationError({"branch": "This site is outside your organization."})

#         return attrs


# class ACDeviceSerializer(serializers.ModelSerializer):
#     branch_id = serializers.UUIDField(source="branch.id", read_only=True, allow_null=True)
#     branch_name = serializers.CharField(source="branch.name", read_only=True, allow_null=True)
#     site_id = serializers.UUIDField(source="site.id", read_only=True, allow_null=True)
#     site_name = serializers.CharField(source="site.name", read_only=True, allow_null=True)
#     building_name = serializers.CharField(source="site.building.name", read_only=True, allow_null=True)
#     floor_name = serializers.CharField(source="site.floor.name", read_only=True, allow_null=True)
#     room_name = serializers.CharField(source="site.room.name", read_only=True, allow_null=True)
#     customer_id = serializers.IntegerField(source="branch.customer_id", read_only=True, allow_null=True)
#     customer_name = serializers.CharField(source="branch.customer.company", read_only=True, allow_null=True)
#     assignment_status = serializers.SerializerMethodField()

#     class Meta:
#         model = ACDevice
#         fields = [
#             "id", "ac_id", "device_name", "branch", "branch_id", "branch_name",
#             "site_id", "site_name", "building_name", "floor_name", "room_name",
#             "customer_id", "customer_name", "assignment_status",
#             "status", "capacity_ton", "installation_date", "last_maintenance_date", "assigned_by", "assigned_admin",
#             "tpt_device_id", "tpt_sync_status", "tpt_sync_error", "created_at", "updated_at",
#             "is_simulated",
#         ]
#         read_only_fields = [
#             "id", "branch_id", "branch_name", "site_id", "site_name", "building_name", "floor_name", "room_name",
#             "customer_id", "customer_name", "assignment_status", "assigned_by", "assigned_admin", "tpt_device_id",
#             "tpt_sync_status", "tpt_sync_error", "created_at", "updated_at",
#             "is_simulated",
#         ]

#     def get_assignment_status(self, obj):
#         return "ASSIGNED" if obj.branch_id else "UNASSIGNED"

#     def validate(self, attrs):
#         branch = attrs.get("branch", getattr(self.instance, "branch", None))
#         request = self.context.get("request")
#         user = getattr(request, "user", None)
#         if branch and user and getattr(user, "is_authenticated", False):
#             if getattr(user, "role", None) == Role.CUSTOMER:
#                 if branch.customer_id != user.customer_id:
#                     raise serializers.ValidationError({
#                         "branch": "You can only assign a device to a branch belonging to your customer."
#                     })
#             elif getattr(user, "role", None) == Role.ORG_SUPER_ADMIN:
#                 if branch.customer.organization_id != user.organization_id:
#                     raise serializers.ValidationError({"branch": "This branch is outside your organization."})
#         return attrs


# class CustomerSiteMappingSerializer(serializers.ModelSerializer):
#     customer_name = serializers.CharField(source="customer.company", read_only=True)
#     site_name = serializers.CharField(source="site.name", read_only=True)

#     class Meta:
#         model = CustomerSiteMapping
#         fields = ["id", "customer", "customer_name", "site", "site_name", "is_active", "created_at", "updated_at"]
#         read_only_fields = ["id", "customer_name", "site_name", "created_at", "updated_at"]

#     def validate(self, attrs):
#         customer = attrs["customer"]
#         site = attrs["site"]

#         # Site must belong to the same customer
#         if site.branch_id and site.branch.customer_id and site.branch.customer_id != customer.id:
#             raise serializers.ValidationError({"site": "This site belongs to another customer."})

#         if not site.branch_id:
#             raise serializers.ValidationError({"site": "Site is not assigned to a branch."})

#         return attrs


# # ============================================================
# # SITE → DEVICE
# # ============================================================

# class SiteDeviceMappingSerializer(serializers.ModelSerializer):
#     site_name = serializers.CharField(source="site.name", read_only=True)
#     device_name = serializers.CharField(source="device.device_name", read_only=True)
#     ac_id = serializers.CharField(source="device.ac_id", read_only=True)

#     class Meta:
#         model = SiteDeviceMapping
#         fields = [
#             "id", "site", "site_name", "device", "device_name", "ac_id",
#             "is_active", "created_at", "updated_at",
#         ]
#         read_only_fields = ["id", "site_name", "device_name", "ac_id", "created_at", "updated_at"]

#     def validate(self, attrs):
#         site = attrs["site"]
#         device = attrs["device"]

#         if not site.branch_id:
#             raise serializers.ValidationError({"site": "Site is not assigned to a branch."})
#         if not site.branch.customer_id:
#             raise serializers.ValidationError({"site": "Site is not assigned to a customer."})

#         return attrs


# # ============================================================
# # CUSTOMER → DEVICE
# # ============================================================

# class CustomerDeviceMappingSerializer(serializers.ModelSerializer):
#     customer_name = serializers.CharField(source="customer.company", read_only=True)
#     device_name = serializers.CharField(source="device.device_name", read_only=True)
#     ac_id = serializers.CharField(source="device.ac_id", read_only=True)

#     class Meta:
#         model = CustomerDeviceMapping
#         fields = [
#             "id", "customer", "customer_name", "device", "device_name", "ac_id",
#             "is_active", "created_at", "updated_at",
#         ]
#         read_only_fields = ["id", "customer_name", "device_name", "ac_id", "created_at", "updated_at"]

#     def validate(self, attrs):
#         customer = attrs["customer"]
#         device = attrs["device"]

#         if device.site_id:
#             site_customer_id = device.site.branch.customer_id
#             if site_customer_id != customer.id:
#                 raise serializers.ValidationError({
#                     "device": "This device belongs to a site of another customer."
#                 })

#         return attrs


# class UserSerializer(serializers.ModelSerializer):
#     scope_name = serializers.CharField(read_only=True)
#     scope_id = serializers.SerializerMethodField()
#     customer_hierarchy_type = serializers.SerializerMethodField()
#     zone_name = serializers.CharField(source="zone.name", read_only=True, default=None)
#     circle_name = serializers.CharField(source="circle.name", read_only=True, default=None)
#     state_name = serializers.CharField(source="state.name", read_only=True, default=None)
#     district_name = serializers.CharField(source="district.name", read_only=True, default=None)
    
#     head_office_state = serializers.SerializerMethodField()
#     head_office_district = serializers.SerializerMethodField()

#     class Meta:
#         model = User
#         fields = [
#             "id", "email", "name", "phone", "role",
#             "organization", "customer", "zone", "circle", "state", "district", "branch", "site",
#             "scope_name", "scope_id", "customer_hierarchy_type",
#             "zone_name", "circle_name", "state_name", "district_name",
#             "is_active", "date_joined", "last_login",
#             "head_office_state",
#             "head_office_district",
#         ]
#         read_only_fields = ["id", "date_joined", "last_login"]

#     def get_scope_id(self, obj):
#         _, scope_id = obj.get_scope()
#         return str(scope_id) if scope_id else None

#     def get_customer_hierarchy_type(self, obj):
#         return obj.customer.hierarchy_type if obj.customer_id and obj.customer else None

#     def get_head_office_state(self, obj):
#         customer = obj.customer

#         if not customer:
#             return ""

#         city = customer.head_office_city
#         if city:
#             taluka = city.taluka
#             district = taluka.district if taluka else None
#             state = district.state if district else None

#             if state:
#                 return state.name

#         return customer.state or ""


#     def get_head_office_district(self, obj):
#         customer = obj.customer

#         if not customer:
#             return ""

#         city = customer.head_office_city
#         if city:
#             taluka = city.taluka
#             district = taluka.district if taluka else None

#             if district:
#                 return district.name

#         return customer.district or ""

# class LoginSerializer(serializers.Serializer):
#     email = serializers.EmailField()
#     password = serializers.CharField(write_only=True, min_length=6)
#     role = serializers.ChoiceField(choices=Role.choices)

#     def validate(self, data):
#         user = authenticate(
#             request=self.context.get("request"),
#             username=data["email"],
#             password=data["password"],
#         )
#         if not user:
#             raise serializers.ValidationError("Invalid email or password.")
#         if not user.is_active:
#             raise serializers.ValidationError("This account is disabled.")
#         if user.role != data["role"]:
#             raise serializers.ValidationError(
#                 f"This account belongs to '{user.get_role_display()}'. Please select the correct role."
#             )
#         data["user"] = user
#         return data


# class AdminSerializer(serializers.ModelSerializer):
#     password = serializers.CharField(write_only=True, required=False, allow_blank=True)
#     scope_name = serializers.CharField(read_only=True)
#     scope_id = serializers.SerializerMethodField()
#     customer_hierarchy_type = serializers.SerializerMethodField()
#     zone_name = serializers.CharField(source="zone.name", read_only=True, default=None)
#     circle_name = serializers.CharField(source="circle.name", read_only=True, default=None)
#     state_name = serializers.CharField(source="state.name", read_only=True, default=None)
#     district_name = serializers.CharField(source="district.name", read_only=True, default=None)

#     class Meta:
#         model = User
#         fields = [
#             "id", "email", "name", "phone", "role",
#             "organization", "customer", "zone", "circle", "state", "district", "branch", "site",
#             "scope_name", "scope_id", "customer_hierarchy_type",
#             "zone_name", "circle_name", "state_name", "district_name",
#             "password", "is_active", "date_joined", "last_login",
#         ]
#         read_only_fields = ["id", "date_joined", "last_login", "scope_name", "scope_id"]
#         extra_kwargs = {
#             "organization": {"required": False},
#             "customer": {"required": False},
#             "zone": {"required": False},
#             "circle": {"required": False},
#             "region": {"required": False},
#             "division": {"required": False},
#             "state": {"required": False},
#             "district": {"required": False},
#             "taluka": {"required": False},
#             "city": {"required": False},
#             "branch": {"required": False},
#             "site": {"required": False},
#         }

#     def get_scope_id(self, obj):
#         _, scope_id = obj.get_scope()
#         return str(scope_id) if scope_id else None

#     def get_customer_hierarchy_type(self, obj):
#         return obj.customer.hierarchy_type if obj.customer_id and obj.customer else None

#     CREATABLE_ROLES = (Role.BR_ADMIN, Role.ENGINEER)

#     def validate_role(self, value):
#         if self.instance is not None and self.instance.role == value:
#             return value
#         if value not in self.CREATABLE_ROLES:
#             raise serializers.ValidationError(
#                 "Only Branch Admin and Engineer accounts can be created here. "
#                 "Customers are created from the Customers page."
#             )
#         return value

#     def validate_customer(self, value):
#         request = self.context.get("request")
#         acting = getattr(request, "user", None)
#         if value is None or acting is None:
#             return value
#         if acting.role == Role.ORG_SUPER_ADMIN and value.organization_id != acting.organization_id:
#             raise serializers.ValidationError("Customer does not belong to your organization.")
#         if acting.role == Role.CUSTOMER and value.pk != acting.customer_id:
#             raise serializers.ValidationError("You can only assign users to your own customer.")
#         return value

#     def validate(self, attrs):
#         attrs = super().validate(attrs)
#         customer = attrs.get("customer") or getattr(self.instance, "customer", None)
#         zone = attrs.get("zone") if "zone" in attrs else getattr(self.instance, "zone", None)
#         circle = attrs.get("circle") if "circle" in attrs else getattr(self.instance, "circle", None)
#         state = attrs.get("state") if "state" in attrs else getattr(self.instance, "state", None)
#         district = attrs.get("district") if "district" in attrs else getattr(self.instance, "district", None)

#         if not customer:
#             return attrs

#         if zone and zone.customer_id != customer.pk:
#             raise serializers.ValidationError({"zone": "Selected zone does not belong to the selected customer."})
#         if circle and (not zone or circle.zone_id != zone.pk):
#             raise serializers.ValidationError({"circle": "Selected circle must belong to the selected zone."})
#         if state and state.customer_id != customer.pk:
#             raise serializers.ValidationError({"state": "Selected state does not belong to the selected customer."})
#         if district and (not state or district.state_id != state.pk):
#             raise serializers.ValidationError({"district": "Selected district must belong to the selected state."})

#         site = attrs.get("site") if "site" in attrs else getattr(self.instance, "site", None)
#         branch = attrs.get("branch") if "branch" in attrs else getattr(self.instance, "branch", None)

#         if site:
#             if not site.branch_id:
#                 raise serializers.ValidationError({"site": "Selected site has no branch."})
#             if branch and site.branch_id != branch.pk:
#                 raise serializers.ValidationError({"site": "Selected site does not belong to the selected branch."})
#             if customer and site.branch.customer_id != customer.pk:
#                 raise serializers.ValidationError({"site": "Selected site does not belong to the selected customer."})
#             # A site is the most specific scope. Keep branch/customer in sync.
#             attrs["branch"] = site.branch
#             attrs["customer"] = site.branch.customer

#         if customer.hierarchy_type == HierarchyType.GEOGRAPHICAL and (zone or circle):
#             raise serializers.ValidationError({
#                 "zone": "This customer uses the Geographical hierarchy; assign State/District instead."
#             })
#         if customer.hierarchy_type == HierarchyType.ZONAL and (state or district):
#             raise serializers.ValidationError({
#                 "state": "This customer uses the Zonal hierarchy; assign Zone/Circle instead."
#             })

#         return attrs

#         geo_chain = ["state", "district", "taluka", "city"]
#         zon_chain = ["zone", "circle", "region", "division"]

#         def _chain_ok(chain, attrs_or_instance, expected_hierarchy):
#             filled = [
#                 (name, attrs_or_instance.get(name)
#                     if isinstance(attrs_or_instance, dict)
#                     else getattr(attrs_or_instance, name, None))
#                 for name in chain
#             ]
#             # Drop nulls, keep order
#             filled = [(n, v) for n, v in filled if v is not None]
#             # The chain must be contiguous from the top (no gaps)
#             if not filled:
#                 return
#             # Verify each step links to the previous
#             for i in range(1, len(filled)):
#                 prev_name, prev_obj = filled[i - 1]
#                 name, obj = filled[i]
#                 parent_attr = {
#                     "district": "state",
#                     "taluka": "district",
#                     "city": "taluka",
#                     "circle": "zone",
#                     "region": "circle",
#                     "division": "region",
#                 }[name]
#                 if getattr(obj, f"{parent_attr}_id") != prev_obj.pk:
#                     raise serializers.ValidationError(
#                         {name: f"Selected {name} does not belong to the selected {parent_attr}."}
#                     )
#             # Verify the top of the chain belongs to the customer
#             top_name, top_obj = filled[0]
#             if top_obj.customer_id != customer.pk:
#                 raise serializers.ValidationError({top_name: "Does not belong to the selected customer."})

#         # Get values for whichever fields the request actually sends
#         payload = {}
#         for name in geo_chain + zon_chain:
#             if name in attrs:
#                 payload[name] = attrs[name]
#             elif self.instance is not None:
#                 payload[name] = getattr(self.instance, name, None)

#         # Hierarchy must match the customer
#         if customer.hierarchy_type == HierarchyType.GEOGRAPHICAL:
#             if any(payload.get(n) for n in zon_chain):
#                 raise serializers.ValidationError({
#                     "zone": "This customer uses the Geographical hierarchy; assign State/District/Taluka/City instead."
#                 })
#             _chain_ok(geo_chain, payload, "GEOGRAPHICAL")
#         elif customer.hierarchy_type == HierarchyType.ZONAL:
#             if any(payload.get(n) for n in geo_chain):
#                 raise serializers.ValidationError({
#                     "state": "This customer uses the Zonal hierarchy; assign Zone/Circle/Region/Division instead."
#                 })
#             _chain_ok(zon_chain, payload, "ZONAL")

#     def create(self, validated_data):
#         password = validated_data.pop("password", "") or "Admin@123"
#         user = User(**validated_data)
#         user.set_password(password)
#         user._skip_scope_check = True  # ← bypass scope check on this save
#         user.save()
#         return user

#     def update(self, instance, validated_data):
#         password = validated_data.pop("password", None)
#         instance = super().update(instance, validated_data)
#         if password:
#             instance.set_password(password)

#         # Activate the user once the required scope is present.
#         scope_field = {
#             "ORG_SUPER_ADMIN": "organization",
#             "CUSTOMER": "customer",
#             "BR_ADMIN": "branch",
#             "ENGINEER": "site",
#             # "ZONAL_ADMIN": "zone",
#             # "CIRCLE_ADMIN": "circle",
#         }.get(instance.role)

#         if instance.role == "ORG_SUPER_ADMIN" or (scope_field and getattr(instance, f"{scope_field}_id")):
#             instance.is_active = True

#         instance.save()
#         return instance


# class DashboardPreferenceSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = DashboardPreference
#         fields = [
#             "id", "name", "customer", "main_filters", "card_filters",
#             "visible_widgets", "is_default", "created_at", "updated_at",
#         ]
#         read_only_fields = ["id", "customer", "created_at", "updated_at"]



import re

from rest_framework import serializers
from django.contrib.auth import authenticate
from django.db import transaction
from django.db.models import Q
from django.core.exceptions import ValidationError as DjangoValidationError
from .models import (
    ACData, Country, DashboardPreference, User, Organization, Customer,
    HierarchyType, Zone, Circle, Region, Division, State, District, Taluka,
    City, Branch, Building, Floor, Room, Site, ACDevice, CustomerSiteMapping, SiteDeviceMapping,
    CustomerDeviceMapping, Role, zonal_branch_parent_level,

    ACBrand, ACMasterModel, ACOperatingMode, ACTechnicalSpecification,
    ACPowerSpecification, ACModelLabelHistory, ACModelSource,
)

class OrganizationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = "__all__"

class CustomerSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=True,
        min_length=6,
    )
    login_email = serializers.SerializerMethodField()
    head_office_hierarchy = serializers.SerializerMethodField()
    filter_defaults = serializers.SerializerMethodField()

    # Name-strings the React form sends (used to populate flat fields
    # and/or resolve the head_office_city FK).
    state = serializers.CharField(required=False, allow_blank=True)
    district = serializers.CharField(required=False, allow_blank=True)
    taluka = serializers.CharField(required=False, allow_blank=True)
    city = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = Customer
        fields = "__all__"
        read_only_fields = [
            "organization",
            "tpt_customer_id",
            "created_at",
            "updated_at",
        ]
        validators = []

    def validate_zonal_hierarchy_config(self, value):
        from .models import validate_zonal_hierarchy_config
        try:
            validate_zonal_hierarchy_config(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(getattr(exc, "message_dict", str(exc)))
        return value

    def validate(self, attrs):
        attrs = super().validate(attrs)
        hierarchy_type = attrs.get("hierarchy_type", getattr(self.instance, "hierarchy_type", None))
        config = attrs.get(
            "zonal_hierarchy_config",
            getattr(self.instance, "zonal_hierarchy_config", None),
        )
        if hierarchy_type == "ZONAL":
            self.validate_zonal_hierarchy_config(config)
            if self.instance is not None and "zonal_hierarchy_config" in attrs:
                old_zone_type = (self.instance.zonal_hierarchy_config or {}).get("zone_type")
                new_zone_type = (config or {}).get("zone_type")
                if old_zone_type and new_zone_type != old_zone_type:
                    raise serializers.ValidationError({
                        "zonal_hierarchy_config": (
                            f"Zone classification is already fixed as {old_zone_type} and cannot be changed "
                            "while this customer has an established Zonal hierarchy."
                        )
                    })
                if not old_zone_type and new_zone_type:
                    existing_types = set(
                        self.instance.zones.exclude(zone_type__isnull=True)
                        .exclude(zone_type="")
                        .values_list("zone_type", flat=True)
                    )
                    if existing_types and existing_types != {new_zone_type}:
                        raise serializers.ValidationError({
                            "zonal_hierarchy_config": (
                                "The selected classification does not match all existing Zones. "
                                "Standardize existing Zones before saving this setting."
                            )
                        })
            # if self.instance and "zonal_hierarchy_config" in attrs:
            config_changed = (
                self.instance is not None
                and "zonal_hierarchy_config" in attrs
                and attrs["zonal_hierarchy_config"]
                    != (self.instance.zonal_hierarchy_config or {})
            )

            if config_changed:    
                levels = config.get("levels", [])
                expected_parent = zonal_branch_parent_level(config)
                existing_styles = []
                for field in ("division", "circle", "region", "zone"):
                    if self.instance.branches.filter(**{f"{field}__isnull": False}).exists():
                        existing_styles.append(field)
                if existing_styles and any(style != expected_parent for style in existing_styles):
                    raise serializers.ValidationError({
                        "zonal_hierarchy_config": (
                            "The selected administrative path does not match existing branch parents. "
                            "Re-parent existing branches before changing this setting."
                        )
                    })
                if "circle" in levels and expected_parent in ("region", "division"):
                    direct_zone_regions = Branch.objects.filter(customer=self.instance).filter(
                        Q(region__zone__isnull=False) | Q(division__region__zone__isnull=False)
                    ).exists()
                    if direct_zone_regions:
                        raise serializers.ValidationError({
                            "zonal_hierarchy_config": (
                                "This configuration includes Circle, but existing Region/Division records are directly under Zone. "
                                "Re-parent them under a Circle before enabling Circle."
                            )
                        })
                existing_locations = {
                    "building": Building.objects.filter(branch__customer=self.instance).exists(),
                    "floor": Floor.objects.filter(branch__customer=self.instance).exists(),
                    "room": Room.objects.filter(floor__branch__customer=self.instance).exists(),
                }
                removed_in_use = [level for level, exists in existing_locations.items() if exists and level not in levels]
                if removed_in_use:
                    raise serializers.ValidationError({
                        "zonal_hierarchy_config": (
                            "Cannot disable existing physical levels with saved records: "
                            + ", ".join(removed_in_use)
                            + ". Remove or migrate those records first."
                        )
                    })
                if (
                    "building" in levels
                    and not Building.objects.filter(branch__customer=self.instance).exists()
                    and Floor.objects.filter(branch__customer=self.instance, building__isnull=True).exists()
                ):
                    raise serializers.ValidationError({
                        "zonal_hierarchy_config": (
                            "Existing floors are linked directly to branches. Assign them to Buildings before enabling Building."
                        )
                    })
        return attrs

    # ------------------------------------------------------------------
    # READ-ONLY OUTPUT
    # ------------------------------------------------------------------
    def get_head_office_hierarchy(self, obj):
        if obj.hierarchy_type == "GEOGRAPHICAL":
            city = getattr(obj, "head_office_city", None)
            if not city:
                return ""
            taluka = city.taluka
            district = taluka.district if taluka else None
            state = district.state if district else None
            country = state.country if state else None
            parts = [
                country.name if country else None,
                state.name if state else None,
                district.name if district else None,
                taluka.name if taluka else None,
                city.name,
            ]
            return " → ".join(p for p in parts if p)

        if obj.hierarchy_type == "ZONAL":
            division = getattr(obj, "head_office_division", None)
            if not division:
                return ""
            region = division.region
            circle = region.circle if region else None
            zone = circle.zone if circle else None
            country = zone.country if zone else None
            parts = [
                country.name if country else None,
                zone.name if zone else None,
                circle.name if circle else None,
                region.name if region else None,
                division.name,
            ]
            return " → ".join(p for p in parts if p)

        return ""

    def get_login_email(self, obj):
        return (
            User.objects
            .filter(customer=obj, role=Role.CUSTOMER)
            .values_list("email", flat=True)
            .first()
        )

    def get_filter_defaults(self, obj):
        defaults = {
            "hierarchy": obj.hierarchy_type,
            "country": "India",
            "state": "",
            "district": "",
            "taluka": "",
            "branch": "",
            "floor": "",
        }

        if obj.hierarchy_type == "GEOGRAPHICAL":
            city = getattr(obj, "head_office_city", None)
            if city:
                taluka = city.taluka
                district = taluka.district if taluka else None
                state = district.state if district else None
                country = state.country if state else None
                defaults.update({
                    "country": country.name if country else "India",
                    "state": state.name if state else "",
                    "district": district.name if district else "",
                    "taluka": taluka.name if taluka else "",
                })

        elif obj.hierarchy_type == "ZONAL":
            division = getattr(obj, "head_office_division", None)
            if division:
                region = division.region
                circle = region.circle if region else None
                zone = circle.zone if circle else None
                country = zone.country if zone else None
                defaults.update({
                    "country": country.name if country else "India",
                    "zone": zone.name if zone else "",
                    "circle": circle.name if circle else "",
                    "region": region.name if region else "",
                    "division": division.name,
                })

        return defaults

    # ------------------------------------------------------------------
    # LOGIN USER (kept for any endpoint that calls it)
    # ------------------------------------------------------------------
    def _ensure_login(self, customer):
        email = (
            customer.contact_person_email
            or customer.company_email
            or self.initial_data.get("contact_person_email")
            or self.initial_data.get("company_email")
        )
        password = self.initial_data.get("password") or None
        if not email:
            return None

        user = User.objects.filter(email__iexact=email).first()
        if user is None:
            user = User(
                email=email,
                customer=customer,
                role=Role.CUSTOMER,
                is_active=True,
            )
            if hasattr(user, "username"):
                user.username = email
            if password:
                user.set_password(password)
            else:
                user.set_unusable_password()
            user.save()
        else:
            user.customer = customer
            user.role = Role.CUSTOMER
            if password:
                user.set_password(password)
            user.save()
        return user

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------
    def _model_field_names(self):
        return {f.name for f in Customer._meta.get_fields()}

    def _resolve_city(self, state_name, district_name, taluka_name, city_name):
        if not all([state_name, district_name, taluka_name, city_name]):
            return None
        city = City.objects.filter(
            name__iexact=city_name,
            taluka__name__iexact=taluka_name,
            taluka__district__name__iexact=district_name,
            taluka__district__state__name__iexact=state_name,
        ).first()
        if city is None:
            raise serializers.ValidationError(
                {"city": "Could not resolve the selected location."}
            )
        return city

    def _apply_location_fields(self, validated_data, instance=None):
        """
        Apply only location fields supplied by the request.

        This is important for PATCH: omitted location fields must retain their
        current values instead of being overwritten with empty strings.
        """
        location_names = ("state", "district", "taluka", "city")
        supplied = {
            name: validated_data.pop(name)
            for name in location_names
            if name in validated_data
        }

        if not supplied:
            return

        model_fields = self._model_field_names()

        # Preserve omitted values on update; use empty values on create.
        current_values = {}
        for name in location_names:
            if name in supplied:
                current_values[name] = supplied[name] or ""
            elif instance is not None:
                current_values[name] = getattr(instance, name, "") or ""
            else:
                current_values[name] = ""

        for name, value in supplied.items():
            if name in model_fields:
                if instance is None:
                    validated_data[name] = value or ""
                else:
                    setattr(instance, name, value or "")

        # Customer stores both the display strings and a City FK. Resolve the
        # FK using the complete resulting chain, but do not clear it merely
        # because a PATCH omitted one of the location fields.
        if "head_office_city" in model_fields:
            city_name = current_values["city"]
            if "city" in supplied and not city_name:
                if instance is None:
                    validated_data["head_office_city"] = None
                else:
                    instance.head_office_city = None
            elif all(current_values[name] for name in location_names):
                resolved = self._resolve_city(
                    current_values["state"],
                    current_values["district"],
                    current_values["taluka"],
                    city_name,
                )
                if instance is None:
                    validated_data["head_office_city"] = resolved
                else:
                    instance.head_office_city = resolved

    # CREATE / UPDATE
    @transaction.atomic
    def create(self, validated_data):
        validated_data.pop("password", None)
        self._apply_location_fields(validated_data, instance=None)
        return Customer.objects.create(**validated_data)

    @transaction.atomic
    def update(self, instance, validated_data):
        validated_data.pop("password", None)

        # Apply location values directly to the instance (create-safe path)
        self._apply_location_fields(validated_data, instance=instance)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()
        return instance


class CountrySerializer(serializers.ModelSerializer):
    class Meta:
        model = Country
        fields = ["id", "name", "code", "is_active"]
        read_only_fields = ["id"]

class ZoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = Zone
        fields = "__all__"

    def validate_customer(self, customer):
        if customer.hierarchy_type != "ZONAL":
            raise serializers.ValidationError("Zone is only available for Zonal customers.")
        return customer

    def validate(self, attrs):
        config = attrs.get("hierarchy_config", getattr(self.instance, "hierarchy_config", {})) or {}
        customer = attrs.get("customer") or getattr(self.instance, "customer", None)
        zone_type = attrs.get("zone_type", getattr(self.instance, "zone_type", None))
        if zone_type and zone_type not in {choice[0] for choice in Zone.ZONE_TYPE_CHOICES}:
            raise serializers.ValidationError({"zone_type": "Select a valid Zone classification."})
        fixed_type = (customer.zonal_hierarchy_config or {}).get("zone_type") if customer else None
        if fixed_type and zone_type and zone_type != fixed_type:
            raise serializers.ValidationError({
                "zone_type": f"This customer is configured for {fixed_type}. Every Zone must use the same classification."
            })
        if fixed_type and not zone_type:
            attrs["zone_type"] = fixed_type
        if config:
            levels = config.get("levels")
            allowed = ["zone", "circle", "region", "division", "branch"]
            if not isinstance(levels, list) or not levels or levels[0] != "zone" or levels[-1] != "branch":
                raise serializers.ValidationError({"hierarchy_config": "Hierarchy must start with Zone and end with Branch."})
            if len(levels) != len(set(levels)) or any(level not in allowed for level in levels):
                raise serializers.ValidationError({"hierarchy_config": "Use each supported hierarchy level once."})
            if levels != [level for level in allowed if level in levels]:
                raise serializers.ValidationError({"hierarchy_config": "Keep levels in Zone → Circle → Region → Division → Branch order."})
            customer_levels = (customer.zonal_hierarchy_config or {}).get("levels") if customer else None
            if customer_levels:
                branch_index = customer_levels.index("branch") if "branch" in customer_levels else -1
                customer_admin_levels = customer_levels[: branch_index + 1] if branch_index >= 0 else customer_levels
                if levels != customer_admin_levels:
                    # Keep older clients compatible while ensuring Zones cannot
                    # define a separate administrative path.
                    config = {**config, "levels": customer_admin_levels}
                    attrs["hierarchy_config"] = config
            labels = config.get("labels", {})
            if not isinstance(labels, dict) or any(k not in allowed or not isinstance(v, str) or not v.strip() or len(v.strip()) > 60 for k, v in labels.items()):
                raise serializers.ValidationError({"hierarchy_config": "Each custom level label must be a non-empty string of at most 60 characters."})
            coverage = config.get("coverage_type", "NONE")
            if coverage not in {"STATE", "CITY", "MULTI_STATE", "MULTI_CITY", "CUSTOM", "NONE"}:
                raise serializers.ValidationError({"hierarchy_config": "Invalid geographical coverage type."})
        return attrs

class CircleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Circle
        fields = "__all__"

    def validate_zone(self, zone):
        if zone.customer.hierarchy_type != "ZONAL":
            raise serializers.ValidationError("Circle is only available for Zonal customers.")
        levels = (zone.customer.zonal_hierarchy_config or {}).get("levels", [])
        if "circle" not in levels:
            raise serializers.ValidationError("Circle is not enabled in this customer's hierarchy.")
        return zone


class RegionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Region
        fields = "__all__"

    def validate(self, attrs):
        circle = attrs.get("circle", getattr(self.instance, "circle", None))
        zone = attrs.get("zone", getattr(self.instance, "zone", None))
        if bool(circle) == bool(zone):
            raise serializers.ValidationError("A Region must belong to exactly one parent: Circle or Zone.")
        customer = circle.zone.customer if circle else zone.customer
        parent_zone = zone if zone else (circle.zone if circle else None)
        levels = (customer.zonal_hierarchy_config or {}).get("levels", [])
        if zone and "region" not in levels:
            raise serializers.ValidationError({"zone": "Region is not enabled in this customer's hierarchy."})
        if zone and "circle" in levels:
            raise serializers.ValidationError({"circle": "This customer's configuration requires Region to be under Circle."})
        if circle and "division" not in levels and "region" not in levels:
            raise serializers.ValidationError({"circle": "Circle → Region is not enabled for this customer."})
        return attrs

class DivisionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Division
        fields = "__all__"

    def validate_region(self, region):
        if not region:
            raise serializers.ValidationError("Region is required for a Division.")
        customer = region.zone.customer if region.zone_id else region.circle.zone.customer
        zone = region.zone if region.zone_id else region.circle.zone
        levels = (customer.zonal_hierarchy_config or {}).get("levels", [])
        if customer.hierarchy_type != "ZONAL" or "division" not in levels:
            raise serializers.ValidationError("Division is not enabled in this customer's hierarchy configuration.")
        if "circle" in levels and not region.circle_id:
            raise serializers.ValidationError("This customer's Division must belong to a Region under a Circle.")
        return region

class StateSerializer(serializers.ModelSerializer):
    class Meta:
        model = State
        fields = "__all__"

class DistrictSerializer(serializers.ModelSerializer):
    class Meta:
        model = District
        fields = "__all__"

class TalukaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Taluka
        fields = "__all__"

class CitySerializer(serializers.ModelSerializer):
    class Meta:
        model = City
        fields = "__all__"

class BranchSerializer(serializers.ModelSerializer):
    city_name = serializers.SerializerMethodField()
    taluka_name = serializers.SerializerMethodField()
    district_name = serializers.SerializerMethodField()
    state_name = serializers.SerializerMethodField()
    division_name = serializers.CharField(source="division.name", read_only=True, default=None)
    circle_name = serializers.SerializerMethodField()
    region_name = serializers.SerializerMethodField()
    zone_name = serializers.SerializerMethodField()
    customer_name = serializers.CharField(source="customer.company", read_only=True, default=None)
    ifsc_code = serializers.CharField(max_length=11, required=False, allow_blank=True, trim_whitespace=True)

    class Meta:
        model = Branch
        fields = "__all__"
        read_only_fields = [
            "city_name", "taluka_name", "district_name", "state_name",
            "division_name", "circle_name", "region_name", "zone_name", "customer_name",
        ]

    def get_city_name(self, obj):
        if obj.geographic_city_id:
            return obj.geographic_city.name
        return obj.city.name if obj.city_id else None

    def get_taluka_name(self, obj):
        return obj.taluka.name if obj.taluka_id else (obj.city.taluka.name if obj.city_id else None)

    def get_district_name(self, obj):
        taluka = obj.taluka if obj.taluka_id else (obj.city.taluka if obj.city_id else None)
        return taluka.district.name if taluka else None

    def get_state_name(self, obj):
        if obj.geographic_state_id:
            return obj.geographic_state.name
        taluka = obj.taluka if obj.taluka_id else (obj.city.taluka if obj.city_id else None)
        return taluka.district.state.name if taluka else None

    def get_circle_name(self, obj):
        levels = (obj.customer.zonal_hierarchy_config or {}).get("levels", []) if obj.customer_id else []
        if obj.customer_id and obj.customer.hierarchy_type == "ZONAL" and "circle" not in levels:
            return None
        if obj.circle_id:
            return obj.circle.name
        if obj.region_id and obj.region.circle_id:
            return obj.region.circle.name
        if obj.division_id and obj.division.region.circle_id:
            return obj.division.region.circle.name
        return None

    def get_region_name(self, obj):
        levels = (obj.customer.zonal_hierarchy_config or {}).get("levels", []) if obj.customer_id else []
        if obj.customer_id and obj.customer.hierarchy_type == "ZONAL" and "region" not in levels:
            return None
        if obj.region_id:
            return obj.region.name
        if obj.division_id:
            return obj.division.region.name
        return None

    def get_zone_name(self, obj):
        if obj.zone_id:
            return obj.zone.name
        if obj.circle_id:
            return obj.circle.zone.name
        if obj.region_id:
            return obj.region.zone.name if obj.region.zone_id else (obj.region.circle.zone.name if obj.region.circle_id else None)
        if obj.division_id:
            region = obj.division.region
            return region.zone.name if region.zone_id else (region.circle.zone.name if region.circle_id else None)
        return None

    def validate(self, attrs):
        customer = attrs.get("customer") or getattr(self.instance, "customer", None)
        parents = {
            "city": attrs.get("city", getattr(self.instance, "city", None)),
            "taluka": attrs.get("taluka", getattr(self.instance, "taluka", None)),
            "division": attrs.get("division", getattr(self.instance, "division", None)),
            "circle": attrs.get("circle", getattr(self.instance, "circle", None)),
            "region": attrs.get("region", getattr(self.instance, "region", None)),
            "zone": attrs.get("zone", getattr(self.instance, "zone", None)),
        }
        if not customer:
            raise serializers.ValidationError({"customer": "Customer is required."})

        org_unit = attrs.get("org_unit", getattr(self.instance, "org_unit", None))
        if org_unit:
            if customer.hierarchy_type != "ZONAL":
                raise serializers.ValidationError({"org_unit": "Organisational hierarchy links are disabled for Geographical customers. Their State → District → Taluka → City → Branch structure remains unchanged."})
            if org_unit.customer_id != customer.pk:
                raise serializers.ValidationError({"org_unit": "The organisational unit must belong to this customer."})
            if org_unit.unit_type.code != "BO":
                raise serializers.ValidationError({"org_unit": "A Branch record can only link to an organisational unit of type BO (Branch)."})
            duplicate = Branch.objects.filter(org_unit=org_unit)
            if self.instance:
                duplicate = duplicate.exclude(pk=self.instance.pk)
            if duplicate.exists():
                raise serializers.ValidationError({"org_unit": "This organisational Branch unit is already linked to another Branch record."})

        geographic_state = attrs.get("geographic_state", getattr(self.instance, "geographic_state", None))
        geographic_city = attrs.get("geographic_city", getattr(self.instance, "geographic_city", None))
        if geographic_city:
            city_state = geographic_city.taluka.district.state
            if geographic_state and geographic_state.pk != city_state.pk:
                raise serializers.ValidationError({"geographic_city": "The selected City does not belong to the selected State."})
            geographic_state = city_state
        if geographic_state and geographic_state.customer_id != customer.pk:
            raise serializers.ValidationError({"geographic_state": "The selected State does not belong to this customer."})
        if geographic_city and geographic_city.taluka.district.state.customer_id != customer.pk:
            raise serializers.ValidationError({"geographic_city": "The selected City does not belong to this customer."})

        if sum(bool(value) for value in parents.values()) != 1:
            raise serializers.ValidationError("A branch must belong to exactly one hierarchy parent.")
        if customer.hierarchy_type == "GEOGRAPHICAL":
            if not (parents["city"] or parents["taluka"]) or any(parents[k] for k in ("division", "circle", "region", "zone")):
                raise serializers.ValidationError("Geographical branches must be under City or Taluka.")
        elif customer.hierarchy_type == "ZONAL":
            selected_zone = parents.get("zone")
            selected_parent = next((parent for key, parent in parents.items() if key != "zone" and parent), None)
            if not selected_zone and selected_parent:
                if hasattr(selected_parent, "zone_id"):
                    selected_zone = selected_parent.zone if selected_parent.zone_id else None
                if not selected_zone and hasattr(selected_parent, "circle_id") and selected_parent.circle_id:
                    selected_zone = selected_parent.circle.zone
                if not selected_zone and hasattr(selected_parent, "region"):
                    region = selected_parent.region
                    selected_zone = region.zone if region.zone_id else region.circle.zone
            # Customer configuration is the single source of truth for every Zone.
            zone_config = customer.zonal_hierarchy_config or {}
            expected = zonal_branch_parent_level(zone_config)
            if expected not in parents or not parents[expected]:
                raise serializers.ValidationError({str(expected or "parent"): "Select the direct Branch parent required by this customer's hierarchy."})
            forbidden = [key for key in ("city", "taluka", "division", "circle", "region", "zone") if key != expected]
            if any(parents[k] for k in forbidden):
                raise serializers.ValidationError("This customer configuration does not allow the selected parent.")

            parent = parents[expected]
            if expected == "zone":
                if parent.geography_mode == "STATE" and (not geographic_state or geographic_city):
                    raise serializers.ValidationError({"geographic_state": "This Zone requires a State and does not accept a City."})
                if parent.geography_mode == "CITY" and not geographic_city:
                    raise serializers.ValidationError({"geographic_city": "This Zone requires a City."})
                parent_customer_id = parent.customer_id
            elif expected == "circle":
                parent_customer_id = parent.zone.customer_id
            elif expected == "region":
                parent_customer_id = parent.zone.customer_id if parent.zone_id else parent.circle.zone.customer_id
                if "circle" in (zone_config or {}).get("levels", []) and not parent.circle_id:
                    raise serializers.ValidationError({"region": "This customer's Region must belong to a Circle."})
            else:
                region = parent.region
                parent_customer_id = region.zone.customer_id if region.zone_id else region.circle.zone.customer_id
                if "circle" in (zone_config or {}).get("levels", []) and not region.circle_id:
                    raise serializers.ValidationError({"division": "This customer's Division must belong to a Region under a Circle."})
            if parent_customer_id != customer.pk:
                raise serializers.ValidationError({expected: f"The selected {expected.title()} does not belong to this customer."})
        else:
            raise serializers.ValidationError({"customer": "Customer hierarchy is not configured."})
        return attrs


def _physical_levels(branch):
    """Physical levels (building/floor/room) the branch's customer has in its hierarchy.

    Zonal customers: taken from zonal_hierarchy_config.levels.
    Geographical customers: floor and room only (no buildings).
    """
    customer = branch.customer
    if str(getattr(customer, "hierarchy_type", "")).upper() == "ZONAL":
        levels = (customer.zonal_hierarchy_config or {}).get("levels") or ["zone", "circle", "branch", "floor"]
        return {x for x in levels if x in ("building", "floor", "room")}
    return {"floor", "room"}


def _require_level(branch, level):
    if level not in _physical_levels(branch):
        raise serializers.ValidationError(
            {"non_field_errors": [f"{level.title()} is not part of this customer's hierarchy."]}
        )


class BuildingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Building
        fields = "__all__"
        extra_kwargs = {"total_floors": {"min_value": 1, "max_value": 100, "required": False}}

    def validate(self, attrs):
        branch = attrs.get("branch") or getattr(self.instance, "branch", None)
        if branch:
            _require_level(branch, "building")
        total = attrs.get("total_floors")
        if self.instance and total is not None:
            highest = self.instance.floors.exclude(floor_number__isnull=True).order_by("-floor_number").values_list("floor_number", flat=True).first()
            if highest is not None and total < highest:
                raise serializers.ValidationError({"total_floors": f"This building already has Floor {highest}; total floors must be at least {highest}."})
        return attrs


class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = "__all__"

    def validate(self, attrs):
        floor = attrs.get("floor") or getattr(self.instance, "floor", None)
        if not floor:
            raise serializers.ValidationError({"floor": "Select a floor for this room."})
        _require_level(floor.branch, "room")
        return attrs


class FloorSerializer(serializers.ModelSerializer):
    branch_name = serializers.CharField(source="branch.name", read_only=True)
    customer_id = serializers.IntegerField(source="branch.customer_id", read_only=True)

    class Meta:
        model = Floor
        fields = ["id", "name", "code", "branch", "building", "branch_name", "customer_id", "is_active", "created_at"]

    def validate(self, attrs):
        branch = attrs.get("branch") or getattr(self.instance, "branch", None)
        building = attrs.get("building", getattr(self.instance, "building", None))
        if not branch:
            raise serializers.ValidationError({"branch": "Select a branch."})
        levels = _physical_levels(branch)
        if "floor" not in levels:
            raise serializers.ValidationError({"non_field_errors": ["Floor is not part of this customer's hierarchy."]})
        if building and "building" not in levels:
            raise serializers.ValidationError({"building": "Building is not part of this customer's hierarchy."})
        if "building" in levels and not building:
            raise serializers.ValidationError({"building": "Select a building for this floor."})
        if building and building.branch_id != branch.pk:
            raise serializers.ValidationError({"building": "Building must belong to the selected branch."})
        number = attrs.get("floor_number", getattr(self.instance, "floor_number", None))
        if building and number is not None:
            if not 1 <= number <= building.total_floors:
                raise serializers.ValidationError({"floor_number": f"Floor number must be between 1 and {building.total_floors} for {building.name}."})
            clash = Floor.objects.filter(building=building, floor_number=number)
            if self.instance:
                clash = clash.exclude(pk=self.instance.pk)
            if clash.exists():
                raise serializers.ValidationError({"floor_number": f"{building.name} already has a floor with number {number}."})
        return attrs


class SiteSerializer(serializers.ModelSerializer):
    branch_name = serializers.CharField(source="branch.name", read_only=True)
    floor_name = serializers.CharField(source="floor.name", read_only=True, default=None)
    building_name = serializers.CharField(source="building.name", read_only=True, default=None)
    room_name = serializers.CharField(source="room.name", read_only=True, default=None)
    tpt_site_id = serializers.CharField(read_only=True, allow_null=True)

    customer_id = serializers.IntegerField(source="branch.customer_id", read_only=True, allow_null=True)
    customer_name = serializers.CharField(source="branch.customer.company", read_only=True, allow_null=True)
    organization_id = serializers.UUIDField(source="branch.customer.organization_id", read_only=True, allow_null=True)

    admins = serializers.SerializerMethodField()
    engineers = serializers.SerializerMethodField()

    class Meta:
        model = Site
        fields = [
            "id", "name", "code", "address", "latitude", "longitude", "tpt_site_id",
            "branch", "branch_name", "building", "building_name", "floor", "floor_name", "room", "room_name",
            "customer_id", "customer_name", "organization_id",
            "admins", "engineers", "is_active", "created_at",
        ]
        read_only_fields = [
            "id", "branch_name", "floor_name", "building_name", "room_name", "customer_id", "customer_name",
            "organization_id", "admins", "engineers", "created_at",
        ]

    def get_admins(self, obj):
        return list(
            obj.users.filter(role=Role.BR_ADMIN, is_active=True)
            .values("id", "name", "email", "phone", "role", "branch_id", "site_id")
        )

    def get_engineers(self, obj):
        return list(
            obj.users.filter(role=Role.ENGINEER, is_active=True)
            .values("id", "name", "email", "phone", "role", "branch_id", "site_id")
        )

    def validate(self, attrs):
        branch = attrs.get("branch") or getattr(self.instance, "branch", None)
        floor = attrs.get("floor", getattr(self.instance, "floor", None))
        building = attrs.get("building", getattr(self.instance, "building", None))
        room = attrs.get("room", getattr(self.instance, "room", None))

        if not branch:
            raise serializers.ValidationError({"branch": "A site must belong to a branch."})
        if not branch.customer_id:
            raise serializers.ValidationError({"branch": "The selected branch is not assigned to a customer."})
        if floor and floor.branch_id != branch.id:
            raise serializers.ValidationError({"floor": "Selected floor does not belong to the selected branch."})
        if building and building.branch_id != branch.id:
            raise serializers.ValidationError({"building": "Selected building does not belong to the selected branch."})
        if floor and building and floor.building_id != building.id:
            raise serializers.ValidationError({"floor": "Selected floor does not belong to the selected building."})
        if room and (not floor or room.floor_id != floor.id):
            raise serializers.ValidationError({"room": "Selected room must belong to the selected floor."})
        if branch.customer.hierarchy_type == "ZONAL":
            levels = (branch.customer.zonal_hierarchy_config or {}).get("levels", [])
            if building and "building" not in levels:
                raise serializers.ValidationError({"building": "Building is not enabled in this customer's hierarchy."})
            if floor and "building" in levels and not building:
                raise serializers.ValidationError({"building": "Select the Building for this Floor."})
            if floor and "floor" not in levels:
                raise serializers.ValidationError({"floor": "Floor is not enabled in this customer's hierarchy."})
            if room and "room" not in levels:
                raise serializers.ValidationError({"room": "Room is not enabled in this customer's hierarchy."})

        request = self.context.get("request")
        user = getattr(request, "user", None)

        if user and user.is_authenticated:
            if user.role == Role.CUSTOMER:
                if branch.customer_id != user.customer_id:
                    raise serializers.ValidationError({
                        "branch": "You can only use sites belonging to your customer."
                    })
            elif user.role == Role.BR_ADMIN:
                if branch.id != user.branch_id:
                    raise serializers.ValidationError({
                        "branch": "You can only use sites belonging to your branch."
                    })
            elif user.role == Role.ENGINEER:
                if self.instance is None or self.instance.id != user.site_id:
                    raise serializers.ValidationError({"branch": "You can only use your assigned site."})
            elif user.role == Role.ORG_SUPER_ADMIN:
                if branch.customer.organization_id != user.organization_id:
                    raise serializers.ValidationError({"branch": "This site is outside your organization."})

        return attrs


class ACDeviceSerializer(serializers.ModelSerializer):
    branch_id = serializers.UUIDField(source="branch.id", read_only=True, allow_null=True)
    branch_name = serializers.CharField(source="branch.name", read_only=True, allow_null=True)
    site_id = serializers.UUIDField(source="site.id", read_only=True, allow_null=True)
    site_name = serializers.CharField(source="site.name", read_only=True, allow_null=True)
    building_name = serializers.CharField(source="site.building.name", read_only=True, allow_null=True)
    floor_name = serializers.CharField(source="site.floor.name", read_only=True, allow_null=True)
    room_name = serializers.CharField(source="site.room.name", read_only=True, allow_null=True)
    customer_id = serializers.IntegerField(source="branch.customer_id", read_only=True, allow_null=True)
    customer_name = serializers.CharField(source="branch.customer.company", read_only=True, allow_null=True)
    assignment_status = serializers.SerializerMethodField()

    master_model = serializers.PrimaryKeyRelatedField(
        queryset=ACMasterModel.objects.filter(
            is_active=True,
            brand__is_active=True
        ),
        required=False,
        allow_null=True
    )

    master_model_name = serializers.CharField( source="master_model.model_number", read_only=True, allow_null=True )
    master_brand_name = serializers.CharField( source="master_model.brand.brand_name", read_only=True, allow_null=True )

    master_model_details = serializers.SerializerMethodField()

    def get_master_model_details(self, obj):
        if not obj.master_model_id:
            return None

        return ACMasterModelSerializer(obj.master_model).data

    class Meta:
        model = ACDevice
        fields = [
            "id", "ac_id", "device_name", "branch", "branch_id", "branch_name",
            "site_id", "site_name", "building_name", "floor_name", "room_name",
            "customer_id", "customer_name", "assignment_status",
            "status", "capacity_ton",
            "master_model", "master_model_name", "master_brand_name", "master_model_details",
            "manufacturer", "model_number", "ac_type", "compressor_technology",
            "rated_cooling_capacity_w", "rated_input_power_w", "iseer_rating",
            "bee_star_rating", "bee_label_year", "annual_energy_consumption_kwh",
            "installation_date", "last_maintenance_date", "assigned_by", "assigned_admin",
            "tpt_device_id", "tpt_sync_status", "tpt_sync_error", "created_at", "updated_at",
            "is_simulated", 
        ]
        read_only_fields = [
            "id", "branch_id", "branch_name", "site_id", "site_name", "building_name", "floor_name", "room_name",
            "customer_id", "customer_name", "assignment_status", "assigned_by", "assigned_admin", "tpt_device_id",
            "tpt_sync_status", "tpt_sync_error", "created_at", "updated_at",
            "is_simulated",
        ]

    def get_assignment_status(self, obj):
        return "ASSIGNED" if obj.branch_id else "UNASSIGNED"

    def validate(self, attrs):
                # --------------------------------------------------
        # SYNC INSTALLED AC WITH AC MASTER DATABASE
        # --------------------------------------------------

        master_model = attrs.get(
            "master_model",
            getattr(self.instance, "master_model", None)
        )

        if master_model:
            technical = getattr(
                master_model, "technical_specs", None
            )

            power = getattr(
                master_model, "power_specs", None
            )

            latest_label = (
                master_model.label_history
                .order_by("-label_year")
                .first()
            )

            # Brand and model information
            attrs["manufacturer"] = (
                master_model.brand.manufacturer_name
                or master_model.brand.brand_name
            )

            attrs["model_number"] = master_model.model_number
            attrs["ac_type"] = master_model.ac_type

            # Technical specifications
            attrs["capacity_ton"] = (
                technical.capacity_ton if technical else None
            )

            attrs["rated_cooling_capacity_w"] = (
                technical.cooling_capacity_w if technical else None
            )

            attrs["compressor_technology"] = (
                (technical.compressor_technology
                 or technical.compressor_type)
                if technical else ""
            )

            if not attrs["compressor_technology"]:
                if master_model.inverter_technology is True:
                    attrs["compressor_technology"] = "INVERTER"
                elif master_model.inverter_technology is False:
                    attrs["compressor_technology"] = "NON_INVERTER"

            # Power specifications
            attrs["rated_input_power_w"] = (
                power.rated_input_power_w if power else None
            )

            # Efficiency and BEE information
            attrs["iseer_rating"] = (
                latest_label.iseer_rating if latest_label else None
            )

            attrs["bee_star_rating"] = (
                latest_label.star_rating if latest_label else None
            )

            attrs["bee_label_year"] = (
                latest_label.label_year if latest_label else None
            )

            attrs["annual_energy_consumption_kwh"] = (
                latest_label.annual_energy_consumption_kwh
                if latest_label else None
            )
        branch = attrs.get("branch", getattr(self.instance, "branch", None))
        request = self.context.get("request")
        user = getattr(request, "user", None)
        if branch and user and getattr(user, "is_authenticated", False):
            if getattr(user, "role", None) == Role.CUSTOMER:
                if branch.customer_id != user.customer_id:
                    raise serializers.ValidationError({
                        "branch": "You can only assign a device to a branch belonging to your customer."
                    })
            elif getattr(user, "role", None) == Role.ORG_SUPER_ADMIN:
                if branch.customer.organization_id != user.organization_id:
                    raise serializers.ValidationError({"branch": "This branch is outside your organization."})
        return attrs


class CustomerSiteMappingSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source="customer.company", read_only=True)
    site_name = serializers.CharField(source="site.name", read_only=True)

    class Meta:
        model = CustomerSiteMapping
        fields = ["id", "customer", "customer_name", "site", "site_name", "is_active", "created_at", "updated_at"]
        read_only_fields = ["id", "customer_name", "site_name", "created_at", "updated_at"]

    def validate(self, attrs):
        customer = attrs["customer"]
        site = attrs["site"]

        # Site must belong to the same customer
        if site.branch_id and site.branch.customer_id and site.branch.customer_id != customer.id:
            raise serializers.ValidationError({"site": "This site belongs to another customer."})

        if not site.branch_id:
            raise serializers.ValidationError({"site": "Site is not assigned to a branch."})

        return attrs


# ============================================================
# SITE → DEVICE
# ============================================================

class SiteDeviceMappingSerializer(serializers.ModelSerializer):
    site_name = serializers.CharField(source="site.name", read_only=True)
    device_name = serializers.CharField(source="device.device_name", read_only=True)
    ac_id = serializers.CharField(source="device.ac_id", read_only=True)

    class Meta:
        model = SiteDeviceMapping
        fields = [
            "id", "site", "site_name", "device", "device_name", "ac_id",
            "is_active", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "site_name", "device_name", "ac_id", "created_at", "updated_at"]

    def validate(self, attrs):
        site = attrs["site"]
        device = attrs["device"]

        if not site.branch_id:
            raise serializers.ValidationError({"site": "Site is not assigned to a branch."})
        if not site.branch.customer_id:
            raise serializers.ValidationError({"site": "Site is not assigned to a customer."})

        return attrs


# ============================================================
# CUSTOMER → DEVICE
# ============================================================

class CustomerDeviceMappingSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source="customer.company", read_only=True)
    device_name = serializers.CharField(source="device.device_name", read_only=True)
    ac_id = serializers.CharField(source="device.ac_id", read_only=True)

    class Meta:
        model = CustomerDeviceMapping
        fields = [
            "id", "customer", "customer_name", "device", "device_name", "ac_id",
            "is_active", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "customer_name", "device_name", "ac_id", "created_at", "updated_at"]

    def validate(self, attrs):
        customer = attrs["customer"]
        device = attrs["device"]

        if device.site_id:
            site_customer_id = device.site.branch.customer_id
            if site_customer_id != customer.id:
                raise serializers.ValidationError({
                    "device": "This device belongs to a site of another customer."
                })

        return attrs


class UserSerializer(serializers.ModelSerializer):
    scope_name = serializers.CharField(read_only=True)
    scope_id = serializers.SerializerMethodField()
    customer_hierarchy_type = serializers.SerializerMethodField()
    zone_name = serializers.CharField(source="zone.name", read_only=True, default=None)
    circle_name = serializers.CharField(source="circle.name", read_only=True, default=None)
    state_name = serializers.CharField(source="state.name", read_only=True, default=None)
    district_name = serializers.CharField(source="district.name", read_only=True, default=None)
    
    head_office_state = serializers.SerializerMethodField()
    head_office_district = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id", "email", "name", "phone", "role",
            "organization", "customer", "zone", "circle", "state", "district", "branch", "site",
            "scope_name", "scope_id", "customer_hierarchy_type",
            "zone_name", "circle_name", "state_name", "district_name",
            "is_active", "date_joined", "last_login",
            "head_office_state",
            "head_office_district",
        ]
        read_only_fields = ["id", "date_joined", "last_login"]

    def get_scope_id(self, obj):
        _, scope_id = obj.get_scope()
        return str(scope_id) if scope_id else None

    def get_customer_hierarchy_type(self, obj):
        return obj.customer.hierarchy_type if obj.customer_id and obj.customer else None

    def get_head_office_state(self, obj):
        customer = obj.customer

        if not customer:
            return ""

        city = customer.head_office_city
        if city:
            taluka = city.taluka
            district = taluka.district if taluka else None
            state = district.state if district else None

            if state:
                return state.name

        return customer.state or ""


    def get_head_office_district(self, obj):
        customer = obj.customer

        if not customer:
            return ""

        city = customer.head_office_city
        if city:
            taluka = city.taluka
            district = taluka.district if taluka else None

            if district:
                return district.name

        return customer.district or ""

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)
    role = serializers.ChoiceField(choices=Role.choices)

    def validate(self, data):
        user = authenticate(
            request=self.context.get("request"),
            username=data["email"],
            password=data["password"],
        )
        if not user:
            raise serializers.ValidationError("Invalid email or password.")
        if not user.is_active:
            raise serializers.ValidationError("This account is disabled.")
        if user.role != data["role"]:
            raise serializers.ValidationError(
                f"This account belongs to '{user.get_role_display()}'. Please select the correct role."
            )
        data["user"] = user
        return data


class AdminSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False, allow_blank=True)
    scope_name = serializers.CharField(read_only=True)
    scope_id = serializers.SerializerMethodField()
    customer_hierarchy_type = serializers.SerializerMethodField()
    zone_name = serializers.CharField(source="zone.name", read_only=True, default=None)
    circle_name = serializers.CharField(source="circle.name", read_only=True, default=None)
    state_name = serializers.CharField(source="state.name", read_only=True, default=None)
    district_name = serializers.CharField(source="district.name", read_only=True, default=None)

    class Meta:
        model = User
        fields = [
            "id", "email", "name", "phone", "role",
            "organization", "customer", "zone", "circle", "state", "district", "branch", "site",
            "scope_name", "scope_id", "customer_hierarchy_type",
            "zone_name", "circle_name", "state_name", "district_name",
            "password", "is_active", "date_joined", "last_login",
        ]
        read_only_fields = ["id", "date_joined", "last_login", "scope_name", "scope_id"]
        extra_kwargs = {
            "organization": {"required": False},
            "customer": {"required": False},
            "zone": {"required": False},
            "circle": {"required": False},
            "region": {"required": False},
            "division": {"required": False},
            "state": {"required": False},
            "district": {"required": False},
            "taluka": {"required": False},
            "city": {"required": False},
            "branch": {"required": False},
            "site": {"required": False},
        }

    def get_scope_id(self, obj):
        _, scope_id = obj.get_scope()
        return str(scope_id) if scope_id else None

    def get_customer_hierarchy_type(self, obj):
        return obj.customer.hierarchy_type if obj.customer_id and obj.customer else None

    CREATABLE_ROLES = (Role.BR_ADMIN, Role.ENGINEER)

    def validate_role(self, value):
        if self.instance is not None and self.instance.role == value:
            return value
        if value not in self.CREATABLE_ROLES:
            raise serializers.ValidationError(
                "Only Branch Admin and Engineer accounts can be created here. "
                "Customers are created from the Customers page."
            )
        return value

    def validate_customer(self, value):
        request = self.context.get("request")
        acting = getattr(request, "user", None)
        if value is None or acting is None:
            return value
        if acting.role == Role.ORG_SUPER_ADMIN and value.organization_id != acting.organization_id:
            raise serializers.ValidationError("Customer does not belong to your organization.")
        if acting.role == Role.CUSTOMER and value.pk != acting.customer_id:
            raise serializers.ValidationError("You can only assign users to your own customer.")
        return value

    def validate(self, attrs):
        attrs = super().validate(attrs)
        customer = attrs.get("customer") or getattr(self.instance, "customer", None)
        zone = attrs.get("zone") if "zone" in attrs else getattr(self.instance, "zone", None)
        circle = attrs.get("circle") if "circle" in attrs else getattr(self.instance, "circle", None)
        state = attrs.get("state") if "state" in attrs else getattr(self.instance, "state", None)
        district = attrs.get("district") if "district" in attrs else getattr(self.instance, "district", None)

        if not customer:
            return attrs

        if zone and zone.customer_id != customer.pk:
            raise serializers.ValidationError({"zone": "Selected zone does not belong to the selected customer."})
        if circle and (not zone or circle.zone_id != zone.pk):
            raise serializers.ValidationError({"circle": "Selected circle must belong to the selected zone."})
        if state and state.customer_id != customer.pk:
            raise serializers.ValidationError({"state": "Selected state does not belong to the selected customer."})
        if district and (not state or district.state_id != state.pk):
            raise serializers.ValidationError({"district": "Selected district must belong to the selected state."})

        site = attrs.get("site") if "site" in attrs else getattr(self.instance, "site", None)
        branch = attrs.get("branch") if "branch" in attrs else getattr(self.instance, "branch", None)

        if site:
            if not site.branch_id:
                raise serializers.ValidationError({"site": "Selected site has no branch."})
            if branch and site.branch_id != branch.pk:
                raise serializers.ValidationError({"site": "Selected site does not belong to the selected branch."})
            if customer and site.branch.customer_id != customer.pk:
                raise serializers.ValidationError({"site": "Selected site does not belong to the selected customer."})
            # A site is the most specific scope. Keep branch/customer in sync.
            attrs["branch"] = site.branch
            attrs["customer"] = site.branch.customer

        if customer.hierarchy_type == HierarchyType.GEOGRAPHICAL and (zone or circle):
            raise serializers.ValidationError({
                "zone": "This customer uses the Geographical hierarchy; assign State/District instead."
            })
        if customer.hierarchy_type == HierarchyType.ZONAL and (state or district):
            raise serializers.ValidationError({
                "state": "This customer uses the Zonal hierarchy; assign Zone/Circle instead."
            })

        return attrs

        geo_chain = ["state", "district", "taluka", "city"]
        zon_chain = ["zone", "circle", "region", "division"]

        def _chain_ok(chain, attrs_or_instance, expected_hierarchy):
            filled = [
                (name, attrs_or_instance.get(name)
                    if isinstance(attrs_or_instance, dict)
                    else getattr(attrs_or_instance, name, None))
                for name in chain
            ]
            # Drop nulls, keep order
            filled = [(n, v) for n, v in filled if v is not None]
            # The chain must be contiguous from the top (no gaps)
            if not filled:
                return
            # Verify each step links to the previous
            for i in range(1, len(filled)):
                prev_name, prev_obj = filled[i - 1]
                name, obj = filled[i]
                parent_attr = {
                    "district": "state",
                    "taluka": "district",
                    "city": "taluka",
                    "circle": "zone",
                    "region": "circle",
                    "division": "region",
                }[name]
                if getattr(obj, f"{parent_attr}_id") != prev_obj.pk:
                    raise serializers.ValidationError(
                        {name: f"Selected {name} does not belong to the selected {parent_attr}."}
                    )
            # Verify the top of the chain belongs to the customer
            top_name, top_obj = filled[0]
            if top_obj.customer_id != customer.pk:
                raise serializers.ValidationError({top_name: "Does not belong to the selected customer."})

        # Get values for whichever fields the request actually sends
        payload = {}
        for name in geo_chain + zon_chain:
            if name in attrs:
                payload[name] = attrs[name]
            elif self.instance is not None:
                payload[name] = getattr(self.instance, name, None)

        # Hierarchy must match the customer
        if customer.hierarchy_type == HierarchyType.GEOGRAPHICAL:
            if any(payload.get(n) for n in zon_chain):
                raise serializers.ValidationError({
                    "zone": "This customer uses the Geographical hierarchy; assign State/District/Taluka/City instead."
                })
            _chain_ok(geo_chain, payload, "GEOGRAPHICAL")
        elif customer.hierarchy_type == HierarchyType.ZONAL:
            if any(payload.get(n) for n in geo_chain):
                raise serializers.ValidationError({
                    "state": "This customer uses the Zonal hierarchy; assign Zone/Circle/Region/Division instead."
                })
            _chain_ok(zon_chain, payload, "ZONAL")

    def create(self, validated_data):
        password = validated_data.pop("password", "") or "Admin@123"
        user = User(**validated_data)
        user.set_password(password)
        user._skip_scope_check = True  # ← bypass scope check on this save
        user.save()
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)
        instance = super().update(instance, validated_data)
        if password:
            instance.set_password(password)

        # Activate the user once the required scope is present.
        scope_field = {
            "ORG_SUPER_ADMIN": "organization",
            "CUSTOMER": "customer",
            "BR_ADMIN": "branch",
            "ENGINEER": "site",
            # "ZONAL_ADMIN": "zone",
            # "CIRCLE_ADMIN": "circle",
        }.get(instance.role)

        if instance.role == "ORG_SUPER_ADMIN" or (scope_field and getattr(instance, f"{scope_field}_id")):
            instance.is_active = True

        instance.save()
        return instance


class DashboardPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = DashboardPreference
        fields = [
            "id", "name", "customer", "main_filters", "card_filters",
            "visible_widgets", "is_default", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "customer", "created_at", "updated_at"]


# ============================================================
# AC MASTER DATABASE SERIALIZERS
# ============================================================

class ACBrandSerializer(serializers.ModelSerializer):

    total_models = serializers.SerializerMethodField()

    class Meta:
        model = ACBrand
        fields = [
            "id",
            "brand_name",
            "manufacturer_name",
            "country_of_origin",
            "official_website",
            "is_active",
            "total_models",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id", "total_models", "created_at", "updated_at"
        ]

    def get_total_models(self, obj):
        return obj.models.filter(is_active=True).count()


class ACOperatingModeSerializer(serializers.ModelSerializer):

    class Meta:
        model = ACOperatingMode
        fields = ["id", "mode_name"]


class ACTechnicalSpecificationSerializer(serializers.ModelSerializer):

    class Meta:
        model = ACTechnicalSpecification
        fields = [
            "capacity_ton",
            "cooling_capacity_w",
            "min_cooling_capacity_w",
            "max_cooling_capacity_w",
            "refrigerant",
            "max_ambient_temperature_c",
            "operating_current_a",
            "compressor_type",
            "compressor_technology",
        ]


class ACPowerSpecificationSerializer(serializers.ModelSerializer):

    class Meta:
        model = ACPowerSpecification
        fields = [
            "rated_input_power_w",
            "min_input_power_w",
            "max_input_power_w",
            "rated_voltage_v",
            "min_voltage_v",
            "max_voltage_v",
            "frequency_hz",
            "power_factor",
        ]


class ACModelLabelHistorySerializer(serializers.ModelSerializer):

    class Meta:
        model = ACModelLabelHistory
        fields = [
            "id",
            "label_year",
            "star_rating",
            "iseer_rating",
            "annual_energy_consumption_kwh",
            "valid_from",
            "valid_to",
            "bee_registration_number",
        ]


class ACModelSourceSerializer(serializers.ModelSerializer):

    class Meta:
        model = ACModelSource
        fields = [
            "id",
            "source_type",
            "source_url",
            "specification_field",
            "source_value",
            "verification_status",
            "verified_at",
            "notes",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class ACMasterModelSerializer(serializers.ModelSerializer):

    brand_name = serializers.CharField(
        source="brand.brand_name",
        read_only=True
    )

    technical_specs = ACTechnicalSpecificationSerializer(
        read_only=True,
        allow_null=True
    )

    power_specs = ACPowerSpecificationSerializer(
        read_only=True,
        allow_null=True
    )

    operating_modes = ACOperatingModeSerializer(
        many=True,
        read_only=True
    )

    label_history = ACModelLabelHistorySerializer(
        many=True,
        read_only=True
    )

    sources = ACModelSourceSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = ACMasterModel
        fields = [
            "id",
            "brand",
            "brand_name",
            "model_number",
            "model_name",
            "ac_type",
            "launch_year",
            "availability_start_year",
            "availability_end_year",
            "inverter_technology",
            "is_active",
            "operating_modes",
            "technical_specs",
            "power_specs",
            "label_history",
            "sources",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "brand_name",
            "operating_modes",
            "technical_specs",
            "power_specs",
            "label_history",
            "sources",
            "created_at",
            "updated_at",
        ]

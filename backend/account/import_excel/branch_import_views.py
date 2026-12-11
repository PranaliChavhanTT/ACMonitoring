
# # import re
# # from decimal import Decimal, InvalidOperation

# # from django.db import transaction, IntegrityError
# # from rest_framework import permissions, status
# # from rest_framework.exceptions import PermissionDenied, ValidationError
# # from rest_framework.response import Response
# # from rest_framework.views import APIView
# # from openpyxl import load_workbook

# # from account.models import (
# #     Customer,
# #     Role,
# #     Branch,
# #     State,
# #     District,
# #     Taluka,
# #     City,
# #     Zone,
# #     Circle,
# #     Region,
# #     Division,
# # )
# # from account.serializers import BranchSerializer


# # COMMON_OPTIONAL_HEADERS = {
# #     "IFSC_CODE",
# #     "ADDRESS",
# #     "PINCODE",
# #     "LATITUDE",
# #     "LONGITUDE",
# #     "IS_ACTIVE",
# # }

# # ZONAL_GEO_HEADERS = {
# #     "GEOGRAPHIC_STATE",
# #     "GEOGRAPHIC_CITY",
# # }


# # def normalize_header(value):
# #     return (
# #         str(value or "")
# #         .strip()
# #         .upper()
# #         .replace(" ", "_")
# #         .replace("-", "_")
# #     )


# # def clean_value(value):
# #     if value is None:
# #         return ""
# #     return str(value).strip()


# # def get_cell(row, header_map, key):
# #     index = header_map.get(key)
# #     if index is None or index >= len(row):
# #         return None
# #     return row[index]


# # def get_unique_record(queryset, name, level):
# #     """
# #     Find exactly one existing parent record.
# #     This function never creates hierarchy records.
# #     """
# #     if not name:
# #         raise ValueError(f"{level.upper()} is required.")

# #     matches = queryset.filter(name__iexact=name)

# #     count = matches.count()

# #     if count == 0:
# #         raise ValueError(
# #             f"{level.title()} '{name}' does not exist in the selected customer's hierarchy."
# #         )

# #     if count > 1:
# #         raise ValueError(
# #             f"Multiple {level.title()} records named '{name}' were found. "
# #             "Use a unique parent name."
# #         )

# #     return matches.first()


# # def parse_boolean(value):
# #     if value is None or clean_value(value) == "":
# #         return True

# #     value = clean_value(value).lower()

# #     if value in {"true", "1", "yes", "active"}:
# #         return True

# #     if value in {"false", "0", "no", "inactive"}:
# #         return False

# #     raise ValueError("IS_ACTIVE must be TRUE or FALSE.")


# # def validate_common_fields(row, header_map, payload):
# #     errors = []

# #     ifsc = clean_value(get_cell(row, header_map, "IFSC_CODE")).upper()

# #     if ifsc and not re.fullmatch(r"[A-Z0-9]{11}", ifsc):
# #         errors.append("IFSC_CODE must contain exactly 11 alphanumeric characters.")

# #     pincode = clean_value(get_cell(row, header_map, "PINCODE"))

# #     if pincode and not re.fullmatch(r"\d{6}", pincode):
# #         errors.append("PINCODE must contain exactly 6 digits.")

# #     payload["ifsc_code"] = ifsc
# #     payload["pincode"] = pincode
# #     payload["address"] = clean_value(
# #         get_cell(row, header_map, "ADDRESS")
# #     )

# #     try:
# #         payload["is_active"] = parse_boolean(
# #             get_cell(row, header_map, "IS_ACTIVE")
# #         )
# #     except ValueError as exc:
# #         errors.append(str(exc))

# #     for key, minimum, maximum in (
# #         ("LATITUDE", -90, 90),
# #         ("LONGITUDE", -180, 180),
# #     ):
# #         raw = clean_value(get_cell(row, header_map, key))

# #         if raw:
# #             try:
# #                 number = Decimal(raw)

# #                 if (
# #                     not number.is_finite()
# #                     or number < minimum
# #                     or number > maximum
# #                 ):
# #                     raise ValueError

# #                 payload[key.lower()] = str(number)

# #             except (InvalidOperation, ValueError):
# #                 errors.append(
# #                     f"{key} must be a valid number between "
# #                     f"{minimum} and {maximum}."
# #                 )

# #     return errors


# # def get_zonal_levels(customer):
# #     config = customer.zonal_hierarchy_config or {}
# #     levels = config.get("levels", [])

# #     if not isinstance(levels, list) or "branch" not in levels:
# #         raise ValueError(
# #             "The customer's zonal hierarchy configuration is invalid."
# #         )

# #     branch_index = levels.index("branch")
# #     administrative_levels = levels[:branch_index]

# #     supported = {"zone", "circle", "region", "division"}

# #     if (
# #         not administrative_levels
# #         or administrative_levels[0] != "zone"
# #         or any(level not in supported for level in administrative_levels)
# #     ):
# #         raise ValueError(
# #             "The customer's configured administrative hierarchy is invalid."
# #         )

# #     return administrative_levels, config.get("labels", {})


# # def build_header_map(raw_headers, customer):
# #     """
# #     Convert customer-specific Excel labels into canonical internal names.
# #     Example: a configured label 'Area' can map to the internal 'zone' level.
# #     """
# #     if customer.hierarchy_type == "GEOGRAPHICAL":
# #         required = {
# #             "BRANCH_NAME",
# #             "BRANCH_CODE",
# #             "STATE",
# #             "DISTRICT",
# #             "TALUKA",
# #         }

# #         allowed = required | {"CITY"} | COMMON_OPTIONAL_HEADERS

# #         aliases = {}

# #     elif customer.hierarchy_type == "ZONAL":
# #         levels, labels = get_zonal_levels(customer)

# #         required = {
# #             "BRANCH_NAME",
# #             "BRANCH_CODE",
# #         }

# #         aliases = {}

# #         for level in levels:
# #             canonical = level.upper()
# #             display = normalize_header(labels.get(level, level))

# #             aliases[canonical] = canonical
# #             aliases[display] = canonical
# #             required.add(canonical)

# #         allowed = required | COMMON_OPTIONAL_HEADERS | ZONAL_GEO_HEADERS

# #     else:
# #         raise ValueError("Customer hierarchy type is not configured.")

# #     normalized_headers = [
# #         normalize_header(header) for header in raw_headers
# #     ]

# #     if len(normalized_headers) != len(set(normalized_headers)):
# #         raise ValueError(
# #             "Duplicate Excel column headers found."
# #         )

# #     header_map = {}

# #     for index, header in enumerate(normalized_headers):
# #         if not header:
# #             continue

# #         canonical = aliases.get(header, header)

# #         if canonical in header_map:
# #             raise ValueError(
# #                 f"Duplicate column for '{canonical}'. "
# #                 "Use only one version of each column header."
# #             )

# #         header_map[canonical] = index

# #     missing = required - set(header_map)
# #     unknown = set(header_map) - allowed

# #     if missing or unknown:
# #         messages = []

# #         if missing:
# #             messages.append(
# #                 "Missing required columns: " + ", ".join(sorted(missing))
# #             )

# #         if unknown:
# #             messages.append(
# #                 "Unsupported columns: " + ", ".join(sorted(unknown))
# #             )

# #         raise ValueError(" | ".join(messages))

# #     return header_map


# # def resolve_geographical_parent(customer, row, header_map):
# #     """
# #     Resolve the existing State -> District -> Taluka -> optional City chain.
# #     No geographical hierarchy records are created.
# #     """
# #     state_name = clean_value(
# #         get_cell(row, header_map, "STATE")
# #     )
# #     district_name = clean_value(
# #         get_cell(row, header_map, "DISTRICT")
# #     )
# #     taluka_name = clean_value(
# #         get_cell(row, header_map, "TALUKA")
# #     )
# #     city_name = clean_value(
# #         get_cell(row, header_map, "CITY")
# #     )

# #     state = get_unique_record(
# #         State.objects.filter(customer=customer),
# #         state_name,
# #         "state",
# #     )

# #     district = get_unique_record(
# #         District.objects.filter(state=state),
# #         district_name,
# #         "district",
# #     )

# #     taluka = get_unique_record(
# #         Taluka.objects.filter(district=district),
# #         taluka_name,
# #         "taluka",
# #     )

# #     if city_name:
# #         city = get_unique_record(
# #             City.objects.filter(taluka=taluka),
# #             city_name,
# #             "city",
# #         )

# #         return {"city": city.pk}

# #     # City is optional. If blank, Branch is directly under Taluka.
# #     return {"taluka": taluka.pk}


# # def resolve_zonal_parent(customer, row, header_map):
# #     """
# #     Resolve the existing configured zonal chain.

# #     Examples:
# #     Zone -> Branch
# #     Zone -> Circle -> Branch
# #     Zone -> Circle -> Region -> Branch
# #     Zone -> Circle -> Region -> Division -> Branch

# #     Every child is looked up under its resolved parent.
# #     """
# #     levels, labels = get_zonal_levels(customer)

# #     resolved = {}
# #     zone = None
# #     circle = None
# #     region = None
# #     division = None

# #     for level in levels:
# #         name = clean_value(
# #             get_cell(row, header_map, level.upper())
# #         )

# #         if level == "zone":
# #             zone = get_unique_record(
# #                 Zone.objects.filter(customer=customer),
# #                 name,
# #                 "zone",
# #             )

# #         elif level == "circle":
# #             if zone is None:
# #                 raise ValueError("Zone must be resolved before Circle.")

# #             circle = get_unique_record(
# #                 Circle.objects.filter(zone=zone),
# #                 name,
# #                 "circle",
# #             )

# #         elif level == "region":
# #             if circle is not None:
# #                 region_queryset = Region.objects.filter(circle=circle)
# #             elif zone is not None:
# #                 region_queryset = Region.objects.filter(
# #                     zone=zone,
# #                     circle__isnull=True,
# #                 )
# #             else:
# #                 raise ValueError("Region has no resolved parent.")

# #             region = get_unique_record(
# #                 region_queryset,
# #                 name,
# #                 "region",
# #             )

# #         elif level == "division":
# #             if region is None:
# #                 raise ValueError("Division requires a resolved Region.")

# #             division = get_unique_record(
# #                 Division.objects.filter(region=region),
# #                 name,
# #                 "division",
# #             )

# #         resolved[level] = name

# #     direct_parent = levels[-1]

# #     payload_parent = {
# #         "zone": zone,
# #         "circle": circle,
# #         "region": region,
# #         "division": division,
# #     }.get(direct_parent)

# #     if payload_parent is None:
# #         raise ValueError(
# #             f"Could not resolve the configured Branch parent: {direct_parent}."
# #         )

# #     return {
# #         direct_parent: payload_parent.pk
# #     }, zone


# # def resolve_zonal_geography(customer, zone, row, header_map, payload):
# #     """
# #     Preserve the existing Zone geography-mode validation.
# #     """
# #     state_name = clean_value(
# #         get_cell(row, header_map, "GEOGRAPHIC_STATE")
# #     )

# #     city_name = clean_value(
# #         get_cell(row, header_map, "GEOGRAPHIC_CITY")
# #     )

# #     state = None
# #     city = None

# #     if state_name:
# #         state = get_unique_record(
# #             State.objects.filter(customer=customer),
# #             state_name,
# #             "geographic state",
# #         )

# #     if city_name:
# #         city_queryset = City.objects.filter(
# #             taluka__district__state__customer=customer
# #         )

# #         if state:
# #             city_queryset = city_queryset.filter(
# #                 taluka__district__state=state
# #             )

# #         city = get_unique_record(
# #             city_queryset,
# #             city_name,
# #             "geographic city",
# #         )

# #         actual_state = city.taluka.district.state

# #         if state and actual_state.pk != state.pk:
# #             raise ValueError(
# #                 "GEOGRAPHIC_CITY does not belong to GEOGRAPHIC_STATE."
# #             )

# #         state = actual_state

# #     if zone.geography_mode == "STATE" and state is None:
# #         raise ValueError(
# #             "This Zone requires GEOGRAPHIC_STATE."
# #         )

# #     if zone.geography_mode == "CITY" and city is None:
# #         raise ValueError(
# #             "This Zone requires GEOGRAPHIC_CITY."
# #         )

# #     if state:
# #         payload["geographic_state"] = state.pk

# #     if city:
# #         payload["geographic_city"] = city.pk


# # class BranchExcelImportView(APIView):
# #     permission_classes = [permissions.IsAuthenticated]

# #     def post(self, request):
# #         user = request.user

# #         if user.role not in (
# #             Role.CUSTOMER,
# #             Role.ORG_SUPER_ADMIN,
# #             Role.BR_ADMIN,
# #         ):
# #             raise PermissionDenied(
# #                 "You do not have permission to import branches."
# #             )

# #         upload = request.FILES.get("file")

# #         if not upload:
# #             raise ValidationError({
# #                 "file": "Upload an Excel file using the file field."
# #             })

# #         if not upload.name.lower().endswith(".xlsx"):
# #             raise ValidationError({
# #                 "file": "Only .xlsx files are supported."
# #             })

# #         if upload.size > 5 * 1024 * 1024:
# #             raise ValidationError({
# #                 "file": "File size must not exceed 5 MB."
# #             })

# #         # Resolve the customer using the existing permission scope.
# #         if user.role in (Role.CUSTOMER, Role.BR_ADMIN):
# #             if not user.customer_id:
# #                 raise ValidationError({
# #                     "customer": "Your account is not linked to a customer."
# #                 })

# #             customer = Customer.objects.get(pk=user.customer_id)

# #         else:
# #             customer_id = request.data.get("customer_id")

# #             if not customer_id:
# #                 raise ValidationError({
# #                     "customer_id": "Select a customer before importing."
# #                 })

# #             try:
# #                 customer = Customer.objects.get(
# #                     pk=customer_id,
# #                     organization_id=user.organization_id,
# #                 )
# #             except Customer.DoesNotExist:
# #                 raise ValidationError({
# #                     "customer_id": "Invalid customer for your organization."
# #                 })

# #         # Read workbook and validate its headers.
# #         try:
# #             workbook = load_workbook(
# #                 upload,
# #                 read_only=True,
# #                 data_only=True,
# #             )

# #             worksheet = workbook.active

# #             raw_headers = next(
# #                 worksheet.iter_rows(
# #                     min_row=1,
# #                     max_row=1,
# #                     values_only=True,
# #                 ),
# #                 None,
# #             )

# #             if not raw_headers:
# #                 raise ValueError("The Excel sheet is empty.")

# #             header_map = build_header_map(
# #                 raw_headers,
# #                 customer,
# #             )

# #             data_rows = list(
# #                 worksheet.iter_rows(
# #                     min_row=2,
# #                     values_only=True,
# #                 )
# #             )

# #             if not data_rows:
# #                 raise ValueError(
# #                     "The Excel file contains headers but no branch rows."
# #                 )

# #         except Exception as exc:
# #             raise ValidationError({"file": str(exc)})

# #         finally:
# #             if "workbook" in locals():
# #                 workbook.close()

# #         errors = []
# #         prepared = []
# #         seen_codes = set()
# #         seen_branch_names = set()

# #         for excel_row, row in enumerate(data_rows, start=2):
# #             if not any(
# #                 value is not None and str(value).strip()
# #                 for value in row
# #             ):
# #                 continue

# #             row_errors = []

# #             branch_name = clean_value(
# #                 get_cell(row, header_map, "BRANCH_NAME")
# #             )

# #             branch_code = clean_value(
# #                 get_cell(row, header_map, "BRANCH_CODE")
# #             ).upper()

# #             if not branch_name:
# #                 row_errors.append("BRANCH_NAME is required.")

# #             elif len(branch_name) > 255:
# #                 row_errors.append(
# #                     "BRANCH_NAME cannot exceed 255 characters."
# #                 )

# #             if not branch_code:
# #                 row_errors.append("BRANCH_CODE is required.")

# #             elif len(branch_code) > 50:
# #                 row_errors.append(
# #                     "BRANCH_CODE cannot exceed 50 characters."
# #                 )

# #             elif branch_code in seen_codes:
# #                 row_errors.append(
# #                     "Duplicate BRANCH_CODE in this Excel file."
# #                 )

# #             else:
# #                 seen_codes.add(branch_code)

# #             if branch_code and Branch.objects.filter(
# #                 code=branch_code
# #             ).exists():
# #                 row_errors.append(
# #                     f"BRANCH_CODE '{branch_code}' already exists."
# #                 )

# #             payload = {
# #                 "customer": customer.pk,
# #                 "name": branch_name,
# #                 "code": branch_code,
# #             }

# #             # Resolve existing hierarchy records.
# #             try:
# #                 if customer.hierarchy_type == "GEOGRAPHICAL":
# #                     parent_data = resolve_geographical_parent(
# #                         customer,
# #                         row,
# #                         header_map,
# #                     )

# #                 elif customer.hierarchy_type == "ZONAL":
# #                     parent_data, zone = resolve_zonal_parent(
# #                         customer,
# #                         row,
# #                         header_map,
# #                     )

# #                     payload.update(parent_data)

# #                     # Only direct Zone -> Branch requires this
# #                     # additional geography-mode validation.
# #                     if "zone" in parent_data:
# #                         resolve_zonal_geography(
# #                             customer,
# #                             zone,
# #                             row,
# #                             header_map,
# #                             payload,
# #                         )

# #                 else:
# #                     raise ValueError(
# #                         "Unsupported customer hierarchy type."
# #                     )

# #                 payload.update(parent_data)

# #             except Exception as exc:
# #                 row_errors.append(str(exc))

# #             # Validate common optional fields.
# #             row_errors.extend(
# #                 validate_common_fields(
# #                     row,
# #                     header_map,
# #                     payload,
# #                 )
# #             )

# #             # Check duplicate branch name under the same parent.
# #             parent_fields = (
# #                 "city",
# #                 "taluka",
# #                 "zone",
# #                 "circle",
# #                 "region",
# #                 "division",
# #             )

# #             parent_key = None

# #             for field in parent_fields:
# #                 if payload.get(field):
# #                     parent_key = (field, str(payload[field]))
# #                     break

# #             if branch_name and parent_key:
# #                 duplicate_key = (
# #                     parent_key[0],
# #                     parent_key[1],
# #                     branch_name.strip().casefold(),
# #                 )

# #                 if duplicate_key in seen_branch_names:
# #                     row_errors.append(
# #                         "Duplicate BRANCH_NAME under the same parent in this Excel file."
# #                     )
# #                 else:
# #                     seen_branch_names.add(duplicate_key)

# #             if not row_errors:
# #                 serializer = BranchSerializer(data=payload)

# #                 if not serializer.is_valid():
# #                     for field, messages in serializer.errors.items():
# #                         for message in messages:
# #                             row_errors.append(
# #                                 f"{field}: {message}"
# #                             )
# #                 else:
# #                     prepared.append(serializer)

# #             for message in row_errors:
# #                 errors.append({
# #                     "row": excel_row,
# #                     "column": "Row Validation",
# #                     "message": message,
# #                 })

# #         # Do not save even one branch if any row is invalid.
# #         if errors:
# #             return Response(
# #                 {
# #                     "status": "validation_failed",
# #                     "message": (
# #                         "Excel validation failed. "
# #                         "No branches were saved."
# #                     ),
# #                     "error_count": len(errors),
# #                     "errors": errors,
# #                 },
# #                 status=status.HTTP_400_BAD_REQUEST,
# #             )

# #         if not prepared:
# #             raise ValidationError({
# #                 "file": "No valid branch rows were available to import."
# #             })

# #         # Save only Branch records. Parent hierarchy records already exist.
# #         created = []

# #         try:
# #             with transaction.atomic():
# #                 codes = [
# #                     serializer.validated_data["code"]
# #                     for serializer in prepared
# #                 ]

# #                 if Branch.objects.filter(code__in=codes).exists():
# #                     raise ValidationError({
# #                         "branch_code": (
# #                             "A branch code was created during validation. "
# #                             "Please upload the file again."
# #                         )
# #                     })

# #                 for serializer in prepared:
# #                     created.append(serializer.save())

# #         except ValidationError:
# #             raise

# #         except IntegrityError:
# #             raise ValidationError({
# #                 "import": (
# #                     "Import was rolled back because a duplicate branch "
# #                     "or database constraint was detected. No branches "
# #                     "were saved."
# #                 )
# #             })

# #         except Exception as exc:
# #             raise ValidationError({
# #                 "import": (
# #                     f"Import was rolled back. No branches were saved. "
# #                     f"Details: {exc}"
# #                 )
# #             })

# #         return Response(
# #             {
# #                 "status": "success",
# #                 "message": (
# #                     f"Successfully imported {len(created)} branches."
# #                 ),
# #                 "imported_count": len(created),
# #                 "customer": customer.company,
# #                 "hierarchy_type": customer.hierarchy_type,
# #             },
# #             status=status.HTTP_201_CREATED,
# #         )



# import re
# from decimal import Decimal, InvalidOperation

# from django.db import transaction, IntegrityError
# from rest_framework import permissions, status
# from rest_framework.exceptions import PermissionDenied, ValidationError
# from rest_framework.response import Response
# from rest_framework.views import APIView
# from openpyxl import load_workbook

# from account.models import (
#     Customer,
#     Role,
#     Branch,
#     State,
#     District,
#     Taluka,
#     City,
#     Zone,
#     Circle,
#     Region,
#     Division,
# )
# from account.serializers import BranchSerializer


# COMMON_OPTIONAL_HEADERS = {
#     "IFSC_CODE",
#     "ADDRESS",
#     "PINCODE",
#     "LATITUDE",
#     "LONGITUDE",
#     "IS_ACTIVE",
# }

# ZONAL_GEO_HEADERS = {
#     "GEOGRAPHIC_STATE",
#     "GEOGRAPHIC_CITY",
# }


# def normalize_header(value):
#     return (
#         str(value or "")
#         .strip()
#         .upper()
#         .replace(" ", "_")
#         .replace("-", "_")
#     )


# def clean_value(value):
#     if value is None:
#         return ""
#     return str(value).strip()


# def get_cell(row, header_map, key):
#     index = header_map.get(key)
#     if index is None or index >= len(row):
#         return None
#     return row[index]


# def get_unique_record(queryset, name, level):
#     """
#     Find exactly one existing parent record.
#     This function never creates hierarchy records.
#     """
#     if not name:
#         raise ValueError(f"{level.upper()} is required.")

#     matches = queryset.filter(name__iexact=name)

#     count = matches.count()

#     if count == 0:
#         raise ValueError(
#             f"{level.title()} '{name}' does not exist in the selected customer's hierarchy."
#         )

#     if count > 1:
#         raise ValueError(
#             f"Multiple {level.title()} records named '{name}' were found. "
#             "Use a unique parent name."
#         )

#     return matches.first()


# def parse_boolean(value):
#     if value is None or clean_value(value) == "":
#         return True

#     value = clean_value(value).lower()

#     if value in {"true", "1", "yes", "active"}:
#         return True

#     if value in {"false", "0", "no", "inactive"}:
#         return False

#     raise ValueError("IS_ACTIVE must be TRUE or FALSE.")


# def validate_common_fields(row, header_map, payload):
#     errors = []

#     ifsc = clean_value(get_cell(row, header_map, "IFSC_CODE")).upper()

#     if ifsc and not re.fullmatch(r"[A-Z0-9]{11}", ifsc):
#         errors.append("IFSC_CODE must contain exactly 11 alphanumeric characters.")

#     pincode = clean_value(get_cell(row, header_map, "PINCODE"))

#     if pincode and not re.fullmatch(r"\d{6}", pincode):
#         errors.append("PINCODE must contain exactly 6 digits.")

#     payload["ifsc_code"] = ifsc
#     payload["pincode"] = pincode
#     payload["address"] = clean_value(
#         get_cell(row, header_map, "ADDRESS")
#     )

#     try:
#         payload["is_active"] = parse_boolean(
#             get_cell(row, header_map, "IS_ACTIVE")
#         )
#     except ValueError as exc:
#         errors.append(str(exc))

#     for key, minimum, maximum in (
#         ("LATITUDE", -90, 90),
#         ("LONGITUDE", -180, 180),
#     ):
#         raw = clean_value(get_cell(row, header_map, key))

#         if raw:
#             try:
#                 number = Decimal(raw)

#                 if (
#                     not number.is_finite()
#                     or number < minimum
#                     or number > maximum
#                 ):
#                     raise ValueError

#                 payload[key.lower()] = str(number)

#             except (InvalidOperation, ValueError):
#                 errors.append(
#                     f"{key} must be a valid number between "
#                     f"{minimum} and {maximum}."
#                 )

#     return errors


# def get_zonal_levels(customer):
#     config = customer.zonal_hierarchy_config or {}
#     levels = config.get("levels", [])

#     if not isinstance(levels, list) or "branch" not in levels:
#         raise ValueError(
#             "The customer's zonal hierarchy configuration is invalid."
#         )

#     branch_index = levels.index("branch")
#     administrative_levels = levels[:branch_index]

#     supported = {"zone", "circle", "region", "division"}

#     if (
#         not administrative_levels
#         or administrative_levels[0] != "zone"
#         or any(level not in supported for level in administrative_levels)
#     ):
#         raise ValueError(
#             "The customer's configured administrative hierarchy is invalid."
#         )

#     return administrative_levels, config.get("labels", {})


# def build_header_map(raw_headers, customer):
#     """
#     Convert customer-specific Excel labels into canonical internal names.
#     Example: a configured label 'Area' can map to the internal 'zone' level.
#     """
#     if customer.hierarchy_type == "GEOGRAPHICAL":
#         required = {
#             "BRANCH_NAME",
#             "BRANCH_CODE",
#             "STATE",
#             "DISTRICT",
#             "TALUKA",
#         }

#         allowed = required | {"CITY"} | COMMON_OPTIONAL_HEADERS

#         aliases = {}

#     elif customer.hierarchy_type == "ZONAL":
#         levels, labels = get_zonal_levels(customer)

#         required = {
#             "BRANCH_NAME",
#             "BRANCH_CODE",
#         }

#         aliases = {}

#         for level in levels:
#             canonical = level.upper()
#             display = normalize_header(labels.get(level, level))

#             aliases[canonical] = canonical
#             aliases[display] = canonical
#             required.add(canonical)

#         allowed = required | COMMON_OPTIONAL_HEADERS | ZONAL_GEO_HEADERS

#     else:
#         raise ValueError("Customer hierarchy type is not configured.")

#     normalized_headers = [
#         normalize_header(header) for header in raw_headers
#     ]

#     if len(normalized_headers) != len(set(normalized_headers)):
#         raise ValueError(
#             "Duplicate Excel column headers found."
#         )

#     header_map = {}

#     for index, header in enumerate(normalized_headers):
#         if not header:
#             continue

#         canonical = aliases.get(header, header)

#         if canonical in header_map:
#             raise ValueError(
#                 f"Duplicate column for '{canonical}'. "
#                 "Use only one version of each column header."
#             )

#         header_map[canonical] = index

#     missing = required - set(header_map)
#     unknown = set(header_map) - allowed

#     if missing or unknown:
#         messages = []

#         if missing:
#             messages.append(
#                 "Missing required columns: " + ", ".join(sorted(missing))
#             )

#         if unknown:
#             messages.append(
#                 "Unsupported columns: " + ", ".join(sorted(unknown))
#             )

#         raise ValueError(" | ".join(messages))

#     return header_map


# def resolve_geographical_parent(customer, row, header_map):
#     """
#     Resolve the existing State -> District -> Taluka -> optional City chain.
#     No geographical hierarchy records are created.
#     """
#     state_name = clean_value(
#         get_cell(row, header_map, "STATE")
#     )
#     district_name = clean_value(
#         get_cell(row, header_map, "DISTRICT")
#     )
#     taluka_name = clean_value(
#         get_cell(row, header_map, "TALUKA")
#     )
#     city_name = clean_value(
#         get_cell(row, header_map, "CITY")
#     )

#     state = get_unique_record(
#         State.objects.filter(customer=customer),
#         state_name,
#         "state",
#     )

#     district = get_unique_record(
#         District.objects.filter(state=state),
#         district_name,
#         "district",
#     )

#     taluka = get_unique_record(
#         Taluka.objects.filter(district=district),
#         taluka_name,
#         "taluka",
#     )

#     if city_name:
#         city = get_unique_record(
#             City.objects.filter(taluka=taluka),
#             city_name,
#             "city",
#         )

#         return {"city": city.pk}

#     # City is optional. If blank, Branch is directly under Taluka.
#     return {"taluka": taluka.pk}


# def resolve_zonal_parent(customer, row, header_map):
#     """
#     Resolve the existing configured zonal chain.

#     Examples:
#     Zone -> Branch
#     Zone -> Circle -> Branch
#     Zone -> Circle -> Region -> Branch
#     Zone -> Circle -> Region -> Division -> Branch

#     Every child is looked up under its resolved parent.
#     """
#     levels, labels = get_zonal_levels(customer)

#     resolved = {}
#     zone = None
#     circle = None
#     region = None
#     division = None

#     for level in levels:
#         name = clean_value(
#             get_cell(row, header_map, level.upper())
#         )

#         if level == "zone":
#             zone = get_unique_record(
#                 Zone.objects.filter(customer=customer),
#                 name,
#                 "zone",
#             )

#         elif level == "circle":
#             if zone is None:
#                 raise ValueError("Zone must be resolved before Circle.")

#             circle = get_unique_record(
#                 Circle.objects.filter(zone=zone),
#                 name,
#                 "circle",
#             )

#         elif level == "region":
#             if circle is not None:
#                 region_queryset = Region.objects.filter(circle=circle)
#             elif zone is not None:
#                 region_queryset = Region.objects.filter(
#                     zone=zone,
#                     circle__isnull=True,
#                 )
#             else:
#                 raise ValueError("Region has no resolved parent.")

#             region = get_unique_record(
#                 region_queryset,
#                 name,
#                 "region",
#             )

#         elif level == "division":
#             if region is None:
#                 raise ValueError("Division requires a resolved Region.")

#             division = get_unique_record(
#                 Division.objects.filter(region=region),
#                 name,
#                 "division",
#             )

#         resolved[level] = name

#     direct_parent = levels[-1]

#     payload_parent = {
#         "zone": zone,
#         "circle": circle,
#         "region": region,
#         "division": division,
#     }.get(direct_parent)

#     if payload_parent is None:
#         raise ValueError(
#             f"Could not resolve the configured Branch parent: {direct_parent}."
#         )

#     return {
#         direct_parent: payload_parent.pk
#     }, zone


# def resolve_zonal_geography(customer, zone, row, header_map, payload):
#     """
#     Preserve the existing Zone geography-mode validation.
#     """
#     state_name = clean_value(
#         get_cell(row, header_map, "GEOGRAPHIC_STATE")
#     )

#     city_name = clean_value(
#         get_cell(row, header_map, "GEOGRAPHIC_CITY")
#     )

#     state = None
#     city = None

#     if state_name:
#         state = get_unique_record(
#             State.objects.filter(customer=customer),
#             state_name,
#             "geographic state",
#         )

#     if city_name:
#         city_queryset = City.objects.filter(
#             taluka__district__state__customer=customer
#         )

#         if state:
#             city_queryset = city_queryset.filter(
#                 taluka__district__state=state
#             )

#         city = get_unique_record(
#             city_queryset,
#             city_name,
#             "geographic city",
#         )

#         actual_state = city.taluka.district.state

#         if state and actual_state.pk != state.pk:
#             raise ValueError(
#                 "GEOGRAPHIC_CITY does not belong to GEOGRAPHIC_STATE."
#             )

#         state = actual_state

#     if zone.geography_mode == "STATE" and state is None:
#         raise ValueError(
#             "This Zone requires GEOGRAPHIC_STATE."
#         )

#     if zone.geography_mode == "CITY" and city is None:
#         raise ValueError(
#             "This Zone requires GEOGRAPHIC_CITY."
#         )

#     if state:
#         payload["geographic_state"] = state.pk

#     if city:
#         payload["geographic_city"] = city.pk


# class BranchExcelImportView(APIView):
#     permission_classes = [permissions.IsAuthenticated]

#     def post(self, request):
#         user = request.user

#         if user.role not in (
#             Role.CUSTOMER,
#             Role.ORG_SUPER_ADMIN,
#             Role.BR_ADMIN,
#         ):
#             raise PermissionDenied(
#                 "You do not have permission to import branches."
#             )

#         upload = request.FILES.get("file")

#         if not upload:
#             raise ValidationError({
#                 "file": "Upload an Excel file using the file field."
#             })

#         if not upload.name.lower().endswith(".xlsx"):
#             raise ValidationError({
#                 "file": "Only .xlsx files are supported."
#             })

#         if upload.size > 5 * 1024 * 1024:
#             raise ValidationError({
#                 "file": "File size must not exceed 5 MB."
#             })

#         # Resolve the customer using the existing permission scope.
#         if user.role in (Role.CUSTOMER, Role.BR_ADMIN):
#             if not user.customer_id:
#                 raise ValidationError({
#                     "customer": "Your account is not linked to a customer."
#                 })

#             customer = Customer.objects.get(pk=user.customer_id)

#         else:
#             customer_id = request.data.get("customer_id")

#             if not customer_id:
#                 raise ValidationError({
#                     "customer_id": "Select a customer before importing."
#                 })

#             try:
#                 customer = Customer.objects.get(
#                     pk=customer_id,
#                     organization_id=user.organization_id,
#                 )
#             except Customer.DoesNotExist:
#                 raise ValidationError({
#                     "customer_id": "Invalid customer for your organization."
#                 })

#         # Read workbook and validate its headers.
#         try:
#             workbook = load_workbook(
#                 upload,
#                 read_only=True,
#                 data_only=True,
#             )

#             worksheet = workbook.active

#             raw_headers = next(
#                 worksheet.iter_rows(
#                     min_row=1,
#                     max_row=1,
#                     values_only=True,
#                 ),
#                 None,
#             )

#             if not raw_headers:
#                 raise ValueError("The Excel sheet is empty.")

#             header_map = build_header_map(
#                 raw_headers,
#                 customer,
#             )

#             data_rows = list(
#                 worksheet.iter_rows(
#                     min_row=2,
#                     values_only=True,
#                 )
#             )

#             if not data_rows:
#                 raise ValueError(
#                     "The Excel file contains headers but no branch rows."
#                 )

#         except Exception as exc:
#             raise ValidationError({"file": str(exc)})

#         finally:
#             if "workbook" in locals():
#                 workbook.close()

#         errors = []
#         prepared = []
#         seen_codes = set()
#         seen_branch_names = set()

#         for excel_row, row in enumerate(data_rows, start=2):
#             if not any(
#                 value is not None and str(value).strip()
#                 for value in row
#             ):
#                 continue

#             row_errors = []

#             branch_name = clean_value(
#                 get_cell(row, header_map, "BRANCH_NAME")
#             )

#             branch_code = clean_value(
#                 get_cell(row, header_map, "BRANCH_CODE")
#             ).upper()

#             if not branch_name:
#                 row_errors.append("BRANCH_NAME is required.")

#             elif len(branch_name) > 255:
#                 row_errors.append(
#                     "BRANCH_NAME cannot exceed 255 characters."
#                 )

#             if not branch_code:
#                 row_errors.append("BRANCH_CODE is required.")

#             elif len(branch_code) > 50:
#                 row_errors.append(
#                     "BRANCH_CODE cannot exceed 50 characters."
#                 )

#             elif branch_code in seen_codes:
#                 row_errors.append(
#                     "Duplicate BRANCH_CODE in this Excel file."
#                 )

#             else:
#                 seen_codes.add(branch_code)

#             if branch_code and Branch.objects.filter(
#                 code=branch_code
#             ).exists():
#                 row_errors.append(
#                     f"BRANCH_CODE '{branch_code}' already exists."
#                 )

#             payload = {
#                 "customer": customer.pk,
#                 "name": branch_name,
#                 "code": branch_code,
#             }

#             # Resolve existing hierarchy records.
#             try:
#                 if customer.hierarchy_type == "GEOGRAPHICAL":
#                     parent_data = resolve_geographical_parent(
#                         customer,
#                         row,
#                         header_map,
#                     )

#                 elif customer.hierarchy_type == "ZONAL":
#                     parent_data, zone = resolve_zonal_parent(
#                         customer,
#                         row,
#                         header_map,
#                     )

#                     payload.update(parent_data)

#                     # Only direct Zone -> Branch requires this
#                     # additional geography-mode validation.
#                     if "zone" in parent_data:
#                         resolve_zonal_geography(
#                             customer,
#                             zone,
#                             row,
#                             header_map,
#                             payload,
#                         )

#                 else:
#                     raise ValueError(
#                         "Unsupported customer hierarchy type."
#                     )

#                 payload.update(parent_data)

#             except Exception as exc:
#                 row_errors.append(str(exc))

#             # Validate common optional fields.
#             row_errors.extend(
#                 validate_common_fields(
#                     row,
#                     header_map,
#                     payload,
#                 )
#             )

#             # Check duplicate branch name under the same parent.
#             parent_fields = (
#                 "city",
#                 "taluka",
#                 "zone",
#                 "circle",
#                 "region",
#                 "division",
#             )

#             parent_key = None

#             for field in parent_fields:
#                 if payload.get(field):
#                     parent_key = (field, str(payload[field]))
#                     break

#             if branch_name and parent_key:
#                 duplicate_key = (
#                     parent_key[0],
#                     parent_key[1],
#                     branch_name.strip().casefold(),
#                 )

#                 if duplicate_key in seen_branch_names:
#                     row_errors.append(
#                         "Duplicate BRANCH_NAME under the same parent in this Excel file."
#                     )
#                 else:
#                     seen_branch_names.add(duplicate_key)

#             if not row_errors:
#                 serializer = BranchSerializer(data=payload)

#                 if not serializer.is_valid():
#                     for field, messages in serializer.errors.items():
#                         for message in messages:
#                             row_errors.append(
#                                 f"{field}: {message}"
#                             )
#                 else:
#                     prepared.append(serializer)

#             for message in row_errors:
#                 errors.append({
#                     "row": excel_row,
#                     "column": "Row Validation",
#                     "message": message,
#                 })

#         # Do not save even one branch if any row is invalid.
#         if errors:
#             return Response(
#                 {
#                     "status": "validation_failed",
#                     "message": (
#                         "Excel validation failed. "
#                         "No branches were saved."
#                     ),
#                     "error_count": len(errors),
#                     "errors": errors,
#                 },
#                 status=status.HTTP_400_BAD_REQUEST,
#             )

#         if not prepared:
#             raise ValidationError({
#                 "file": "No valid branch rows were available to import."
#             })

#         # Save only Branch records. Parent hierarchy records already exist.
#         created = []

#         try:
#             with transaction.atomic():
#                 codes = [
#                     serializer.validated_data["code"]
#                     for serializer in prepared
#                 ]

#                 if Branch.objects.filter(code__in=codes).exists():
#                     raise ValidationError({
#                         "branch_code": (
#                             "A branch code was created during validation. "
#                             "Please upload the file again."
#                         )
#                     })

#                 for serializer in prepared:
#                     created.append(serializer.save())

#         except ValidationError:
#             raise

#         except IntegrityError:
#             raise ValidationError({
#                 "import": (
#                     "Import was rolled back because a duplicate branch "
#                     "or database constraint was detected. No branches "
#                     "were saved."
#                 )
#             })

#         except Exception as exc:
#             raise ValidationError({
#                 "import": (
#                     f"Import was rolled back. No branches were saved. "
#                     f"Details: {exc}"
#                 )
#             })

#         return Response(
#             {
#                 "status": "success",
#                 "message": (
#                     f"Successfully imported {len(created)} branches."
#                 ),
#                 "imported_count": len(created),
#                 "customer": customer.company,
#                 "hierarchy_type": customer.hierarchy_type,
#             },
#             status=status.HTTP_201_CREATED,
#         )





import re
from decimal import Decimal, InvalidOperation

from django.db import transaction, IntegrityError
from rest_framework import permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView
from openpyxl import load_workbook

from account.models import (
    Customer,
    Role,
    Branch,
    State,
    District,
    Taluka,
    City,
    Zone,
    Circle,
    Region,
    Division,
)
from account.serializers import BranchSerializer


COMMON_OPTIONAL_HEADERS = {
    "IFSC_CODE",
    "ADDRESS",
    "PINCODE",
    "LATITUDE",
    "LONGITUDE",
    "IS_ACTIVE",
}

ZONAL_GEO_HEADERS = {
    "GEOGRAPHIC_STATE",
    "GEOGRAPHIC_CITY",
}


def normalize_header(value):
    return (
        str(value or "")
        .strip()
        .upper()
        .replace(" ", "_")
        .replace("-", "_")
    )


def clean_value(value):
    if value is None:
        return ""
    return str(value).strip()


def get_cell(row, header_map, key):
    index = header_map.get(key)
    if index is None or index >= len(row):
        return None
    return row[index]


def get_unique_record(queryset, name, level):
    """
    Find exactly one existing parent record.
    This function never creates hierarchy records.
    """
    if not name:
        raise ValueError(f"{level.upper()} is required.")

    matches = queryset.filter(name__iexact=name)

    count = matches.count()

    if count == 0:
        raise ValueError(
            f"{level.title()} '{name}' does not exist in the selected customer's hierarchy."
        )

    if count > 1:
        raise ValueError(
            f"Multiple {level.title()} records named '{name}' were found. "
            "Use a unique parent name."
        )

    return matches.first()


def parse_boolean(value):
    if value is None or clean_value(value) == "":
        return True

    value = clean_value(value).lower()

    if value in {"true", "1", "yes", "active"}:
        return True

    if value in {"false", "0", "no", "inactive"}:
        return False

    raise ValueError("IS_ACTIVE must be TRUE or FALSE.")


def validate_common_fields(row, header_map, payload):
    errors = []

    ifsc = clean_value(get_cell(row, header_map, "IFSC_CODE")).upper()

    if ifsc and not re.fullmatch(r"[A-Z0-9]{11}", ifsc):
        errors.append("IFSC_CODE must contain exactly 11 alphanumeric characters.")

    pincode = clean_value(get_cell(row, header_map, "PINCODE"))

    if pincode and not re.fullmatch(r"\d{6}", pincode):
        errors.append("PINCODE must contain exactly 6 digits.")

    payload["ifsc_code"] = ifsc
    payload["pincode"] = pincode
    payload["address"] = clean_value(
        get_cell(row, header_map, "ADDRESS")
    )

    try:
        payload["is_active"] = parse_boolean(
            get_cell(row, header_map, "IS_ACTIVE")
        )
    except ValueError as exc:
        errors.append(str(exc))

    for key, minimum, maximum in (
        ("LATITUDE", -90, 90),
        ("LONGITUDE", -180, 180),
    ):
        raw = clean_value(get_cell(row, header_map, key))

        if raw:
            try:
                number = Decimal(raw)

                if (
                    not number.is_finite()
                    or number < minimum
                    or number > maximum
                ):
                    raise ValueError

                payload[key.lower()] = str(number)

            except (InvalidOperation, ValueError):
                errors.append(
                    f"{key} must be a valid number between "
                    f"{minimum} and {maximum}."
                )

    return errors


def get_zonal_levels(customer):
    config = customer.zonal_hierarchy_config or {}
    levels = config.get("levels", [])

    if not isinstance(levels, list) or "branch" not in levels:
        raise ValueError(
            "The customer's zonal hierarchy configuration is invalid."
        )

    branch_index = levels.index("branch")
    administrative_levels = levels[:branch_index]

    supported = {"zone", "circle", "region", "division"}

    if (
        not administrative_levels
        or administrative_levels[0] != "zone"
        or any(level not in supported for level in administrative_levels)
    ):
        raise ValueError(
            "The customer's configured administrative hierarchy is invalid."
        )

    return administrative_levels, config.get("labels", {})


def build_header_map(raw_headers, customer):
    """
    Convert customer-specific Excel labels into canonical internal names.
    Example: a configured label 'Area' can map to the internal 'zone' level.
    """
    if customer.hierarchy_type == "GEOGRAPHICAL":
        required = {
            "BRANCH_NAME",
            "BRANCH_CODE",
            "STATE",
            "DISTRICT",
            "TALUKA",
        }

        allowed = required | {"CITY"} | COMMON_OPTIONAL_HEADERS

        aliases = {}

    elif customer.hierarchy_type == "ZONAL":
        levels, labels = get_zonal_levels(customer)

        required = {
            "BRANCH_NAME",
            "BRANCH_CODE",
        }

        aliases = {}

        for level in levels:
            canonical = level.upper()
            display = normalize_header(labels.get(level, level))

            aliases[canonical] = canonical
            aliases[display] = canonical
            required.add(canonical)

        allowed = required | COMMON_OPTIONAL_HEADERS | ZONAL_GEO_HEADERS

    else:
        raise ValueError("Customer hierarchy type is not configured.")

    normalized_headers = [
        normalize_header(header) for header in raw_headers
    ]

    if len(normalized_headers) != len(set(normalized_headers)):
        raise ValueError(
            "Duplicate Excel column headers found."
        )

    header_map = {}

    for index, header in enumerate(normalized_headers):
        if not header:
            continue

        canonical = aliases.get(header, header)

        if canonical in header_map:
            raise ValueError(
                f"Duplicate column for '{canonical}'. "
                "Use only one version of each column header."
            )

        header_map[canonical] = index

    missing = required - set(header_map)
    unknown = set(header_map) - allowed

    if missing or unknown:
        messages = []

        if missing:
            messages.append(
                "Missing required columns: " + ", ".join(sorted(missing))
            )

        if unknown:
            messages.append(
                "Unsupported columns: " + ", ".join(sorted(unknown))
            )

        raise ValueError(" | ".join(messages))

    return header_map


def resolve_geographical_parent(customer, row, header_map):
    """
    Resolve the existing State -> District -> Taluka -> optional City chain.
    No geographical hierarchy records are created.
    """
    state_name = clean_value(
        get_cell(row, header_map, "STATE")
    )
    district_name = clean_value(
        get_cell(row, header_map, "DISTRICT")
    )
    taluka_name = clean_value(
        get_cell(row, header_map, "TALUKA")
    )
    city_name = clean_value(
        get_cell(row, header_map, "CITY")
    )

    state = get_unique_record(
        State.objects.filter(customer=customer),
        state_name,
        "state",
    )

    district = get_unique_record(
        District.objects.filter(state=state),
        district_name,
        "district",
    )

    taluka = get_unique_record(
        Taluka.objects.filter(district=district),
        taluka_name,
        "taluka",
    )

    if city_name:
        city = get_unique_record(
            City.objects.filter(taluka=taluka),
            city_name,
            "city",
        )

        return {"city": city.pk}

    # City is optional. If blank, Branch is directly under Taluka.
    return {"taluka": taluka.pk}


def resolve_zonal_parent(customer, row, header_map):
    """
    Resolve the existing configured zonal chain.

    Examples:
    Zone -> Branch
    Zone -> Circle -> Branch
    Zone -> Circle -> Region -> Branch
    Zone -> Circle -> Region -> Division -> Branch

    Every child is looked up under its resolved parent.
    """
    levels, labels = get_zonal_levels(customer)

    resolved = {}
    zone = None
    circle = None
    region = None
    division = None

    for level in levels:
        name = clean_value(
            get_cell(row, header_map, level.upper())
        )

        if level == "zone":
            zone = get_unique_record(
                Zone.objects.filter(customer=customer),
                name,
                "zone",
            )

        elif level == "circle":
            if zone is None:
                raise ValueError("Zone must be resolved before Circle.")

            circle = get_unique_record(
                Circle.objects.filter(zone=zone),
                name,
                "circle",
            )

        elif level == "region":
            if circle is not None:
                region_queryset = Region.objects.filter(circle=circle)
            elif zone is not None:
                region_queryset = Region.objects.filter(
                    zone=zone,
                    circle__isnull=True,
                )
            else:
                raise ValueError("Region has no resolved parent.")

            region = get_unique_record(
                region_queryset,
                name,
                "region",
            )

        elif level == "division":
            if region is None:
                raise ValueError("Division requires a resolved Region.")

            division = get_unique_record(
                Division.objects.filter(region=region),
                name,
                "division",
            )

        resolved[level] = name

    direct_parent = levels[-1]

    payload_parent = {
        "zone": zone,
        "circle": circle,
        "region": region,
        "division": division,
    }.get(direct_parent)

    if payload_parent is None:
        raise ValueError(
            f"Could not resolve the configured Branch parent: {direct_parent}."
        )

    return {
        direct_parent: payload_parent.pk
    }, zone


def resolve_zonal_geography(customer, zone, row, header_map, payload):
    """
    Preserve the existing Zone geography-mode validation.
    """
    state_name = clean_value(
        get_cell(row, header_map, "GEOGRAPHIC_STATE")
    )

    city_name = clean_value(
        get_cell(row, header_map, "GEOGRAPHIC_CITY")
    )

    state = None
    city = None

    if state_name:
        state = get_unique_record(
            State.objects.filter(customer=customer),
            state_name,
            "geographic state",
        )

    if city_name:
        city_queryset = City.objects.filter(
            taluka__district__state__customer=customer
        )

        if state:
            city_queryset = city_queryset.filter(
                taluka__district__state=state
            )

        city = get_unique_record(
            city_queryset,
            city_name,
            "geographic city",
        )

        actual_state = city.taluka.district.state

        if state and actual_state.pk != state.pk:
            raise ValueError(
                "GEOGRAPHIC_CITY does not belong to GEOGRAPHIC_STATE."
            )

        state = actual_state

    if zone.geography_mode == "STATE" and state is None:
        raise ValueError(
            "This Zone requires GEOGRAPHIC_STATE."
        )

    if zone.geography_mode == "CITY" and city is None:
        raise ValueError(
            "This Zone requires GEOGRAPHIC_CITY."
        )

    if state:
        payload["geographic_state"] = state.pk

    if city:
        payload["geographic_city"] = city.pk


class BranchExcelImportView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user = request.user

        if user.role not in (
            Role.CUSTOMER,
            Role.ORG_SUPER_ADMIN,
            Role.BR_ADMIN,
        ):
            raise PermissionDenied(
                "You do not have permission to import branches."
            )

        upload = request.FILES.get("file")

        if not upload:
            raise ValidationError({
                "file": "Upload an Excel file using the file field."
            })

        if not upload.name.lower().endswith(".xlsx"):
            raise ValidationError({
                "file": "Only .xlsx files are supported."
            })

        if upload.size > 5 * 1024 * 1024:
            raise ValidationError({
                "file": "File size must not exceed 5 MB."
            })

        # Resolve the customer using the existing permission scope.
        if user.role in (Role.CUSTOMER, Role.BR_ADMIN):
            if not user.customer_id:
                raise ValidationError({
                    "customer": "Your account is not linked to a customer."
                })

            customer = Customer.objects.get(pk=user.customer_id)

        else:
            customer_id = request.data.get("customer_id")

            if not customer_id:
                raise ValidationError({
                    "customer_id": "Select a customer before importing."
                })

            try:
                customer = Customer.objects.get(
                    pk=customer_id,
                    organization_id=user.organization_id,
                )
            except Customer.DoesNotExist:
                raise ValidationError({
                    "customer_id": "Invalid customer for your organization."
                })

        # Read workbook and validate its headers.
        try:
            workbook = load_workbook(
                upload,
                read_only=True,
                data_only=True,
            )

            worksheet = workbook.active

            raw_headers = next(
                worksheet.iter_rows(
                    min_row=1,
                    max_row=1,
                    values_only=True,
                ),
                None,
            )

            if not raw_headers:
                raise ValueError("The Excel sheet is empty.")

            header_map = build_header_map(
                raw_headers,
                customer,
            )

            data_rows = list(
                worksheet.iter_rows(
                    min_row=2,
                    values_only=True,
                )
            )

            if not data_rows:
                raise ValueError(
                    "The Excel file contains headers but no branch rows."
                )

        except Exception as exc:
            # Return header/workbook validation in the same structure used by
            # row validation so the frontend can display it in the popup.
            return Response(
                {
                    "status": "validation_failed",
                    "message": "Excel validation failed. No branches were saved.",
                    "error_count": 1,
                    "errors": [{
                        "row": 1,
                        "column": "Excel Headers",
                        "message": str(exc),
                    }],
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        finally:
            if "workbook" in locals():
                workbook.close()

        errors = []
        prepared = []
        seen_codes = set()
        seen_branch_names = set()

        for excel_row, row in enumerate(data_rows, start=2):
            if not any(
                value is not None and str(value).strip()
                for value in row
            ):
                continue

            row_errors = []

            branch_name = clean_value(
                get_cell(row, header_map, "BRANCH_NAME")
            )

            branch_code = clean_value(
                get_cell(row, header_map, "BRANCH_CODE")
            ).upper()

            if not branch_name:
                row_errors.append("BRANCH_NAME is required.")

            elif len(branch_name) > 255:
                row_errors.append(
                    "BRANCH_NAME cannot exceed 255 characters."
                )

            if not branch_code:
                row_errors.append("BRANCH_CODE is required.")

            elif len(branch_code) > 50:
                row_errors.append(
                    "BRANCH_CODE cannot exceed 50 characters."
                )

            elif branch_code in seen_codes:
                row_errors.append(
                    "Duplicate BRANCH_CODE in this Excel file."
                )

            else:
                seen_codes.add(branch_code)

            if branch_code and Branch.objects.filter(
                code=branch_code
            ).exists():
                row_errors.append(
                    f"BRANCH_CODE '{branch_code}' already exists."
                )

            payload = {
                "customer": customer.pk,
                "name": branch_name,
                "code": branch_code,
            }

            # Resolve existing hierarchy records.
            try:
                if customer.hierarchy_type == "GEOGRAPHICAL":
                    parent_data = resolve_geographical_parent(
                        customer,
                        row,
                        header_map,
                    )

                elif customer.hierarchy_type == "ZONAL":
                    parent_data, zone = resolve_zonal_parent(
                        customer,
                        row,
                        header_map,
                    )

                    payload.update(parent_data)

                    # Only direct Zone -> Branch requires this
                    # additional geography-mode validation.
                    if "zone" in parent_data:
                        resolve_zonal_geography(
                            customer,
                            zone,
                            row,
                            header_map,
                            payload,
                        )

                else:
                    raise ValueError(
                        "Unsupported customer hierarchy type."
                    )

                payload.update(parent_data)

            except Exception as exc:
                row_errors.append(str(exc))

            # Validate common optional fields.
            row_errors.extend(
                validate_common_fields(
                    row,
                    header_map,
                    payload,
                )
            )

            # Check duplicate branch name under the same parent.
            parent_fields = (
                "city",
                "taluka",
                "zone",
                "circle",
                "region",
                "division",
            )

            parent_key = None

            for field in parent_fields:
                if payload.get(field):
                    parent_key = (field, str(payload[field]))
                    break

            if branch_name and parent_key:
                duplicate_key = (
                    parent_key[0],
                    parent_key[1],
                    branch_name.strip().casefold(),
                )

                if duplicate_key in seen_branch_names:
                    row_errors.append(
                        "Duplicate BRANCH_NAME under the same parent in this Excel file."
                    )
                else:
                    seen_branch_names.add(duplicate_key)

            if not row_errors:
                serializer = BranchSerializer(data=payload)

                if not serializer.is_valid():
                    for field, messages in serializer.errors.items():
                        for message in messages:
                            row_errors.append(
                                f"{field}: {message}"
                            )
                else:
                    prepared.append(serializer)

            for message in row_errors:
                # Give the popup the most useful Excel column possible.
                # Hierarchy lookup errors mention the configured level name.
                upper_message = str(message).upper()
                column = "Row Validation"
                known_columns = [
                    "BRANCH_NAME", "BRANCH_CODE", "IFSC_CODE",
                    "PINCODE", "LATITUDE", "LONGITUDE", "IS_ACTIVE",
                    "ADDRESS", "GEOGRAPHIC_STATE", "GEOGRAPHIC_CITY",
                ]
                configured_levels = (
                    get_zonal_levels(customer)[0]
                    if customer.hierarchy_type == "ZONAL" else
                    ["state", "district", "taluka", "city"]
                )
                known_columns.extend(level.upper() for level in configured_levels)
                for candidate in known_columns:
                    if candidate in upper_message:
                        column = candidate
                        break
                errors.append({
                    "row": excel_row,
                    "column": column,
                    "message": message,
                })

        # Do not save even one branch if any row is invalid.
        if errors:
            return Response(
                {
                    "status": "validation_failed",
                    "message": (
                        "Excel validation failed. "
                        "No branches were saved."
                    ),
                    "error_count": len(errors),
                    "errors": errors,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not prepared:
            raise ValidationError({
                "file": "No valid branch rows were available to import."
            })

        # Save only Branch records. Parent hierarchy records already exist.
        created = []

        try:
            with transaction.atomic():
                codes = [
                    serializer.validated_data["code"]
                    for serializer in prepared
                ]

                if Branch.objects.filter(code__in=codes).exists():
                    raise ValidationError({
                        "branch_code": (
                            "A branch code was created during validation. "
                            "Please upload the file again."
                        )
                    })

                for serializer in prepared:
                    created.append(serializer.save())

        except ValidationError:
            raise

        except IntegrityError:
            raise ValidationError({
                "import": (
                    "Import was rolled back because a duplicate branch "
                    "or database constraint was detected. No branches "
                    "were saved."
                )
            })

        except Exception as exc:
            raise ValidationError({
                "import": (
                    f"Import was rolled back. No branches were saved. "
                    f"Details: {exc}"
                )
            })

        return Response(
            {
                "status": "success",
                "message": (
                    f"Successfully imported {len(created)} branches."
                ),
                "imported_count": len(created),
                "customer": customer.company,
                "hierarchy_type": customer.hierarchy_type,
            },
            status=status.HTTP_201_CREATED,
        )

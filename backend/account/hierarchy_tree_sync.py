# """
# account/hierarchy_tree_sync.py

# Keeps the location trees (data/locationData_geographical.json and
# data/locationData_zonal.json) in step with the database.

# The hierarchy filter, the "existing branch" picker on the Sites page and the
# ownership / visibility rules all read those JSON trees, while sites, branches
# and floors are saved in the database.  Whenever a branch or site is created we
# call `sync_branch_to_tree()` so the new branch (and its floors) appear under
# the right State/District/Taluka/City (or Zone/Circle/Region/Division) node
# straight away.

# Node ids use the database `code` of each object, which is what the
# site-creation API already accepts (it resolves a UUID *or* a code).  Existing
# tree nodes are matched by name (case-insensitive) and never renamed or
# removed, so nothing that already works is changed.
# """
# import threading

# from .models import HierarchyType, get_branch_zone_id

# _lock = threading.RLock()

# GEO_CHAIN = (
#     ("state", "districts"),
#     ("district", "talukas"),
#     ("taluka", "cities"),
#     ("city", "branches"),
# )
# ZONAL_CHAIN = (
#     ("zone", "circles"),
#     ("circle", "regions"),
#     ("region", "divisions"),
#     ("division", "branches"),
# )


# def _norm(value):
#     return " ".join(str(value or "").split()).casefold()


# def _views():
#     from . import views          # late import: views imports this module
#     return views


# def _path_objects(branch):
#     """Return the customer's configured visible path to a branch parent."""
#     if getattr(branch, "taluka_id", None):
#         taluka = branch.taluka
#         district = taluka.district
#         state = district.state
#         chain = (("state", "districts"), ("district", "talukas"), ("taluka", "branches"))
#         return HierarchyType.GEOGRAPHICAL, chain, [("state", state), ("district", district), ("taluka", taluka)]
#     if branch.city_id:
#         city = branch.city
#         taluka = city.taluka
#         district = taluka.district
#         state = district.state
#         return HierarchyType.GEOGRAPHICAL, GEO_CHAIN, [
#             ("state", state), ("district", district), ("taluka", taluka), ("city", city),
#         ]

#     customer = branch.customer
#     zone_id = get_branch_zone_id(branch)
#     if not zone_id:
#         return None, None, None
#     from .models import Zone
#     zone = Zone.objects.get(pk=zone_id)
#     levels = (zone.hierarchy_config or customer.zonal_hierarchy_config or {}).get("levels", ["zone", "circle", "branch", "floor"])
#     include_circle = "circle" in levels

#     if branch.zone_id:
#         return HierarchyType.ZONAL, (("zone", "branches"),), [("zone", zone)]

#     if branch.circle_id:
#         circle = branch.circle
#         return HierarchyType.ZONAL, (("zone", "circles"), ("circle", "branches")), [("zone", zone), ("circle", circle)]

#     if branch.region_id:
#         region = branch.region
#         if include_circle and region.circle_id:
#             circle = region.circle
#             return HierarchyType.ZONAL, (("zone", "circles"), ("circle", "regions"), ("region", "branches")), [
#                 ("zone", zone), ("circle", circle), ("region", region),
#             ]
#         return HierarchyType.ZONAL, (("zone", "regions"), ("region", "branches")), [("zone", zone), ("region", region)]

#     if branch.division_id:
#         division = branch.division
#         region = division.region
#         if include_circle and region.circle_id:
#             circle = region.circle
#             return HierarchyType.ZONAL, ZONAL_CHAIN, [
#                 ("zone", zone), ("circle", circle), ("region", region), ("division", division),
#             ]
#         return HierarchyType.ZONAL, (("zone", "regions"), ("region", "divisions"), ("division", "branches")), [
#             ("zone", zone), ("region", region), ("division", division),
#         ]
#     return None, None, None


# def _root_list(tree, hierarchy):
#     """
#     The list that holds the top-level State / Zone nodes.  Supports a tree that
#     starts directly with states/zones (what the Sites page writes) and one that
#     is wrapped in a country node.
#     """
#     key = "states" if hierarchy == HierarchyType.GEOGRAPHICAL else "zones"
#     holders = [n for n in tree if isinstance(n, dict) and isinstance(n.get(key), list)]
#     if holders:
#         india = next(
#             (n for n in holders if _norm(n.get("country_name")) == "india"),
#             holders[0],
#         )
#         return india[key]
#     return tree


# def _find_or_create(nodes, level, name, code, child_key):
#     for node in nodes:
#         if _norm(node.get(f"{level}_name")) == _norm(name):
#             node.setdefault(child_key, [])
#             return node
#     node = {f"{level}_id": code, f"{level}_name": name, child_key: []}
#     nodes.append(node)
#     return node


# def _ensure_branch_node(parent_list, branch):
#     customer_id = branch.customer_id

#     # 1) exact: this very branch (id == DB code)
#     for node in parent_list:
#         if str(node.get("branch_id", "")) == str(branch.code):
#             return node, False

#     # 2) same name, not owned by a different customer
#     for node in parent_list:
#         if _norm(node.get("branch_name")) == _norm(branch.name) and \
#                 node.get("customer_id") in (None, "", customer_id):
#             return node, False

#     node = {
#         "branch_id": branch.code,
#         "branch_name": branch.name,
#         "address": getattr(branch, "address", ""),
#         "pincode": getattr(branch, "pincode", ""),
#         "floors": [],
#         "sites": [],
#     }
#     parent_list.append(node)
#     return node, True


# def sync_branch_to_tree(branch):
#     """
#     Make sure `branch` (and all its floors) exist in the right location tree.
#     Returns True if the tree file was changed.  Never raises: a problem here
#     must not undo a branch / site that was already saved in the database.
#     """
#     try:
#         return _sync_branch_to_tree(branch)
#     except Exception:
#         import logging
#         logging.getLogger(__name__).exception(
#             "Could not sync branch %s into the location tree", getattr(branch, "pk", None)
#         )
#         return False


# def _sync_branch_to_tree(branch):
#     hierarchy, chain, path = _path_objects(branch)
#     if hierarchy is None or hierarchy == HierarchyType.ZONAL:
#         # Zonal hierarchy is authoritative in customer-scoped database rows.
#         # Do not mirror it into locationData_zonal.json.
#         return False

#     v = _views()
#     location_file = v.GEOGRAPHICAL_LOCATION_FILE if hierarchy == HierarchyType.GEOGRAPHICAL \
#         else v.ZONAL_LOCATION_FILE

#     with _lock:
#         tree = v.load_location_tree(location_file)
#         changed = False

#         nodes = _root_list(tree, hierarchy)
#         node = None
#         for (level, child_key), (_, obj) in zip(chain, path):
#             before = len(nodes)
#             node = _find_or_create(nodes, level, obj.name, obj.code, child_key)
#             changed = changed or len(nodes) != before
#             nodes = node[child_key]

#         # `nodes` is now the list of branches under the last path node
#         branch_node, created = _ensure_branch_node(nodes, branch)
#         changed = changed or created

#         # Visibility rules read the State/Zone (etc.) straight off the branch
#         # node, so stamp the full path on it (only filling what is missing).
#         path_fields = {"hierarchy_type": hierarchy, "branch_id": branch.code, "branch_name": branch.name}
#         for level, obj in path:
#             path_fields[f"{level}_id"] = obj.code
#             path_fields[f"{level}_name"] = obj.name
#         for key, value in path_fields.items():
#             if branch_node.get(key) in (None, ""):
#                 branch_node[key] = value
#                 changed = True
#         for key, value in (("address", getattr(branch, "address", "")), ("pincode", getattr(branch, "pincode", ""))):
#             if value and branch_node.get(key) != value:
#                 branch_node[key] = value
#                 changed = True

#         if branch.customer_id and branch_node.get("customer_id") in (None, ""):
#             branch_node["customer_id"] = branch.customer_id
#             changed = True
#         for key in ("admin_ids", "engineer_ids"):
#             if key not in branch_node:
#                 branch_node[key] = []
#                 changed = True
#         if not isinstance(branch_node.get("floors"), list):
#             branch_node["floors"] = []
#             changed = True
#         if not isinstance(branch_node.get("sites"), list):
#             branch_node["sites"] = []
#             changed = True

#         for floor in branch.floors.all().order_by("created_at", "name"):
#             existing = next(
#                 (f for f in branch_node["floors"]
#                  if str(f.get("floor_id", "")) == str(floor.code)
#                  or _norm(f.get("floor_name")) == _norm(floor.name)),
#                 None,
#             )
#             if existing is None:
#                 branch_node["floors"].append({
#                     "floor_id": floor.code,
#                     "floor_name": floor.name,
#                     "building_id": floor.building.code if getattr(floor, "building_id", None) else None,
#                     "building_name": floor.building.name if getattr(floor, "building_id", None) else None,
#                     "rooms": [
#                         {"room_id": room.code, "room_name": room.name}
#                         for room in floor.rooms.filter(is_active=True).order_by("name")
#                     ],
#                     "sites": [],
#                 })
#                 changed = True

#         if changed:
#             v.save_location_tree(tree, location_file)
#         return changed


# def sync_all_branches_to_trees():
#     """Back-fill every branch in the database. Returns (checked, changed)."""
#     from .models import Branch

#     checked = changed = 0
#     qs = Branch.objects.select_related(
#         "customer", "city__taluka__district__state", "taluka__district__state",
#         "division__region__circle__zone",
#     )
#     for branch in qs:
#         checked += 1
#         if sync_branch_to_tree(branch):
#             changed += 1
#     return checked, changed


# # ----------------------------------------------------------------------
# # Picker tree built from the database
# # ----------------------------------------------------------------------
# def _branch_node(branch):
#     """Serialize a branch, using prefetched physical records when available.

#     Dashboard geographical trees contain many branches. Reading floors,
#     buildings and rooms through related managers for every branch creates an
#     N+1 query pattern, so this helper accepts the `_filter_active_*` lists
#     populated by db_location_tree(). The fallback preserves existing callers.
#     """
#     prefetched_floors = getattr(branch, "_filter_active_floors", None)
#     floors = list(prefetched_floors) if prefetched_floors is not None else list(
#         branch.floors.filter(is_active=True)
#         .select_related("building")
#         .prefetch_related("rooms")
#         .order_by("name")
#     )

#     def floor_node(floor):
#         prefetched_rooms = getattr(floor, "_filter_active_rooms", None)
#         rooms = list(prefetched_rooms) if prefetched_rooms is not None else list(
#             floor.rooms.filter(is_active=True).order_by("name")
#         )
#         return {
#             "floor_id": floor.code,
#             "floor_name": floor.name,
#             "building_id": floor.building.code if floor.building_id else None,
#             "building_name": floor.building.name if floor.building_id else None,
#             "rooms": [
#                 {"room_id": room.code, "room_name": room.name}
#                 for room in rooms
#             ],
#             "devices": [],
#             "sites": [],
#         }

#     prefetched_buildings = getattr(branch, "_filter_active_buildings", None)
#     buildings_qs = prefetched_buildings if prefetched_buildings is not None else (
#         branch.buildings.filter(is_active=True).order_by("name")
#     )
#     buildings = []
#     for building in buildings_qs:
#         buildings.append({
#             "building_id": building.code,
#             "building_name": building.name,
#             "floors": [floor_node(floor) for floor in floors if floor.building_id == building.pk],
#         })

#     direct_floors = [floor_node(floor) for floor in floors if not floor.building_id]

#     return {
#         "branch_id": branch.code,
#         "branch_name": branch.name,
#         "customer_id": branch.customer_id,
#         "address": getattr(branch, "address", "") or "",
#         "pincode": getattr(branch, "pincode", "") or "",
#         "floors": direct_floors if buildings else [floor_node(floor) for floor in floors],
#         "buildings": buildings,
#         "devices": [],
#         "sites": [],
#     }


# def tree_is_empty(tree):
#     """True when a location tree holds no hierarchy node at all."""
#     return not any(isinstance(n, dict) for n in (tree or []))


# def db_location_tree(hierarchy, customer):
#     """
#     Build the branch-creation picker from this customer's database records.

#     The tree mirrors the master JSON envelope, but every selectable location
#     ID is the real database primary key. This is important because Zone/Circle
#     creation endpoints use Django foreign-key primary keys, while branch
#     creation resolves UUIDs or codes.
#     """
#     from .models import State, Zone

#     if hierarchy == HierarchyType.GEOGRAPHICAL:
#         # Prefetch the complete geographical path and physical branch details.
#         # The previous nested related-manager loops issued queries for every
#         # state, district, taluka, city, branch, floor and room.
#         from django.db.models import Prefetch
#         from .models import District, Taluka, City, Branch, Floor, Building, Room

#         room_qs = Room.objects.filter(is_active=True).order_by("name")
#         floor_qs = Floor.objects.filter(is_active=True).select_related(
#             "building"
#         ).prefetch_related(
#             Prefetch("rooms", queryset=room_qs, to_attr="_filter_active_rooms")
#         ).order_by("name")
#         branch_qs = Branch.objects.filter(customer=customer).order_by("name").prefetch_related(
#             Prefetch("floors", queryset=floor_qs, to_attr="_filter_active_floors"),
#             Prefetch(
#                 "buildings",
#                 queryset=Building.objects.filter(is_active=True).order_by("name"),
#                 to_attr="_filter_active_buildings",
#             ),
#         )
#         city_qs = City.objects.filter(is_active=True).order_by("name").prefetch_related(
#             Prefetch("branches", queryset=branch_qs, to_attr="_filter_active_branches")
#         )
#         taluka_qs = Taluka.objects.filter(is_active=True).order_by("name").prefetch_related(
#             Prefetch("cities", queryset=city_qs, to_attr="_filter_active_cities"),
#             Prefetch("branches", queryset=branch_qs, to_attr="_filter_active_branches"),
#         )
#         district_qs = District.objects.filter(is_active=True).order_by("name").prefetch_related(
#             Prefetch("talukas", queryset=taluka_qs, to_attr="_filter_active_talukas")
#         )
#         states = State.objects.filter(
#             customer=customer, is_active=True
#         ).select_related("country").prefetch_related(
#             Prefetch("districts", queryset=district_qs, to_attr="_filter_active_districts")
#         ).order_by("name")

#         state_nodes = []
#         for st in states:
#             st_node = {
#                 "state_id": str(st.pk),
#                 "state_name": st.name,
#                 "districts": [],
#             }
#             for d in getattr(st, "_filter_active_districts", []):
#                 d_node = {
#                     "district_id": str(d.pk),
#                     "district_name": d.name,
#                     "talukas": [],
#                 }
#                 for t in getattr(d, "_filter_active_talukas", []):
#                     t_node = {
#                         "taluka_id": str(t.pk),
#                         "taluka_name": t.name,
#                         "cities": [],
#                         "branches": [
#                             _branch_node(b)
#                             for b in getattr(t, "_filter_active_branches", [])
#                         ],
#                     }
#                     for c in getattr(t, "_filter_active_cities", []):
#                         t_node["cities"].append({
#                             "city_id": str(c.pk),
#                             "city_name": c.name,
#                             "branches": [
#                                 _branch_node(b)
#                                 for b in getattr(c, "_filter_active_branches", [])
#                             ],
#                         })
#                     d_node["talukas"].append(t_node)
#                 st_node["districts"].append(d_node)
#             state_nodes.append(st_node)

#         return [{
#             "country_id": "IND",
#             "country_name": "India",
#             "states": state_nodes,
#         }]

#     if hierarchy == HierarchyType.ZONAL:
#         from django.db.models import Q
#         from .models import Circle, Region, Division

#         levels = (customer.zonal_hierarchy_config or {}).get(
#             "levels", ["zone", "circle", "branch", "floor"]
#         )
#         include_circle = "circle" in levels
#         include_region = "region" in levels
#         include_division = "division" in levels

#         zone_nodes = []
#         # Older releases copied the bundled JSON catalogue into each
#         # customer's tables using a deterministic `-C<customer_id>` suffix.
#         # Those catalogue rows are not customer-created locations. Hide them
#         # from all current Zonal pickers while retaining the rows in the DB so
#         # existing branch/device/site foreign keys are not destroyed.
#         legacy_seed_suffix = f"-C{customer.pk}"
#         for z in Zone.objects.filter(
#             customer=customer, is_active=True
#         ).exclude(code__endswith=legacy_seed_suffix).order_by("name"):
#             zone_levels = (z.hierarchy_config or customer.zonal_hierarchy_config or {}).get("levels", ["zone", "circle", "branch", "floor"])
#             include_circle = "circle" in zone_levels
#             include_region = "region" in zone_levels
#             include_division = "division" in zone_levels
#             z_node = {"zone_id": str(z.pk), "zone_name": z.name, "hierarchy_config": z.hierarchy_config or customer.zonal_hierarchy_config or {}}
#             if include_circle:
#                 z_node["circles"] = []
#                 for c in z.circles.filter(is_active=True).order_by("name"):
#                     c_node = {"circle_id": str(c.pk), "circle_name": c.name}
#                     if include_region:
#                         c_node["regions"] = []
#                         for r in c.regions.filter(is_active=True).order_by("name"):
#                             r_node = {"region_id": str(r.pk), "region_name": r.name}
#                             if include_division:
#                                 r_node["divisions"] = [
#                                     {
#                                         "division_id": str(dv.pk),
#                                         "division_name": dv.name,
#                                         "branches": [
#                                             _branch_node(b)
#                                             for b in dv.branches.filter(
#                                                 customer=customer
#                                             ).order_by("name")
#                                         ],
#                                     }
#                                     for dv in r.divisions.filter(
#                                         is_active=True
#                                     ).order_by("name")
#                                 ]
#                             else:
#                                 r_node["branches"] = [
#                                     _branch_node(b)
#                                     for b in r.branches.filter(
#                                         customer=customer
#                                     ).order_by("name")
#                                 ]
#                             c_node["regions"].append(r_node)
#                     else:
#                         if include_division:
#                             # Region can be an internal DB relationship while the
#                             # customer's visible hierarchy is Zone -> Circle -> Division.
#                             c_node["divisions"] = [
#                                 {
#                                     "division_id": str(dv.pk),
#                                     "division_name": dv.name,
#                                     "branches": [
#                                         _branch_node(b)
#                                         for b in dv.branches.filter(customer=customer).order_by("name")
#                                     ],
#                                 }
#                                 for dv in Division.objects.filter(
#                                     region__circle=c, is_active=True
#                                 ).order_by("name")
#                             ]
#                         else:
#                             c_node["branches"] = [
#                                 _branch_node(b)
#                                 for b in c.branches.filter(
#                                     customer=customer
#                                 ).order_by("name")
#                             ]
#                     z_node["circles"].append(c_node)
#             elif include_region:
#                 z_node["regions"] = []
#                 region_qs = Region.objects.filter(
#                     Q(zone=z) | Q(circle__zone=z), is_active=True
#                 ).order_by("name")
#                 for r in region_qs:
#                     r_node = {"region_id": str(r.pk), "region_name": r.name}
#                     if include_division:
#                         r_node["divisions"] = [
#                             {
#                                 "division_id": str(dv.pk),
#                                 "division_name": dv.name,
#                                 "branches": [
#                                     _branch_node(b)
#                                     for b in dv.branches.filter(
#                                         customer=customer
#                                     ).order_by("name")
#                                 ],
#                             }
#                             for dv in r.divisions.filter(
#                                 is_active=True
#                             ).order_by("name")
#                         ]
#                     else:
#                         r_node["branches"] = [
#                             _branch_node(b)
#                             for b in r.branches.filter(
#                                 customer=customer
#                             ).order_by("name")
#                         ]
#                     z_node["regions"].append(r_node)
#             else:
#                 if include_division:
#                     # Expose divisions directly under Zone when Circle/Region
#                     # are hidden by the selected Zone's display configuration.
#                     zone_regions = Region.objects.filter(
#                         Q(zone=z) | Q(circle__zone=z), is_active=True
#                     )
#                     z_node["divisions"] = [
#                         {
#                             "division_id": str(dv.pk),
#                             "division_name": dv.name,
#                             "branches": [
#                                 _branch_node(b)
#                                 for b in dv.branches.filter(customer=customer).order_by("name")
#                             ],
#                         }
#                         for dv in Division.objects.filter(
#                             region__in=zone_regions, is_active=True
#                         ).order_by("name")
#                     ]
#                 else:
#                     z_node["branches"] = [
#                         _branch_node(b)
#                         for b in z.branches.filter(customer=customer).order_by("name")
#                     ]
#             zone_nodes.append(z_node)

#         return [{
#             "country_id": "IND",
#             "country_name": "India",
#             "zones": zone_nodes,
#         }]

#     return []


"""
account/hierarchy_tree_sync.py

Keeps the location trees (data/locationData_geographical.json and
data/locationData_zonal.json) in step with the database.

The hierarchy filter, the "existing branch" picker on the Sites page and the
ownership / visibility rules all read those JSON trees, while sites, branches
and floors are saved in the database.  Whenever a branch or site is created we
call `sync_branch_to_tree()` so the new branch (and its floors) appear under
the right State/District/Taluka/City (or Zone/Circle/Region/Division) node
straight away.

Node ids use the database `code` of each object, which is what the
site-creation API already accepts (it resolves a UUID *or* a code).  Existing
tree nodes are matched by name (case-insensitive) and never renamed or
removed, so nothing that already works is changed.
"""
import threading

from .models import HierarchyType, get_branch_zone_id

_lock = threading.RLock()

GEO_CHAIN = (
    ("state", "districts"),
    ("district", "talukas"),
    ("taluka", "cities"),
    ("city", "branches"),
)
ZONAL_CHAIN = (
    ("zone", "circles"),
    ("circle", "regions"),
    ("region", "divisions"),
    ("division", "branches"),
)


def _norm(value):
    return " ".join(str(value or "").split()).casefold()


def _views():
    from . import views          # late import: views imports this module
    return views


def _path_objects(branch):
    """Return the customer's configured visible path to a branch parent."""
    if getattr(branch, "taluka_id", None):
        taluka = branch.taluka
        district = taluka.district
        state = district.state
        chain = (("state", "districts"), ("district", "talukas"), ("taluka", "branches"))
        return HierarchyType.GEOGRAPHICAL, chain, [("state", state), ("district", district), ("taluka", taluka)]
    if branch.city_id:
        city = branch.city
        taluka = city.taluka
        district = taluka.district
        state = district.state
        return HierarchyType.GEOGRAPHICAL, GEO_CHAIN, [
            ("state", state), ("district", district), ("taluka", taluka), ("city", city),
        ]

    customer = branch.customer
    zone_id = get_branch_zone_id(branch)
    if not zone_id:
        return None, None, None
    from .models import Zone
    zone = Zone.objects.get(pk=zone_id)
    levels = (customer.zonal_hierarchy_config or {}).get("levels", ["zone", "circle", "branch", "floor"])
    include_circle = "circle" in levels

    if branch.zone_id:
        return HierarchyType.ZONAL, (("zone", "branches"),), [("zone", zone)]

    if branch.circle_id:
        circle = branch.circle
        return HierarchyType.ZONAL, (("zone", "circles"), ("circle", "branches")), [("zone", zone), ("circle", circle)]

    if branch.region_id:
        region = branch.region
        if include_circle and region.circle_id:
            circle = region.circle
            return HierarchyType.ZONAL, (("zone", "circles"), ("circle", "regions"), ("region", "branches")), [
                ("zone", zone), ("circle", circle), ("region", region),
            ]
        return HierarchyType.ZONAL, (("zone", "regions"), ("region", "branches")), [("zone", zone), ("region", region)]

    if branch.division_id:
        division = branch.division
        region = division.region
        if include_circle and region.circle_id:
            circle = region.circle
            return HierarchyType.ZONAL, ZONAL_CHAIN, [
                ("zone", zone), ("circle", circle), ("region", region), ("division", division),
            ]
        return HierarchyType.ZONAL, (("zone", "regions"), ("region", "divisions"), ("division", "branches")), [
            ("zone", zone), ("region", region), ("division", division),
        ]
    return None, None, None


def _root_list(tree, hierarchy):
    """
    The list that holds the top-level State / Zone nodes.  Supports a tree that
    starts directly with states/zones (what the Sites page writes) and one that
    is wrapped in a country node.
    """
    key = "states" if hierarchy == HierarchyType.GEOGRAPHICAL else "zones"
    holders = [n for n in tree if isinstance(n, dict) and isinstance(n.get(key), list)]
    if holders:
        india = next(
            (n for n in holders if _norm(n.get("country_name")) == "india"),
            holders[0],
        )
        return india[key]
    return tree


def _find_or_create(nodes, level, name, code, child_key):
    for node in nodes:
        if _norm(node.get(f"{level}_name")) == _norm(name):
            node.setdefault(child_key, [])
            return node
    node = {f"{level}_id": code, f"{level}_name": name, child_key: []}
    nodes.append(node)
    return node


def _ensure_branch_node(parent_list, branch):
    customer_id = branch.customer_id

    # 1) exact: this very branch (id == DB code)
    for node in parent_list:
        if str(node.get("branch_id", "")) == str(branch.code):
            return node, False

    # 2) same name, not owned by a different customer
    for node in parent_list:
        if _norm(node.get("branch_name")) == _norm(branch.name) and \
                node.get("customer_id") in (None, "", customer_id):
            return node, False

    node = {
        "branch_id": branch.code,
        "branch_name": branch.name,
        "address": getattr(branch, "address", ""),
        "pincode": getattr(branch, "pincode", ""),
        "floors": [],
        "sites": [],
    }
    parent_list.append(node)
    return node, True


def sync_branch_to_tree(branch):
    """
    Make sure `branch` (and all its floors) exist in the right location tree.
    Returns True if the tree file was changed.  Never raises: a problem here
    must not undo a branch / site that was already saved in the database.
    """
    try:
        return _sync_branch_to_tree(branch)
    except Exception:
        import logging
        logging.getLogger(__name__).exception(
            "Could not sync branch %s into the location tree", getattr(branch, "pk", None)
        )
        return False


def _sync_branch_to_tree(branch):
    hierarchy, chain, path = _path_objects(branch)
    if hierarchy is None or hierarchy == HierarchyType.ZONAL:
        # Zonal hierarchy is authoritative in customer-scoped database rows.
        # Do not mirror it into locationData_zonal.json.
        return False

    v = _views()
    location_file = v.GEOGRAPHICAL_LOCATION_FILE if hierarchy == HierarchyType.GEOGRAPHICAL \
        else v.ZONAL_LOCATION_FILE

    with _lock:
        tree = v.load_location_tree(location_file)
        changed = False

        nodes = _root_list(tree, hierarchy)
        node = None
        for (level, child_key), (_, obj) in zip(chain, path):
            before = len(nodes)
            node = _find_or_create(nodes, level, obj.name, obj.code, child_key)
            changed = changed or len(nodes) != before
            nodes = node[child_key]

        # `nodes` is now the list of branches under the last path node
        branch_node, created = _ensure_branch_node(nodes, branch)
        changed = changed or created

        # Visibility rules read the State/Zone (etc.) straight off the branch
        # node, so stamp the full path on it (only filling what is missing).
        path_fields = {"hierarchy_type": hierarchy, "branch_id": branch.code, "branch_name": branch.name}
        for level, obj in path:
            path_fields[f"{level}_id"] = obj.code
            path_fields[f"{level}_name"] = obj.name
        for key, value in path_fields.items():
            if branch_node.get(key) in (None, ""):
                branch_node[key] = value
                changed = True
        for key, value in (("address", getattr(branch, "address", "")), ("pincode", getattr(branch, "pincode", ""))):
            if value and branch_node.get(key) != value:
                branch_node[key] = value
                changed = True

        if branch.customer_id and branch_node.get("customer_id") in (None, ""):
            branch_node["customer_id"] = branch.customer_id
            changed = True
        for key in ("admin_ids", "engineer_ids"):
            if key not in branch_node:
                branch_node[key] = []
                changed = True
        if not isinstance(branch_node.get("floors"), list):
            branch_node["floors"] = []
            changed = True
        if not isinstance(branch_node.get("sites"), list):
            branch_node["sites"] = []
            changed = True

        for floor in branch.floors.all().order_by("created_at", "name"):
            existing = next(
                (f for f in branch_node["floors"]
                 if str(f.get("floor_id", "")) == str(floor.code)
                 or _norm(f.get("floor_name")) == _norm(floor.name)),
                None,
            )
            if existing is None:
                branch_node["floors"].append({
                    "floor_id": floor.code,
                    "floor_name": floor.name,
                    "building_id": floor.building.code if getattr(floor, "building_id", None) else None,
                    "building_name": floor.building.name if getattr(floor, "building_id", None) else None,
                    "rooms": [
                        {"room_id": room.code, "room_name": room.name}
                        for room in floor.rooms.filter(is_active=True).order_by("name")
                    ],
                    "sites": [],
                })
                changed = True

        if changed:
            v.save_location_tree(tree, location_file)
        return changed


def sync_all_branches_to_trees():
    """Back-fill every branch in the database. Returns (checked, changed)."""
    from .models import Branch

    checked = changed = 0
    qs = Branch.objects.select_related(
        "customer", "city__taluka__district__state", "taluka__district__state",
        "division__region__circle__zone",
    )
    for branch in qs:
        checked += 1
        if sync_branch_to_tree(branch):
            changed += 1
    return checked, changed


# ----------------------------------------------------------------------
# Picker tree built from the database
# ----------------------------------------------------------------------
def _branch_node(branch):
    """Serialize a branch, using prefetched physical records when available.

    Dashboard geographical trees contain many branches. Reading floors,
    buildings and rooms through related managers for every branch creates an
    N+1 query pattern, so this helper accepts the `_filter_active_*` lists
    populated by db_location_tree(). The fallback preserves existing callers.
    """
    prefetched_floors = getattr(branch, "_filter_active_floors", None)
    floors = list(prefetched_floors) if prefetched_floors is not None else list(
        branch.floors.filter(is_active=True)
        .select_related("building")
        .prefetch_related("rooms")
        .order_by("name")
    )

    def floor_node(floor):
        prefetched_rooms = getattr(floor, "_filter_active_rooms", None)
        rooms = list(prefetched_rooms) if prefetched_rooms is not None else list(
            floor.rooms.filter(is_active=True).order_by("name")
        )
        return {
            "floor_id": floor.code,
            "floor_name": floor.name,
            "building_id": floor.building.code if floor.building_id else None,
            "building_name": floor.building.name if floor.building_id else None,
            "rooms": [
                {"room_id": room.code, "room_name": room.name}
                for room in rooms
            ],
            "devices": [],
            "sites": [],
        }

    prefetched_buildings = getattr(branch, "_filter_active_buildings", None)
    buildings_qs = prefetched_buildings if prefetched_buildings is not None else (
        branch.buildings.filter(is_active=True).order_by("name")
    )
    buildings = []
    for building in buildings_qs:
        buildings.append({
            "building_id": building.code,
            "building_name": building.name,
            "floors": [floor_node(floor) for floor in floors if floor.building_id == building.pk],
        })

    direct_floors = [floor_node(floor) for floor in floors if not floor.building_id]

    return {
        "branch_id": branch.code,
        "branch_name": branch.name,
        "customer_id": branch.customer_id,
        "address": getattr(branch, "address", "") or "",
        "pincode": getattr(branch, "pincode", "") or "",
        "floors": direct_floors if buildings else [floor_node(floor) for floor in floors],
        "buildings": buildings,
        "devices": [],
        "sites": [],
    }


def tree_is_empty(tree):
    """True when a location tree holds no hierarchy node at all."""
    return not any(isinstance(n, dict) for n in (tree or []))


def db_location_tree(hierarchy, customer):
    """
    Build the branch-creation picker from this customer's database records.

    The tree mirrors the master JSON envelope, but every selectable location
    ID is the real database primary key. This is important because Zone/Circle
    creation endpoints use Django foreign-key primary keys, while branch
    creation resolves UUIDs or codes.
    """
    from .models import State, Zone

    if hierarchy == HierarchyType.GEOGRAPHICAL:
        # Prefetch the complete geographical path and physical branch details.
        # The previous nested related-manager loops issued queries for every
        # state, district, taluka, city, branch, floor and room.
        from django.db.models import Prefetch
        from .models import District, Taluka, City, Branch, Floor, Building, Room

        room_qs = Room.objects.filter(is_active=True).order_by("name")
        floor_qs = Floor.objects.filter(is_active=True).select_related(
            "building"
        ).prefetch_related(
            Prefetch("rooms", queryset=room_qs, to_attr="_filter_active_rooms")
        ).order_by("name")
        branch_qs = Branch.objects.filter(customer=customer).order_by("name").prefetch_related(
            Prefetch("floors", queryset=floor_qs, to_attr="_filter_active_floors"),
            Prefetch(
                "buildings",
                queryset=Building.objects.filter(is_active=True).order_by("name"),
                to_attr="_filter_active_buildings",
            ),
        )
        city_qs = City.objects.filter(is_active=True).order_by("name").prefetch_related(
            Prefetch("branches", queryset=branch_qs, to_attr="_filter_active_branches")
        )
        taluka_qs = Taluka.objects.filter(is_active=True).order_by("name").prefetch_related(
            Prefetch("cities", queryset=city_qs, to_attr="_filter_active_cities"),
            Prefetch("branches", queryset=branch_qs, to_attr="_filter_active_branches"),
        )
        district_qs = District.objects.filter(is_active=True).order_by("name").prefetch_related(
            Prefetch("talukas", queryset=taluka_qs, to_attr="_filter_active_talukas")
        )
        states = State.objects.filter(
            customer=customer, is_active=True
        ).select_related("country").prefetch_related(
            Prefetch("districts", queryset=district_qs, to_attr="_filter_active_districts")
        ).order_by("name")

        state_nodes = []
        for st in states:
            st_node = {
                "state_id": str(st.pk),
                "state_name": st.name,
                "districts": [],
            }
            for d in getattr(st, "_filter_active_districts", []):
                d_node = {
                    "district_id": str(d.pk),
                    "district_name": d.name,
                    "talukas": [],
                }
                for t in getattr(d, "_filter_active_talukas", []):
                    t_node = {
                        "taluka_id": str(t.pk),
                        "taluka_name": t.name,
                        "cities": [],
                        "branches": [
                            _branch_node(b)
                            for b in getattr(t, "_filter_active_branches", [])
                        ],
                    }
                    for c in getattr(t, "_filter_active_cities", []):
                        t_node["cities"].append({
                            "city_id": str(c.pk),
                            "city_name": c.name,
                            "branches": [
                                _branch_node(b)
                                for b in getattr(c, "_filter_active_branches", [])
                            ],
                        })
                    d_node["talukas"].append(t_node)
                st_node["districts"].append(d_node)
            state_nodes.append(st_node)

        return [{
            "country_id": "IND",
            "country_name": "India",
            "states": state_nodes,
        }]

    if hierarchy == HierarchyType.ZONAL:
        from django.db.models import Q
        from .models import Circle, Region, Division

        levels = (customer.zonal_hierarchy_config or {}).get(
            "levels", ["zone", "circle", "branch", "floor"]
        )
        include_circle = "circle" in levels
        include_region = "region" in levels
        include_division = "division" in levels

        zone_nodes = []
        # Older releases copied the bundled JSON catalogue into each
        # customer's tables using a deterministic `-C<customer_id>` suffix.
        # Those catalogue rows are not customer-created locations. Hide them
        # from all current Zonal pickers while retaining the rows in the DB so
        # existing branch/device/site foreign keys are not destroyed.
        legacy_seed_suffix = f"-C{customer.pk}"
        for z in Zone.objects.filter(
            customer=customer, is_active=True
        ).exclude(code__endswith=legacy_seed_suffix).order_by("name"):
            zone_levels = levels
            include_circle = "circle" in zone_levels
            include_region = "region" in zone_levels
            include_division = "division" in zone_levels
            z_node = {"zone_id": str(z.pk), "zone_name": z.name, "zone_type": z.zone_type, "hierarchy_config": z.hierarchy_config or {}}
            if include_circle:
                z_node["circles"] = []
                for c in z.circles.filter(is_active=True).order_by("name"):
                    c_node = {"circle_id": str(c.pk), "circle_name": c.name}
                    if include_region:
                        c_node["regions"] = []
                        for r in c.regions.filter(is_active=True).order_by("name"):
                            r_node = {"region_id": str(r.pk), "region_name": r.name}
                            if include_division:
                                r_node["divisions"] = [
                                    {
                                        "division_id": str(dv.pk),
                                        "division_name": dv.name,
                                        "branches": [
                                            _branch_node(b)
                                            for b in dv.branches.filter(
                                                customer=customer
                                            ).order_by("name")
                                        ],
                                    }
                                    for dv in r.divisions.filter(
                                        is_active=True
                                    ).order_by("name")
                                ]
                            else:
                                r_node["branches"] = [
                                    _branch_node(b)
                                    for b in r.branches.filter(
                                        customer=customer
                                    ).order_by("name")
                                ]
                            c_node["regions"].append(r_node)
                    else:
                        if include_division:
                            # Region can be an internal DB relationship while the
                            # customer's visible hierarchy is Zone -> Circle -> Division.
                            c_node["divisions"] = [
                                {
                                    "division_id": str(dv.pk),
                                    "division_name": dv.name,
                                    "branches": [
                                        _branch_node(b)
                                        for b in dv.branches.filter(customer=customer).order_by("name")
                                    ],
                                }
                                for dv in Division.objects.filter(
                                    region__circle=c, is_active=True
                                ).order_by("name")
                            ]
                        else:
                            c_node["branches"] = [
                                _branch_node(b)
                                for b in c.branches.filter(
                                    customer=customer
                                ).order_by("name")
                            ]
                    z_node["circles"].append(c_node)
            elif include_region:
                z_node["regions"] = []
                region_qs = Region.objects.filter(
                    Q(zone=z) | Q(circle__zone=z), is_active=True
                ).order_by("name")
                for r in region_qs:
                    r_node = {"region_id": str(r.pk), "region_name": r.name}
                    if include_division:
                        r_node["divisions"] = [
                            {
                                "division_id": str(dv.pk),
                                "division_name": dv.name,
                                "branches": [
                                    _branch_node(b)
                                    for b in dv.branches.filter(
                                        customer=customer
                                    ).order_by("name")
                                ],
                            }
                            for dv in r.divisions.filter(
                                is_active=True
                            ).order_by("name")
                        ]
                    else:
                        r_node["branches"] = [
                            _branch_node(b)
                            for b in r.branches.filter(
                                customer=customer
                            ).order_by("name")
                        ]
                    z_node["regions"].append(r_node)
            else:
                if include_division:
                    # Expose divisions directly under Zone when Circle/Region
                    # are hidden by the selected Zone's display configuration.
                    zone_regions = Region.objects.filter(
                        Q(zone=z) | Q(circle__zone=z), is_active=True
                    )
                    z_node["divisions"] = [
                        {
                            "division_id": str(dv.pk),
                            "division_name": dv.name,
                            "branches": [
                                _branch_node(b)
                                for b in dv.branches.filter(customer=customer).order_by("name")
                            ],
                        }
                        for dv in Division.objects.filter(
                            region__in=zone_regions, is_active=True
                        ).order_by("name")
                    ]
                else:
                    z_node["branches"] = [
                        _branch_node(b)
                        for b in z.branches.filter(customer=customer).order_by("name")
                    ]
            zone_nodes.append(z_node)

        return [{
            "country_id": "IND",
            "country_name": "India",
            "zones": zone_nodes,
        }]

    return []

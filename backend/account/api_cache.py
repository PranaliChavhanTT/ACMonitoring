"""Small versioned cache helpers used to speed up read-heavy API endpoints.

Every cached value lives under a namespace ("tpt_devices", "tpt_users",
"scope"). Bumping a namespace (done from signals.py whenever the related
data changes) makes all of its old entries unreachable immediately, so the
TTL is only a safety net, not the thing users wait on.

All helpers fail open: if the cache backend is down the original function
simply runs, exactly as it did before.
"""
import hashlib

from django.core.cache import cache


def _version(namespace):
    try:
        return cache.get(f"ver:{namespace}", 1)
    except Exception:
        return 1


def bump(*namespaces):
    """Invalidate every cached entry of the given namespaces."""
    for namespace in namespaces:
        try:
            cache.set(f"ver:{namespace}", _version(namespace) + 1, None)
        except Exception:
            pass


def make_key(namespace, *parts):
    raw = "|".join(str(p) for p in parts)
    digest = hashlib.md5(raw.encode("utf-8")).hexdigest()
    return f"{namespace}:{_version(namespace)}:{digest}"


def cached_call(namespace, parts, ttl, fn):
    """Return cache hit for (namespace, parts) or run fn() and store it.

    Exceptions from fn() propagate and are never cached.
    """
    key = make_key(namespace, *parts)
    try:
        hit = cache.get(key)
    except Exception:
        hit = None
    if hit is not None:
        return hit
    value = fn()
    try:
        cache.set(key, value, ttl)
    except Exception:
        pass
    return value


import hashlib
import jwt

from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed

from .models import User
from .models import ThreeTPTokenSession


class ThreeTPAuthentication(BaseAuthentication):

    def authenticate(self, request):

        authorization = request.headers.get(
            "Authorization", ""
        )

        if not authorization:
            return None

        parts = authorization.split(" ", 1)

        if len(parts) != 2:
            raise AuthenticationFailed(
                "Invalid Authorization header."
            )

        scheme, token = parts

        if scheme.lower() not in ("bearer", "token"):
            raise AuthenticationFailed(
                "Use Bearer <3TP token>."
            )

        token = token.strip()

        if not token:
            raise AuthenticationFailed(
                "Token is missing."
            )

        # 1. Generate token hash
        token_hash = hashlib.sha256(
            token.encode("utf-8")
        ).hexdigest()

        # 2. Find token in MySQL
        session = ThreeTPTokenSession.objects.select_related(
            "user"
        ).filter(
            token_hash=token_hash
        ).first()

        if not session:
            raise AuthenticationFailed(
                "Session expired. Please login again."
            )

        user = session.user

        if not user.is_active:
            raise AuthenticationFailed(
                "User account is inactive."
            )

        # 3. Check ThingsBoard JWT expiration
        try:
            jwt.decode(
                token,
                options={
                    "verify_signature": False,
                    "verify_exp": True
                }
            )

        except jwt.ExpiredSignatureError:
            raise AuthenticationFailed(
                "Cloud access token expired."
            )

        except jwt.InvalidTokenError:
            raise AuthenticationFailed(
                "Invalid Cloud token."
            )

        return user, token

    def authenticate_header(self, request):
        return "Bearer"
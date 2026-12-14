from app.schemas import Identity, RegistrationConfig


async def get_registration_config() -> RegistrationConfig: ...


async def record_access_request(email: str) -> None: ...


async def require_admission(identity: Identity, invitation_token: str | None) -> None: ...

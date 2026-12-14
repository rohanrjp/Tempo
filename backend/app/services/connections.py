from app.schemas import AuthorizationURL, Membership, Provider


async def begin_authorization(provider: Provider, membership: Membership) -> AuthorizationURL: ...


async def complete_authorization(provider: Provider, state: str, code: str) -> None: ...


async def refresh_connection(provider: Provider, membership: Membership) -> None: ...

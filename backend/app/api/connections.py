from fastapi import APIRouter
from fastapi.responses import RedirectResponse

from app.api.dependencies import CurrentMembership
from app.schemas import AuthorizationURL, Provider

router = APIRouter(tags=["Connections"])


@router.post("/{provider}/authorize")
async def authorize(provider: Provider, membership: CurrentMembership) -> AuthorizationURL: ...


@router.get("/{provider}/callback", response_class=RedirectResponse, status_code=303)
async def oauth_callback(
    provider: Provider,
    state: str,
    code: str | None = None,
    error: str | None = None,
) -> RedirectResponse: ...

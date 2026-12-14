from fastapi import APIRouter

from app.api.dependencies import CurrentUser, VerifiedIdentity
from app.schemas import (
    EmailRequest,
    InvitationPreview,
    OnboardingRequest,
    RegistrationConfig,
    User,
)

router = APIRouter(tags=["Access"])


@router.get("/registration/config")
async def registration_config() -> RegistrationConfig: ...


@router.post("/access-requests", status_code=204)
async def request_access(body: EmailRequest) -> None: ...


@router.get("/invitations/preview")
async def preview_invitation(token: str) -> InvitationPreview: ...


@router.post("/auth/email", status_code=204)
async def start_email_sign_in(body: EmailRequest) -> None: ...


@router.post("/onboarding/complete")
async def complete_onboarding(body: OnboardingRequest, identity: VerifiedIdentity) -> User: ...


@router.get("/me")
async def get_me(user: CurrentUser) -> User: ...


@router.post("/logout", status_code=204)
async def logout(identity: VerifiedIdentity) -> None: ...

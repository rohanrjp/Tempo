from datetime import datetime

from app.schemas import Identity, InvitationPreview


async def issue_invitation(email: str, expires_at: datetime) -> str: ...


async def preview_invitation(token: str) -> InvitationPreview: ...


async def accept_invitation(token: str, identity: Identity) -> None: ...


async def revoke_invitation(invitation_id: str) -> None: ...

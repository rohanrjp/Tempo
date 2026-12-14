from typing import Annotated

from fastapi import Depends, Request

from app.schemas import Identity, Membership, User


async def verify_identity(request: Request) -> Identity: ...


VerifiedIdentity = Annotated[Identity, Depends(verify_identity)]


async def require_active_user(identity: VerifiedIdentity) -> User: ...


CurrentUser = Annotated[User, Depends(require_active_user)]


async def require_membership(user: CurrentUser) -> Membership: ...


CurrentMembership = Annotated[Membership, Depends(require_membership)]

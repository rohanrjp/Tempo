from app.schemas import Identity, Membership, User


async def provision_personal_account(identity: Identity, invitation_token: str | None) -> User: ...


async def find_active_user(identity: Identity) -> User | None: ...


async def get_active_membership(user: User) -> Membership: ...

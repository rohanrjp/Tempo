from fastapi import APIRouter

from app.api.dependencies import CurrentMembership
from app.schemas import Workspace

router = APIRouter(tags=["Workspace"])


@router.get("/workspace")
async def load_workspace(membership: CurrentMembership) -> Workspace: ...


@router.put("/workspace", status_code=204)
async def save_workspace(body: Workspace, membership: CurrentMembership) -> None: ...

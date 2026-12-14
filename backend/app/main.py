from fastapi import FastAPI

from app.api import access, connections, workspace

app = FastAPI(title="Tempo API")
app.include_router(access.router, prefix="/api")
app.include_router(workspace.router, prefix="/api")
app.include_router(connections.router, prefix="/api/connections")

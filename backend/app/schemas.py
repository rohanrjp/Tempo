from typing import Literal

from pydantic import BaseModel, Field

Provider = Literal["Spotify", "Strava"]


class EmailRequest(BaseModel):
    email: str


class RegistrationConfig(BaseModel):
    mode: Literal["invite_only", "open"]
    login_methods: list[str]


class InvitationPreview(BaseModel):
    valid: bool


class OnboardingRequest(BaseModel):
    invitation_token: str | None = None


class Identity(BaseModel):
    issuer: str
    subject: str
    email: str
    email_verified: bool


class User(BaseModel):
    id: str
    email: str


class Membership(BaseModel):
    user_id: str
    tenant_id: str


class Workspace(BaseModel):
    tenant_id: str = Field(alias="tenantId")
    name: str
    zone: str
    notifications: bool
    units: str
    scenario: str
    tracks: list[dict[str, object]]
    sessions: list[dict[str, object]]
    runs: list[dict[str, object]]
    connections: dict[Provider, str]


class AuthorizationURL(BaseModel):
    url: str

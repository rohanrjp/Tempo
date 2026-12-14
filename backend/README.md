# Tempo API scaffold

With uv installed, run from the repository root

```bash
cd backend
uv sync --locked
uv run fastapi dev app/main.py
```

Inspect the contract at http://localhost:8000/docs. Use `uv add` to add dependencies and commit both `pyproject.toml` and `uv.lock`.

All handlers, dependencies and services contain only `...`. Keep the frontend in
mock mode until implemented. Empty handlers can return a misleading 204 or fail
response validation. Authentication and tenant isolation are not enforced yet.

Use the verified membership for tenant scope. The frontend sends a full workspace
on PUT, including tenantId and connection state. Only persist allowed editable
fields. Bind OAuth state to the initiating membership and provider.

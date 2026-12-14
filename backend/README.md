# Tempo API scaffold

From `backend/` with Python 3.10+, run `python -m pip install -r requirements.txt`
and `fastapi dev app/main.py`. Inspect the contract at http://localhost:8000/docs.

All handlers, dependencies and services contain only `...`. Keep the frontend in
mock mode until implemented. Empty handlers can return a misleading 204 or fail
response validation. Authentication and tenant isolation are not enforced yet.

Use the verified membership for tenant scope. The frontend sends a full workspace
on PUT, including tenantId and connection state. Only persist allowed editable
fields. Bind OAuth state to the initiating membership and provider.

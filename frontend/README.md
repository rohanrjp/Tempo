# TEMPO frontend

Use Node 22. From the repository root run:

```sh
cd frontend
npm ci
npm run dev
```

Choose Explore demo, then Rohan or Maria. Sign out via the header initial to change workspaces. Settings supports fixture reset, export and synthetic UI states. Pipeline runs advance from their saved UTC timestamps, including after reloads. The browser simulates every account, permission, delivery, measurement and job. Demo tenant keys isolate normal UI reads. They provide no access control.

## Verification and static build

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run preview

# After building, run Chromium smoke tests
npx playwright install chromium
npm run test:e2e
```

## Azure Static Web Apps

Set app location to `frontend`, app build command to `npm run build`, output location to `dist`, and leave API location empty. The build copies the SPA fallback from public/staticwebapp.config.json. No backend or infrastructure is included.

GitHub Actions checks frontend changes on pull requests and pushes to `main`. Successful checks on `main` deploy the tested build. Set the GitHub Actions secret `AZURE_STATIC_WEB_APPS_API_TOKEN` to the deployment token for your Azure Static Web App.

## Backend integration

The adapter in src/services/index.ts defaults to mock mode. Set VITE_DATA_MODE=api and VITE_API_BASE_URL to a backend HTTPS base URL before building. Vite variables are public build-time configuration. Keep credentials and provider tokens on the server. The adapter uses credentialed JSON requests to /workspace, /auth/email and /connections/{provider}/authorize. The backend must implement authenticated sessions, invitation checks, scoped resource access, CORS, CSRF, OAuth callbacks and token exchange. The client-side route guard is only a UX simulation. The fixture adapter and pipeline state model are in src/mocks/store.ts.

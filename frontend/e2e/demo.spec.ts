import { expect, test } from "@playwright/test";

const disclosure = "Interactive demo · synthetic data · no accounts connected";

test("explores the demo, connects Strava, runs a pipeline, and signs out", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByText(disclosure)).toBeVisible();
  await page.getByRole("link", { name: "Private beta", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Private beta" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Return to TEMPO" }).click();
  await page.getByRole("link", { name: "Explore demo" }).first().click();
  await expect(page.getByText(disclosure)).toBeVisible();
  await page.getByLabel("Email address").fill("demo@example.com");
  await page.getByRole("button", { name: "Simulate sign-in link" }).click();
  await expect(
    page.getByRole("heading", { name: "Sign-in link simulated" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Maria/ }).click();
  await expect(
    page.getByRole("heading", { name: "Hello, Maria." }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Connections", exact: true }).click();
  const strava = page.getByRole("article").filter({
    has: page.getByRole("heading", { name: "Strava" }),
  });
  await strava.getByRole("button", { name: "Reconnect" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Approve" })
    .click();
  await expect(strava.getByText("Connected", { exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Pipelines", exact: true }).click();
  const runButton = page
    .getByRole("article")
    .filter({
      has: page.getByRole("heading", { name: "Session import" }),
    })
    .getByRole("button", { name: "Run now" });
  await runButton.click();
  await expect(runButton).toBeDisabled();
  const run = page.getByRole("row").filter({ hasText: "Manual" });
  await expect(run.getByRole("cell", { name: "Strava" })).toBeVisible();
  await expect(run.getByRole("cell", { name: "Succeeded" })).toBeVisible({
    timeout: 10_000,
  });
  await expect(runButton).toBeEnabled();

  await page.goto("/app/overview");
  await expect(
    page.getByRole("heading", { name: "Hello, Maria." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
  await page.goto("/app/overview");
  await expect(page).toHaveURL(/\/sign-in$/);
});

for (const saved of ["{broken", '{"tenantId":"Rohan","sessions":[]}']) {
  test(`can reset invalid demo storage (${saved})`, async ({ page }) => {
    await page.goto("/sign-in");
    await page.evaluate(
      (value) => localStorage.setItem("tempo.demo.v1.Rohan", value),
      saved,
    );
    await page.getByRole("button", { name: /Rohan/ }).click();
    await expect(page.getByRole("alert")).toContainText(
      "damaged or incompatible",
    );
    await page.getByRole("button", { name: "Reset demo workspace" }).click();
    await expect(
      page.getByRole("heading", { name: "Hello, Rohan." }),
    ).toBeVisible();
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Hello, Rohan." }),
    ).toBeVisible();
  });
}

import { test, expect, type Page } from "@playwright/test";
async function enter(page: Page, who = "Rohan") {
  await page.goto("/sign-in");
  await page.getByRole("button", { name: `${who} · Demo profile` }).click();
  await expect(
    page.getByRole("heading", { name: `Hello, ${who}.` }),
  ).toBeVisible();
}

test("Platform anchors, responsive menu and tall footer", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1400 });
  await page.goto("/");
  expect(
    await page
      .locator("footer.publicNav")
      .evaluate((e) =>
        Math.abs(e.getBoundingClientRect().bottom - innerHeight),
      ),
  ).toBeLessThan(2);
  for (let i = 0; i < 2; i++) {
    await page.getByRole("link", { name: "Platform", exact: true }).click();
    await expect
      .poll(() =>
        page
          .locator("#platform")
          .evaluate((e) => e.getBoundingClientRect().top),
      )
      .toBeLessThan(900);
  }
  await page.goto("/#platform");
  await expect(page.locator("#platform")).toBeInViewport();
  await page.getByRole("link", { name: "Private beta", exact: true }).click();
  await page.goBack();
  await expect(page.locator("#platform")).toBeInViewport();
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open menu" });
  await menu.click();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "Platform", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("#platform")).toBeInViewport();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("palette focuses search, handles keyboard selection, no results and restoration", async ({
  page,
}) => {
  await enter(page);
  const trigger = page.getByRole("button", { name: "Command palette" });
  await trigger.click();
  const input = page.getByRole("textbox", { name: "Find page" });
  await expect(input).toBeFocused();
  await input.fill("zzzz");
  await expect(
    page.getByText("No pages found.", { exact: false }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Control+k");
  await input.fill("sessions");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/app\/sessions$/);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Sessions", exact: true }),
  ).toBeVisible();
});

test("mobile drawer closes, restores focus and navigates", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await enter(page);
  const trigger = page.getByRole("button", { name: "Open navigation" });
  await trigger.click();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "Discovery", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Discovery", exact: true }),
  ).toBeVisible();
});

test("filtering resets pagination and dialog restores its trigger", async ({
  page,
}) => {
  await enter(page);
  await page.goto("/app/discovery");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByText("9–12 of 12")).toBeVisible();
  const secondPageDetail = page.getByRole("button", {name: /View details/}).first();
  await secondPageDetail.click();
  await page.keyboard.press("Escape");
  await expect(secondPageDetail).toBeFocused();
  await expect(page.getByText("9–12 of 12")).toBeVisible();
  await page.getByRole("textbox", { name: "Search discoveries" }).fill("Glass");
  await expect(page.getByText("1–1 of 1")).toBeVisible();
  const row = page.getByRole("button", { name: "Glass Meridian View details" });
  await row.click();
  await page.keyboard.press("Escape");
  await expect(row).toBeFocused();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByText("1–8 of 12")).toBeVisible();
  await page
    .getByRole("textbox", { name: "Search discoveries" })
    .fill("nomatch");
  await expect(
    page.getByText("No matching records.", { exact: false }),
  ).toBeVisible();
});

test("preferences save, reset confirmation and workspace isolation", async ({
  page,
}) => {
  await enter(page);
  await page.goto("/app/settings");
  const save = page.getByRole("button", { name: "Save preferences" });
  await expect(save).toBeDisabled();
  await page.getByLabel("Workspace name").fill("River lab");
  await save.click();
  await expect(
    page.getByText("Preferences saved.", { exact: true }),
  ).toBeVisible();
  await expect(save).toBeDisabled();
  const reset = page.getByRole("button", {
    name: "Reset demo workspace",
    exact: true,
  });
  await reset.click();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(reset).toBeFocused();
  await expect(page.getByLabel("Workspace name")).toHaveValue("River lab");
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await page.getByRole("button", { name: "Maria · Demo profile" }).click();
  await page.goto("/app/settings");
  await expect(page.getByLabel("Workspace name")).toHaveValue("Maria");
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await page.getByRole("button", { name: "Rohan · Demo profile" }).click();
  await page.goto("/app/settings");
  await expect(page.getByLabel("Workspace name")).toHaveValue("River lab");
  await reset.click();
  await page.getByRole("button", { name: "Confirm reset" }).click();
  await expect(page.getByLabel("Workspace name")).toHaveValue("Rohan");
});

test("session URL reload, back, dismissal and validation", async ({ page }) => {
  await enter(page);
  await page.goto("/app/sessions");
  await page
    .getByRole("button", { name: /View details/ })
    .first()
    .click();
  await expect(page).toHaveURL(/session=/);
  await page.reload();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/app\/sessions$/);
  await page
    .getByRole("button", { name: /View details/ })
    .first()
    .click();
  await page.goBack();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Add session" }).click();
  await page.getByLabel("Distance (km)").fill("0");
  await page.getByRole("button", { name: "Save session" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
});

test("pipeline failure blocks steps and retry preserves lineage", async ({
  page,
}) => {
  await enter(page);
  await page.goto("/app/pipelines");
  await page.getByText("Demo tools", { exact: true }).click();
  await page.getByLabel("Simulate validation failure").check();
  await page.getByRole("button", { name: "Run now" }).first().click();
  const row = page.getByRole("row").filter({ hasText: "Manual" }).first();
  await expect(row).toContainText("Failed", { timeout: 12000 });
  await row.getByRole("button").click();
  await expect(
    page.getByRole("dialog").getByText("Blocked", { exact: true }),
  ).toHaveCount(2);
  await page.keyboard.press("Escape");
  await page.getByLabel("Simulate validation failure").uncheck();
  await row.getByRole("button").click();
  await page.getByRole("button", { name: "Retry run" }).click();
  await expect(page.getByRole("button", { name: "Retry run" })).toBeDisabled();
  await page.keyboard.press("Escape");
  const retry = page.getByRole("row").filter({ hasText: "Retry" }).first();
  await expect(retry).toContainText("Succeeded", { timeout: 12000 });
  await retry.getByRole("button").click();
  await expect(page.getByText(/Retry of #/)).toBeVisible();
});

for (const width of [360, 390, 768, 1024, 1440])
  for (const theme of ["light", "dark"])
    test(`all routes fit ${width}px ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.addInitScript(
        (t) => localStorage.setItem("tempo.theme", t),
        theme,
      );
      await enter(page);
      for (const route of [
        "/",
        "/sign-in",
        "/sign-up",
        ...[
          "overview",
          "connections",
          "discovery",
          "sessions",
          "music",
          "statistics",
          "pipelines",
          "profile",
          "settings",
        ].map((x) => "/app/" + x),
      ]) {
        await page.goto(route);
        await expect(page.locator("main")).toBeVisible();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          route,
        ).toBe(true);
        await expect(page.locator("body")).not.toContainText(
          /NaN|Invalid Date|undefined/,
        );
        expect(await page.title()).toContain("Tempo");
      }
      expect(errors).toEqual([]);
    });

test("range, sorting, experiment states and modal keyboard containment", async ({
  page,
}) => {
  await enter(page);
  const metrics = page.locator(".metrics");
  const before = await metrics.innerText();
  await page.getByRole("combobox", { name: "Date range" }).click();
  await page.getByRole("option", { name: "Last 7 days", exact: true }).click();
  await expect(metrics).not.toHaveText(before);
  await expect(
    page.getByText("Last 7 days · Logged totals", { exact: false }),
  ).toBeVisible();
  await page.goto("/app/discovery");
  await page.getByRole("button", { name: "Track", exact: true }).click();
  await expect(
    page.getByRole("columnheader", { name: "Track", exact: true }),
  ).toHaveAttribute("aria-sort", "ascending");
  await page.getByRole("button", { name: "Track", exact: true }).click();
  await expect(
    page.getByRole("columnheader", { name: "Track", exact: true }),
  ).toHaveAttribute("aria-sort", "descending");
  await page
    .getByRole("button", { name: /View details/ })
    .first()
    .click();
  const dialog = page.getByRole("dialog");
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    expect(
      await dialog.evaluate((el) => el.contains(document.activeElement)),
    ).toBe(true);
  }
  await page.keyboard.press("Escape");
  await page.goto("/app/statistics");
  for (const label of [
    "Ready · Crossover pace",
    "Inconclusive · Hill repeats",
    "Draft · Route order",
    "Collecting · Cadence",
  ]) {
    await page
      .getByLabel("Experiment", { exact: true })
      .selectOption({ label });
    await expect(page.locator("article .badge")).toHaveText(
      label.split(" · ")[0],
    );
  }
  await page
    .getByLabel("Experiment", { exact: true })
    .selectOption({ label: "Ready · Crossover pace" });
  await expect(page.getByText("6 matched pairs · −1.0 s/km")).toBeVisible();
});

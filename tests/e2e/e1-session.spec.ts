import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function choose(page: Page, name: string) {
  await page.goto("/#/auth/sign-in");
  await page.getByRole("button", { name: `Wejdź jako ${name}`, exact: true }).click();
}

for (const width of [1280, 390]) {
  test(`E1 session: facilitator setup, recruiter TOP 3 with card on one offer, export at ${width}px`, async ({
    page,
  }) => {
    const external: string[] = [];
    page.on("request", (request) => {
      if (!request.url().startsWith("http://127.0.0.1:3106")) external.push(request.url());
    });
    await page.setViewportSize({ width, height: 900 });
    await choose(page, "Prowadzący");
    await expect(page).toHaveURL(/#\/app\/case/);
    await page.getByRole("button", { name: "Wczytaj scenariusz E1", exact: true }).click();
    await expect(page.getByText("wczytany (12 zgłoszeń, 2 oferty)")).toBeVisible();
    const variant = page.getByRole("group", { name: "Wariant kart" }).getByRole("button").first();
    const cardJob = (await variant.innerText()).trim();
    await variant.click();
    await expect(variant).toHaveAttribute("aria-pressed", "true");

    await choose(page, "Karolina Wiśniewska");
    const withCard: boolean[] = [];
    for (;;) {
      await page.goto("/#/app/oferty");
      const link = page.getByRole("link", { name: /Wybierz do rozmów/ }).first();
      if (!(await link.count())) break;
      await link.click();
      await expect(page.getByRole("heading", { name: "Wybór do rozmów" })).toBeVisible();
      withCard.push((await page.getByRole("region", { name: "Karta Wdrożenia" }).count()) > 0);
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      expect(axe.violations.map((v) => v.id)).toEqual([]);
      for (let k = 0; k < 3; k++) {
        await page.getByRole("button", { name: "Zaproś na rozmowę", exact: true }).first().click();
        await page
          .getByLabel("Dlaczego ta osoba? (jedno zdanie)")
          .nth(k)
          .fill("Opisany konkretny wynik wdrożenia.");
      }
      await expect(
        page.getByRole("button", { name: "Zaproś na rozmowę", exact: true }).first(),
      ).toBeDisabled();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await page.getByRole("button", { name: "Zapisz wybór", exact: true }).click();
      await expect(page.getByRole("heading", { name: "Twoja trójka do rozmów" })).toBeVisible();
    }
    expect(withCard).toHaveLength(2);
    expect(withCard.filter(Boolean)).toHaveLength(1);

    await page.reload();
    await choose(page, "Prowadzący");
    await expect(page.getByText("2 / 2")).toBeVisible();
    await expect(page.getByText(`${cardJob}: z kartą`, { exact: false })).toBeVisible();
    const downloaded = page.waitForEvent("download");
    await page.getByRole("button", { name: /Pobierz/ }).click();
    expect((await downloaded).suggestedFilename()).toMatch(/^e1-sesja-.*\.json$/);
    expect(external).toEqual([]);
  });
}

import { expect, test } from "./fixtures";

const sizes = "--m3e-loading-indicator-active-indicator-size: 30px; --m3e-loading-indicator-container-size: 60px;";

test.describe("m3e-loading-indicator", () => {
  test("exposes an indeterminate progressbar", async ({ page, render }) => {
    await render(`<m3e-loading-indicator aria-label="Loading"></m3e-loading-indicator>`);
    const indicator = page.getByRole("progressbar", { name: "Loading" });

    await expect(indicator).toHaveAttribute("aria-valuemin", "0");
    await expect(indicator).toHaveAttribute("aria-valuemax", "100");
    await expect(indicator).not.toHaveAttribute("aria-valuenow");
  });

  test("sizes the uncontained and contained variants from their tokens", async ({ page, render }) => {
    await render(`
      <m3e-loading-indicator id="default" style="${sizes}"></m3e-loading-indicator>
      <m3e-loading-indicator id="contained" variant="contained" style="${sizes}"></m3e-loading-indicator>
      <m3e-loading-indicator id="invalid" variant="bogus" style="${sizes}"></m3e-loading-indicator>
    `);

    await expect(page.locator("#default")).toHaveCSS("width", "30px");
    await expect(page.locator("#contained")).toHaveCSS("width", "60px");
    await expect(page.locator("#invalid")).toHaveCSS("width", "30px");
  });

  test("updates its size when the variant attribute changes", async ({ page, render }) => {
    await render(`<m3e-loading-indicator style="${sizes}"></m3e-loading-indicator>`);
    const indicator = page.locator("m3e-loading-indicator");

    await indicator.evaluate((element) => element.setAttribute("variant", "contained"));
    await expect(indicator).toHaveCSS("width", "60px");

    await indicator.evaluate((element) => element.setAttribute("variant", "uncontained"));
    await expect(indicator).toHaveCSS("width", "30px");
  });

  test("morphs while indeterminate, follows pull progress without transition, and resumes afterward", async ({ page, render }) => {
    await render(`<m3e-loading-indicator></m3e-loading-indicator>`);
    const indicator = page.locator("m3e-loading-indicator");
    const shape = () => indicator.evaluate((element) => getComputedStyle(element.shadowRoot!.querySelector(".active-indicator")!).clipPath);

    const initialShape = await shape();
    await expect.poll(shape).not.toBe(initialShape);

    await indicator.evaluate((element) => element.setAttribute("pull-progress", "0.5"));
    const pullState = await indicator.evaluate((element) => {
      const wrapper = element.shadowRoot!.querySelector(".active-indicator-wrapper") as HTMLElement;
      return { transform: getComputedStyle(wrapper).transform, transition: getComputedStyle(wrapper).transitionProperty };
    });
    expect(pullState.transform).toMatch(/^matrix\(0, -1, 1, 0,/);
    expect(pullState.transition).not.toContain("transform");

    await indicator.evaluate((element) => element.removeAttribute("pull-progress"));
    const resumedShape = await shape();
    await expect.poll(shape).not.toBe(resumedShape);
  });

  test("does not animate when initially pulled", async ({ page, render }) => {
    await render(`<m3e-loading-indicator pull-progress="1"></m3e-loading-indicator>`);
    const indicator = page.locator("m3e-loading-indicator");

    await expect.poll(() => indicator.evaluate((element) => element.shadowRoot!.getAnimations().length)).toBe(0);
  });

  test("resumes animating after being reconnected", async ({ page, render }) => {
    await render(`<m3e-loading-indicator></m3e-loading-indicator>`);
    const indicator = page.locator("m3e-loading-indicator");

    const beforeReconnect = await indicator.evaluate((element) => getComputedStyle(element.shadowRoot!.querySelector(".active-indicator")!).clipPath);
    await indicator.evaluate((element) => {
      const parent = element.parentElement!;
      element.remove();
      parent.append(element);
    });
    await expect
      .poll(() => indicator.evaluate((element) => getComputedStyle(element.shadowRoot!.querySelector(".active-indicator")!).clipPath))
      .not.toBe(beforeReconnect);
  });
});

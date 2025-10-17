import { Page } from "puppeteer";

export async function checkForErrors(page: Page): Promise<string | null> {
  const errorText = await page.evaluate((selector) => {
    const errorElements = document.querySelectorAll(selector);
    const visibleErrors = Array.from(errorElements)
      .filter((el) => {
        const style = window.getComputedStyle(el as HTMLElement);
        return style.display !== "none" && style.visibility !== "hidden";
      })
      .map((el) => el.textContent?.trim())
      .filter((text) => text && text.length > 0);

    return visibleErrors.length > 0 ? visibleErrors.join("; ") : null;
  }, ".error.pageLevel");

  return errorText;
}
import { Page } from "puppeteer";
import { LOGIN_CONFIG } from "../logicConfig";

export async function takeErrorScreenshot(page: Page): Promise<void> {
  try {
    await page.screenshot({
      path: `${LOGIN_CONFIG.ERROR_SCREENSHOT}.png`,
      fullPage: true,
    });
    console.log(`[Error] Screenshot saved to ${LOGIN_CONFIG.ERROR_SCREENSHOT}`);
  } catch (err) {
    console.error("[Error] Failed to take screenshot:", err);
  }
}

import path from "path";
import fs from "fs";
import { Page } from "puppeteer";
import { LOGIN_CONFIG } from "../logicConfig";

export async function saveCookies(page: Page): Promise<void> {
  console.log("[Cookies] Retrieving cookies...");
  const cookies = await page.cookies();

  console.log(`[Cookies] Found ${cookies.length} cookie(s)`);

  const cookiesPath = path.resolve(LOGIN_CONFIG.COOKIES_FILE);
  fs.writeFileSync(cookiesPath, JSON.stringify(cookies, null, 2));

  console.log(`[Cookies] ✓ Successfully saved to: ${cookiesPath}`);
  console.log("[Cookies] Cookie details:");
  cookies.forEach((cookie) => {
    console.log(
      `  - ${cookie.name}: ${cookie.httpOnly ? "HttpOnly" : "Regular"}, ${
        cookie.secure ? "Secure" : "Insecure"
      }`
    );
  });
}

import * as fs from "fs";
import * as path from "path";
import { LOGIN_CONFIG } from "../logicConfig";
import { Page } from "puppeteer";

/**
 * Clean and prepare cookies for Puppeteer
 * Removes unsupported fields and converts session cookies
 */
function prepareCookiesForPuppeteer(cookies: any[]): any[] {
  return cookies.map((cookie) => {
    const cleaned: any = {
      name: cookie.name,
      value: cookie.value,
      domain: cookie.domain,
      path: cookie.path,
      secure: cookie.secure,
      httpOnly: cookie.httpOnly,
      sameSite: cookie.sameSite || "Lax",
    };

    // Handle session cookies (expires: -1)
    if (cookie.expires && cookie.expires !== -1) {
      cleaned.expires = cookie.expires;
    } else {
      // Session cookie - set to expire in 24 hours
      cleaned.expires = Math.floor(Date.now() / 1000) + 86400;
    }

    return cleaned;
  });
}

export async function loadCookies(page: Page): Promise<boolean> {
  const cookiesPath = path.resolve(LOGIN_CONFIG.COOKIES_FILE);

  if (!fs.existsSync(cookiesPath)) {
    console.log("[Cookies] No cookies file found");
    return false;
  }

  try {
    const cookiesString = fs.readFileSync(cookiesPath, "utf8");
    const cookies = JSON.parse(cookiesString);

    if (!Array.isArray(cookies) || cookies.length === 0) {
      console.log("[Cookies] Empty or invalid cookies file");
      return false;
    }

    console.log(`[Cookies] Found ${cookies.length} cookie(s) in file`);

    // Clean cookies for Puppeteer
    const cleanedCookies = prepareCookiesForPuppeteer(cookies);

    // Get browser context and set cookies
    const browser = page.browser();
    const context = browser.defaultBrowserContext();

    console.log(
      `[Cookies] Setting ${cleanedCookies.length} cookie(s) via browser context...`
    );

    // Set cookies one by one to avoid issues
    for (const cookie of cleanedCookies) {
      try {
        await context.setCookie(cookie);
        console.log(`[Cookies]   ✓ Set: ${cookie.name}`);
      } catch (err) {
        console.error(`[Cookies]   ✗ Failed to set ${cookie.name}:`, err);
      }
    }

    console.log("[Cookies] ✓ All cookies set successfully");
    return true;
  } catch (error) {
    console.error("[Cookies] Failed to load cookies:", error);
    return false;
  }
}

/**
 * Check if cookies are still valid by navigating to the site
 * and verifying we're logged in
 */
export async function verifyCookies(page: Page): Promise<boolean> {
  console.log("[Cookies] Verifying session...");

  try {
    // Navigate to the main page to verify cookies work
    console.log("[Cookies] Navigating to verify session...");
    await page.goto("https://www.usvisascheduling.com/en-US/", {
      waitUntil: "networkidle2",
      timeout: LOGIN_CONFIG.NAVIGATION_TIMEOUT,
    });

    const currentUrl = page.url();
    console.log(`[Cookies] Current URL: ${currentUrl}`);

    // Check if we're on the login page
    const isLoginPage = await page.$("#signInName").catch(() => null);

    if (isLoginPage) {
      console.log("[Cookies] ✗ Session invalid - login form detected");
      return false;
    }

    // Check for security questions page
    const hasSecurityQuestions = await page
      .$('p.textInParagraph[id*="kbq"]')
      .catch(() => null);

    if (hasSecurityQuestions) {
      console.log("[Cookies] ✗ Session invalid - security questions page");
      return false;
    }

    // Check if URL is still on auth pages
    if (
      currentUrl.includes("b2clogin.com") ||
      currentUrl.includes("login") ||
      currentUrl.includes("signin")
    ) {
      console.log("[Cookies] ✗ Session invalid - still on auth page");
      return false;
    }

    console.log("[Cookies] ✓ Session is valid!");
    return true;
  } catch (error) {
    console.error("[Cookies] Verification failed:", error);
    return false;
  }
}

/**
 * Try to authenticate using saved cookies
 * Returns true if successful, false if login is required
 */
export async function tryAuthWithCookies(
  page: Page
): Promise<boolean> {
  console.log("=".repeat(60));
  console.log("Attempting authentication with saved cookies");
  console.log("=".repeat(60));

  // Try to load cookies
  const cookiesLoaded = await loadCookies(page);

  if (!cookiesLoaded) {
    console.log("[Cookies] No valid cookies available - login required");
    return false;
  }

  // Verify cookies are still valid
  const isValid = await verifyCookies(page);

  if (!isValid) {
    console.log("[Cookies] Session expired - login required");
    return false;
  }

  console.log("=".repeat(60));
  console.log("✓ Authenticated successfully with cookies!");
  console.log("=".repeat(60));
  return true;
}

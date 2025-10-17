import puppeteer, { Browser, Page } from "puppeteer";
import StealthPlugin from "puppeteer-extra-plugin-stealth";
import puppeteerExtra from "puppeteer-extra";
import { LOGIN_CONFIG } from "./logicConfig";
import { tryAuthWithCookies } from "./fillers/checkCookies";
import { performLogin } from "./script/login";

puppeteerExtra.use(StealthPlugin());

async function launchBrowser(
  proxyUrl?: string
): Promise<{ browser: Browser; page: Page }> {
  const launchOptions: any = {
    headless: LOGIN_CONFIG.HEADLESS,
    slowMo: LOGIN_CONFIG.SLOW_MO,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-blink-features=AutomationControlled",
      "--disable-web-security",
      "--disable-features=IsolateOrigins,site-per-process",
    ],
  };

  // Add proxy if provided
  if (proxyUrl) {
    launchOptions.args.push(`--proxy-server=${proxyUrl}`);
    console.log(`[Browser] Using proxy: ${proxyUrl}`);
  }

  // Launch browser with stealth
  const browser = await puppeteerExtra.launch(launchOptions);
  const page = await browser.newPage();

  // Set realistic user agent
  await page.setUserAgent(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
  );

  // Set viewport
  await page.setViewport({ width: 1280, height: 800 });

  return { browser, page };
}

/**
 * Authenticate with proxy if needed
 */
async function authenticateProxy(
  page: Page,
  username: string,
  password: string
): Promise<void> {
  await page.authenticate({
    username,
    password,
  });
  console.log("[Proxy] Authenticated successfully");
}

/**
 * Main entry point
 * Tries cookie authentication first, falls back to full login if needed
 * Supports proxy configuration
 */
async function main(): Promise<void> {
  let browser: Browser | null = null;

  try {
    console.log("=".repeat(60));
    console.log("Starting Authentication");
    console.log("=".repeat(60));

    // Validate configuration
    if (
      LOGIN_CONFIG.CREDENTIALS.username === "your-username-here" ||
      LOGIN_CONFIG.CREDENTIALS.password === "your-password-here"
    ) {
      throw new Error("Configure CREDENTIALS or set environment variables");
    }

    // Get proxy configuration from environment or config
    const proxyUrl = process.env.PROXY_URL; // e.g., "http://proxy.example.com:8080"
    const proxyUsername = process.env.PROXY_USERNAME;
    const proxyPassword = process.env.PROXY_PASSWORD;

    // Launch browser with stealth
    console.log(`[Browser] Launching (headless: ${LOGIN_CONFIG.HEADLESS})...`);
    const { browser: launchedBrowser, page } = await launchBrowser(proxyUrl);
    browser = launchedBrowser;

    // Authenticate proxy if credentials provided
    if (proxyUrl && proxyUsername && proxyPassword) {
      await authenticateProxy(page, proxyUsername, proxyPassword);
    }

    // Try authentication with cookies first
   /*  const isLoggedIn = await tryAuthWithCookies(page);
    if (!isLoggedIn) {
      console.log("[Auth] Cookie auth failed, performing full login...");
    } */
    await performLogin(page);


    console.log("=".repeat(60));
    console.log("✓ Authentication successful!");
    console.log("=".repeat(60));
  } catch (error) {
    console.error("=".repeat(60));
    console.error("✗ Authentication failed!");
    console.error("=".repeat(60));
    console.error("Error:", error);

    // Cleanup browser on error

    throw error;
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error("Unhandled error:", error);
    process.exit(1);
  });
}

export { main, launchBrowser, authenticateProxy };

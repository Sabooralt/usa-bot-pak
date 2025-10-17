import { LOGIN_CONFIG } from "../logicConfig";
import { solveCaptcha } from "../fillers/solveCaptcha";
import { takeErrorScreenshot } from "../fillers/takeErrorScreenshot";
import { fillLoginForm } from "../fillers/fillLoginForm";
import { handleSecurityQuestions } from "../fillers/handleSecurityQuestions";
import { saveCookies } from "../fillers/saveCookies";
import { checkForErrors } from "../fillers/checkForErrors";
import { Page } from "puppeteer";
const SELECTORS = {
  username: "#signInName",
  password: "#password",
  captchaImage: "#captchaImage",
  captchaInput: "#extension_atlasCaptchaResponse",
  captchaToken: "#extension_atlasCaptchaToken",
  captchaRefresh: "#captchaRefreshImage",
  submitButton: "#continue",
  cancelButton: "#cancel",
  errorPageLevel: ".error.pageLevel",
  errorItemLevel: ".error.itemLevel",

  securityQuestionInputs:
    'input[type="text"]:not(#signInName):not(#extension_atlasCaptchaResponse)',
  securitySubmitButton: 'button[type="submit"]',
};

async function waitForSelector(
  page: Page,
  selector: string,
  timeout?: number
): Promise<void> {
  try {
    await page.waitForSelector(selector, {
      timeout: timeout || LOGIN_CONFIG.SELECTOR_TIMEOUT,
      visible: true,
    });
  } catch (error) {
    throw new Error(`Timeout waiting for selector: ${selector}`);
  }
}

async function performLogin(page: Page): Promise<void> {
  try {
    console.log("=".repeat(60));
    console.log("Starting Login Automation");
    console.log("=".repeat(60));

    if (
      LOGIN_CONFIG.CREDENTIALS.username === "your-username-here" ||
      LOGIN_CONFIG.CREDENTIALS.password === "your-password-here"
    ) {
      throw new Error(
        "Please LOGIN_CONFIGure CREDENTIALS in the script or set environment variables"
      );
    }

    console.log(`[Browser] Navigating to ${LOGIN_CONFIG.LOGIN_URL}...`);
    await page.goto(LOGIN_CONFIG.LOGIN_URL, {
      waitUntil: "networkidle2",
      timeout: LOGIN_CONFIG.NAVIGATION_TIMEOUT,
    });

    console.log("[Login] Waiting for login form...");
    await waitForSelector(page, SELECTORS.username);
    await waitForSelector(page, SELECTORS.password);
    await waitForSelector(page, SELECTORS.captchaImage);

    // Fill login form
    await fillLoginForm(page);

    // Submit form
    console.log("[Login] Submitting form...");
    await Promise.all([
      page.click(SELECTORS.submitButton),
      page
        .waitForNavigation({
          waitUntil: "networkidle2",
          timeout: LOGIN_CONFIG.NAVIGATION_TIMEOUT,
        })
        .catch(() =>
          console.log("[Login] Navigation timeout (may be expected)")
        ),
    ]);

    const errorMessage = await checkForErrors(page);
    if (errorMessage) {
      throw new Error(`Login failed: ${errorMessage}`);
    }

    await handleSecurityQuestions(page);

    await new Promise((resolve) => setTimeout(resolve, 2000));

    const currentUrl = page.url();
    console.log(`[Status] Current URL: ${currentUrl}`);

    // Save cookies
    await saveCookies(page);

    console.log("=".repeat(60));
    console.log("✓ Login automation completed successfully!");
    console.log("=".repeat(60));
  } catch (error) {
    console.error("=".repeat(60));
    console.error("✗ Login automation failed!");
    console.error("=".repeat(60));
    console.error("Error:", error);

    if (page) {
      await takeErrorScreenshot(page);
    }
  }
}

export { performLogin, solveCaptcha, saveCookies };

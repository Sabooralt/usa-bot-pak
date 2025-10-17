import { Page } from "puppeteer";
import { LOGIN_CONFIG } from "../logicConfig";
import { checkForErrors } from "./checkForErrors";

const delay = async (ms: number) => new Promise((res) => setTimeout(res, ms));

const SECURITY_SELECTORS = {
  // All possible question paragraph IDs
  questionParagraphs: 'p.textInParagraph[id*="kbq"]',

  // All possible answer input IDs
  answerInputs: 'input[id*="kba"][id$="_response"]',

  submitButton: 'button#continue[type="submit"]',

  errorPageLevel: ".error.pageLevel",
  errorItemLevel: ".error.itemLevel",
};

function findAnswer(questionText: string): string | null {
  const questionLower = questionText.toLowerCase();

  console.log(`[Security] Analyzing: "${questionText}"`);

  if (questionLower.includes("mother") && questionLower.includes("maiden")) {
    console.log(`[Security] → mother_maiden_name`);
    return LOGIN_CONFIG.SECURITY_ANSWERS["mother_maiden_name"];
  }

  if (questionLower.includes("childhood") && questionLower.includes("hero")) {
    console.log(`[Security] → childhood_hero`);
    return LOGIN_CONFIG.SECURITY_ANSWERS["childhood_hero"];
  }

  if (
    questionLower.includes("high school") ||
    questionLower.includes("school")
  ) {
    console.log(`[Security] → high_school`);
    return LOGIN_CONFIG.SECURITY_ANSWERS["high_school"];
  }

  if (questionLower.includes("mother")) {
    console.log(`[Security] → mother_maiden_name (keyword)`);
    return LOGIN_CONFIG.SECURITY_ANSWERS["mother_maiden_name"];
  }

  if (questionLower.includes("hero")) {
    console.log(`[Security] → childhood_hero (keyword)`);
    return LOGIN_CONFIG.SECURITY_ANSWERS["childhood_hero"];
  }

  if (questionLower.includes("school")) {
    console.log(`[Security] → high_school (keyword)`);
    return LOGIN_CONFIG.SECURITY_ANSWERS["high_school"];
  }

  console.error(`[Security] ⚠ No match: "${questionText}"`);
  return null;
}

export async function handleSecurityQuestions(page: Page): Promise<boolean> {
  console.log("[Security] Checking for security questions...");

  try {
    // Check if security questions page exists
    const questionElements = await page.$$(
      SECURITY_SELECTORS.questionParagraphs
    );

    if (questionElements.length === 0) {
      console.log("[Security] No security questions detected");
      return false;
    }

    console.log(`[Security] ✓ Found ${questionElements.length} question(s)`);

    // Extract all question texts
    const questions = await page.evaluate((selector) => {
      const elements = document.querySelectorAll(selector);
      return Array.from(elements).map((el) => ({
        text: el.textContent?.trim() || "",
        id: el.id,
      }));
    }, SECURITY_SELECTORS.questionParagraphs);

    // Get all answer inputs
    const answerInputs = await page.$$(SECURITY_SELECTORS.answerInputs);

    console.log(
      `[Security] Questions: ${questions.length}, Inputs: ${answerInputs.length}`
    );

    if (questions.length !== answerInputs.length) {
      console.warn(
        `[Security] Mismatch: ${questions.length} questions vs ${answerInputs.length} inputs`
      );
    }

    // Log all questions
    questions.forEach((q, i) => {
      console.log(`[Security] Q${i + 1}: "${q.text}"`);
    });

    // Find answers for all questions
    const answers: string[] = [];
    for (const question of questions) {
      const answer = findAnswer(question.text);
      if (!answer) {
        throw new Error(`No answer for: "${question.text}"`);
      }
      answers.push(answer);
    }

    // Fill all answers
    for (let i = 0; i < Math.min(answers.length, answerInputs.length); i++) {
      const answer = answers[i];
      const input = answerInputs[i];

      console.log(`[Security] Filling A${i + 1}: "${answer}"`);

      // Clear and fill
      await input.click({ clickCount: 3 });
      await input.type(answer);

      // Verify
      const filled = await input.evaluate(
        (el) => (el as HTMLInputElement).value.length > 0
      );
      console.log(`[Security] A${i + 1} filled: ${filled ? "✓" : "✗"}`);
    }

    // Check button state
    const isEnabled = await page.$eval(
      SECURITY_SELECTORS.submitButton,
      (btn) => !(btn as HTMLButtonElement).disabled
    );
    console.log(`[Security] Button enabled: ${isEnabled ? "✓" : "✗"}`);

    if (!isEnabled) {
      throw new Error("Submit button disabled");
    }

    // Submit
    console.log("[Security] Submitting...");
    await Promise.all([
      page.click(SECURITY_SELECTORS.submitButton),
      page
        .waitForNavigation({
          waitUntil: "networkidle2",
          timeout: LOGIN_CONFIG.NAVIGATION_TIMEOUT,
        })
        .catch(() => console.log("[Security] Nav timeout (expected)")),
    ]);

    // Check for errors
    const errorMessage = await checkForErrors(page);
    if (errorMessage) {
      throw new Error(`Security failed: ${errorMessage}`);
    }

    // Verify we left the page
    const stillThere = await page.$(SECURITY_SELECTORS.questionParagraphs);
    if (stillThere) {
      throw new Error("Still on security page after submit");
    }

    console.log("[Security] ✓ Complete");
    return true;
  } catch (error) {
    console.error("[Security] ✗ Failed:", error);

    try {
      await page.screenshot({ path: "security-error.png", fullPage: true });
      console.log("[Security] Screenshot: security-error.png");
    } catch (e) {
      console.error("[Security] Screenshot failed:", e);
    }

    throw error;
  }
}

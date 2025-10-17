import { Page } from "puppeteer";
import { LOGIN_CONFIG } from "../logicConfig";
import { solveCaptcha } from "./solveCaptcha";

const delay = async (ms: number) => new Promise((res) => setTimeout(res, ms));
export async function fillLoginForm(page: Page): Promise<void> {
  console.log("[Login] Filling username...");
  await page.type("#signInName", LOGIN_CONFIG.CREDENTIALS.username);

  console.log("[Login] Filling password...");
  await page.type("#password", LOGIN_CONFIG.CREDENTIALS.password);

  await delay(2000);

  console.log("[Login] Extracting captcha image...");
  const captchaBase64 = await page.evaluate((selector) => {
    const img = document.querySelector(selector) as HTMLImageElement;
    if (!img) throw new Error("Captcha image not found");
    return img.src;
  }, "#captchaImage");

  let base64Image = captchaBase64;
  if (captchaBase64.startsWith("blob:")) {
    console.log("[Login] Converting blob URL to base64...");
    base64Image = await page.evaluate(async (blobUrl) => {
      const response = await fetch(blobUrl);
      const blob = await response.blob();
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
    }, captchaBase64);
  }

  const captchaText = await solveCaptcha(base64Image);

  console.log("[Login] Filling captcha text...");
  await page.type("#extension_atlasCaptchaResponse", captchaText);
}

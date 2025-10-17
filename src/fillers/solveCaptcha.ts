import { LOGIN_CONFIG } from "../logicConfig";

export async function solveCaptcha(base64Image: string): Promise<string> {
  const maxRetries = 3;
  const retryDelay = 2000;

  const cleanedImage = base64Image.replace(
    /^data:image\/(png|jpg|jpeg|gif);base64,/,
    ""
  );

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`[Captcha] Solving attempt ${attempt}/${maxRetries}...`);

      const response = await fetch(LOGIN_CONFIG.CAPTCHA_API.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userid: LOGIN_CONFIG.CAPTCHA_API.userid,
          apikey: LOGIN_CONFIG.CAPTCHA_API.apikey,
          data: cleanedImage,
        }),
      });

      if (!response.ok) {
        throw new Error(`API returned status ${response.status}`);
      }

      const data = await response.json();

      if (data && data.result) {
        console.log(`[Captcha] Solved: "${data.result}"`);
        return data.result;
      }

      throw new Error(`Invalid API response: ${JSON.stringify(data)}`);
    } catch (error) {
      console.error(`[Captcha] Attempt ${attempt} failed:`, error);

      if (attempt < maxRetries) {
        const delay = retryDelay * Math.pow(2, attempt - 1); // Exponential backoff
        console.log(`[Captcha] Retrying in ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      } else {
        throw new Error(
          `Failed to solve captcha after ${maxRetries} attempts: ${error}`
        );
      }
    }
  }

  throw new Error("Captcha solving failed");
}

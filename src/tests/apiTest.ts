import fs from "fs";
import puppeteer from "puppeteer";

const cookies = JSON.parse(fs.readFileSync("./cookies.json", "utf-8"));

(async () => {
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();
  await page.setCookie(...cookies);
  await page.goto("https://www.usvisascheduling.com/en-US/", {
    waitUntil: "networkidle2",
  });

  // Make the API request *inside* the authenticated browser session
  const response = await page.evaluate(async () => {
    const body = {
      primaryId: "3113f982-b188-f011-9bb7-001dd803c697",
      applications: [
        "3113f982-b188-f011-9bb7-001dd803c697",
        "aee30d17-b288-f011-9bb7-001dd803c697",
      ],
      scheduleDayId: "",
      scheduleEntryId: "",
      postId: "be6af614-b0db-ec11-a7b4-001dd80234f6",
      isReschedule: "true",
    };

    const res = await fetch(
      "https://www.usvisascheduling.com/en-US/custom-actions/?route=/api/v1/schedule-group/get-family-consular-schedule-days&appd=cf48b55d-2287-f011-b4cc-001dd806434b&cacheString=1760541370057",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );
    return await res.json();
  });

  console.log(response);
})();

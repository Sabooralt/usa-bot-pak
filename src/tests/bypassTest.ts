import { connect } from "rebrowser-puppeteer";

async function testCloudflareBypass() {
  console.log(
    "🚀 Starting Cloudflare bypass test with Rebrowser-Puppeteer...\n"
  );

  const browser = await connect({
    // Rebrowser will automatically use an undetectable browser
    headless: false, // Set to true for headless mode
  });

  try {
    const page = await browser.newPage();

    // Set a realistic viewport
    await page.setViewport({ width: 1920, height: 1080 });

    // Test URL - using a known Cloudflare-protected site
    const testUrl = "https://nowsecure.nl"; // Known Cloudflare challenge page

    console.log(`📍 Navigating to: ${testUrl}`);

    const response = await page.goto(testUrl, {
      waitUntil: "networkidle2",
      timeout: 30000,
    });

    console.log(`📊 Response status: ${response.status()}\n`);

    // Wait a bit for any redirects or challenges
    await page.waitForTimeout(5000);

    // Check current URL (might redirect to challenge)
    const currentUrl = page.url();
    console.log(`🔗 Current URL: ${currentUrl}`);

    // Check for Cloudflare challenge indicators
    const pageContent = await page.content();
    const title = await page.title();

    console.log(`📄 Page title: ${title}\n`);

    // Detection checks
    const checks = {
      hasChallengeTitle:
        title.toLowerCase().includes("just a moment") ||
        title.toLowerCase().includes("attention required"),
      hasTurnstile:
        pageContent.includes("turnstile") ||
        pageContent.includes("cf-turnstile"),
      hasCloudflareChallenge:
        pageContent.includes("cf-challenge") ||
        pageContent.includes("cf_challenge"),
      hasChallengeForm: pageContent.includes("challenge-form"),
      hasRayId:
        pageContent.includes("Ray ID") || pageContent.includes("ray_id"),
      hasCloudflareJS:
        pageContent.includes("cloudflare") && pageContent.includes("challenge"),
    };

    // Check for cf_clearance cookie
    const cookies = await page.cookies();
    const cfClearance = cookies.find((c: any) => c.name === "cf_clearance");

    console.log("🔍 CLOUDFLARE DETECTION RESULTS:");
    console.log("================================");
    console.log(
      `${checks.hasChallengeTitle ? "❌" : "✅"} Challenge Title Detected: ${
        checks.hasChallengeTitle
      }`
    );
    console.log(
      `${checks.hasTurnstile ? "❌" : "✅"} Turnstile Detected: ${
        checks.hasTurnstile
      }`
    );
    console.log(
      `${checks.hasChallengeForm ? "❌" : "✅"} Challenge Form Detected: ${
        checks.hasChallengeForm
      }`
    );
    console.log(
      `${checks.hasCloudflareJS ? "❌" : "✅"} Cloudflare JS Challenge: ${
        checks.hasCloudflareJS
      }`
    );
    console.log(
      `${checks.hasRayId ? "❌" : "✅"} Ray ID Found: ${checks.hasRayId}`
    );
    console.log(
      `${cfClearance ? "✅" : "❌"} cf_clearance Cookie: ${
        cfClearance ? "PRESENT" : "NOT FOUND"
      }`
    );

    if (cfClearance) {
      console.log(`   └─ Value: ${cfClearance.value.substring(0, 20)}...`);
      console.log(
        `   └─ Expires: ${new Date(
          cfClearance.expires * 1000
        ).toLocaleString()}`
      );
    }

    console.log("\n📋 ALL COOKIES:");
    cookies.forEach((cookie: any) => {
      console.log(
        `   - ${cookie.name}: ${cookie.value.substring(0, 30)}${
          cookie.value.length > 30 ? "..." : ""
        }`
      );
    });

    // Check for automation detection
    const automationDetected = await page.evaluate(() => {
      return {
        webdriver: navigator.webdriver,

        hasPermissions: !!navigator.permissions,
        languages: navigator.languages,
        plugins: navigator.plugins.length,
      };
    });

    console.log("\n🤖 AUTOMATION DETECTION:");
    console.log("========================");
    console.log(`navigator.webdriver: ${automationDetected.webdriver}`);
    console.log(`window.chrome: ${automationDetected.hasChrome}`);
    console.log(`navigator.permissions: ${automationDetected.hasPermissions}`);
    console.log(
      `navigator.languages: ${automationDetected.languages.join(", ")}`
    );
    console.log(`Plugins count: ${automationDetected.plugins}`);

    // Final verdict
    const isBlocked = Object.values(checks).some((v) => v === true);

    console.log("\n" + "=".repeat(50));
    if (isBlocked) {
      console.log("❌ BLOCKED: Cloudflare challenge detected");
      console.log("Rebrowser is NOT bypassing Cloudflare protection");
      if (checks.hasTurnstile) {
        console.log("   └─ Turnstile CAPTCHA may require human interaction");
      }
    } else if (cfClearance) {
      console.log("✅ SUCCESS: cf_clearance cookie obtained!");
      console.log("Rebrowser-Puppeteer is bypassing Cloudflare! 🎉");
      console.log(
        `   └─ Cookie expires: ${new Date(
          cfClearance.expires * 1000
        ).toLocaleString()}`
      );
    } else {
      console.log(
        "⚠️  UNCLEAR: No challenge detected, but no cf_clearance either"
      );
      console.log(
        "The site might not have Cloudflare enabled or uses different protection"
      );
    }
    console.log("=".repeat(50));

    // Take a screenshot for manual verification
    await page.screenshot({
      path: "rebrowser-cloudflare-test.png",
      fullPage: true,
    });
    console.log("\n📸 Screenshot saved as rebrowser-cloudflare-test.png");

    // Keep browser open for 5 seconds to observe
    console.log("\n⏳ Keeping browser open for 5 seconds...");
    await page.waitForTimeout(5000);
  } catch (error) {
    console.error("❌ Error during test:", error);
  }
}

// Run the test
testCloudflareBypass()
  .then(() => {
    console.log("\n✨ Test completed");
  })
  .catch((err) => {
    console.error("Fatal error:", err);
  });

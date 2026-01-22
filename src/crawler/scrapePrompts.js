const puppeteer = require("puppeteer");
const Prompt = require("../models/prompts");

const scrapePrompts = async () => {
    const browser = await puppeteer.launch({
        headless: false,
        slowMo: 40,
    });

    const page = await browser.newPage();

    await page.goto("https://gemini-prompts.vercel.app", {
        waitUntil: "networkidle0",
    });

    await page.waitForSelector("button", { timeout: 15000 });

    await page.evaluate(() => {
        const btn = Array.from(document.querySelectorAll("button"))
            .find(b =>
                b.innerText.toLowerCase().includes("browse all prompts")
            );

        if (btn) btn.click();
    });

    await page.waitForSelector("p", { timeout: 15000 });

    await page.evaluate(async () => {
        for (let i = 0; i < 6; i++) {
            window.scrollBy(0, window.innerHeight);
            await new Promise(r => setTimeout(r, 1000));
        }
    });

    const prompts = await page.evaluate(() => {
        return Array.from(document.querySelectorAll("p"))
            .map(p => p.innerText.trim())
            .filter(text =>
                text.length > 100 &&
                (
                    text.startsWith("Generate") ||
                    text.startsWith("Take") ||
                    text.startsWith("Create") ||
                    text.startsWith("An ")
                )
            )
            .map(prompt => ({
                prompt,
                sourceUrl: location.href,
            }));
    });

    console.log("Prompts found:", prompts.length);

    if (prompts.length > 0) {
        await Prompt.insertMany(prompts);
        console.log("prompts saved to MongoDB");
    }

    await browser.close();
};

module.exports = scrapePrompts;

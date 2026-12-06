// Converte um HTML em PDF A4 (margens ABNT: 3 cm esq./sup., 2 cm dir./inf.) com o Chrome local.
import { createRequire } from "node:module";
const require = createRequire("/tmp/pt/");
const puppeteer = require("puppeteer-core");
const [, , input, output] = process.argv;
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
const page = await browser.newPage();
await page.goto("file://" + input, { waitUntil: "load" });
await page.pdf({ path: output, format: "A4", printBackground: true, preferCSSPageSize: true });
await browser.close();

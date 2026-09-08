/* Optional browser regression check. Requires Playwright; the studio itself does not. */
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

const url = pathToFileURL(path.join(__dirname, "index.html")).href;
const key = "globehire.learning-studio.v1";
const payload = value => ({ name: "backup.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(value)) });
async function recordCheckpoint(page, id) {
  await page.locator(`#evidence-${id}`).evaluate(element => { element.closest("details").open = true; });
  await page.locator(`#evidence-${id}`).fill("I traced the relevant code, predicted the result, and explained the focused test evidence.");
  await page.locator(`#checkpoint-${id}`).check();
}

(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.GLOBEHIRE_CHROMIUM ? { executablePath: process.env.GLOBEHIRE_CHROMIUM } : {}) });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, offline: true, acceptDownloads: true });
    context.setDefaultTimeout(15000);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(url);
    console.log("Checking offline catalog, filters, and saved state...");
    assert.equal(await page.locator(".resource").count(), 4);
    assert.equal(await page.locator("#category").inputValue(), "Foundations");
    assert.equal(await page.locator('input[type="checkbox"]').count(), 20);
    assert.equal(await page.locator("#session-choice").inputValue(), "reading");
    assert.match(await page.locator("#session-title").textContent(), /Read one C#/);
    assert.equal(await page.locator(".knowledge-check").count(), 2);
    await page.locator("#question-money button").click();
    assert.match(await page.locator("#question-money .answer-feedback").textContent(), /Make a prediction first/);
    await page.locator('#question-money input[value="1"]').check();
    await page.locator("#question-money button").click();
    assert.match(await page.locator("#question-money .answer-feedback").textContent(), /Revise your prediction.*12.35/);
    await page.locator('#question-money input[value="0"]').check();
    await page.locator("#question-money button").click();
    assert.match(await page.locator("#question-money .answer-feedback").textContent(), /matches the code/);
    assert.equal(await page.locator("#completed-count").textContent(), "0");
    await page.locator("#session-choice").selectOption("testing");
    assert.match(await page.locator("#session-title").textContent(), /first focused test/);
    await page.locator("#notes").fill("My existing notes.");
    await page.locator("#session-note").click();
    assert.match(await page.locator("#notes").inputValue(), /^My existing notes\.[\s\S]*Arrange/);
    await page.locator("#category").selectOption("all");
    assert.equal(await page.locator(".resource").count(), 43);
    await page.locator("#search").fill("concurrency");
    assert.equal(await page.locator(".resource").count(), 1);
    await page.locator("#category").selectOption("Sprint");
    assert.equal(await page.locator("#empty-state").isVisible(), true);
    await page.locator("#search").fill("");
    assert.equal(await page.locator(".resource").count(), 15);
    await page.locator("#category").selectOption("all");
    await page.locator("#checkpoint-trace").click();
    assert.equal(await page.locator("#checkpoint-trace").isChecked(), false);
    assert.match(await page.locator("#evidence-status").textContent(), /Record a concrete example/);
    await recordCheckpoint(page, "trace");
    await page.locator("#assistance-trace").selectOption("independent");
    const notes = "Prediction: one writer wins.\nEvidence: reviewed test.\n<script>throw 'unsafe'</script>";
    await page.locator("#notes").fill(notes);
    await page.reload();
    assert.equal(await page.locator("#checkpoint-trace").isChecked(), true);
    assert.equal(await page.locator("#notes").inputValue(), notes);
    assert.equal(await page.locator("#completed-count").textContent(), "1");
    assert.equal(await page.locator("#assistance-trace").inputValue(), "independent");
    assert.equal(await page.locator("#session-choice").inputValue(), "testing");
    const downloadEvent = page.waitForEvent("download");
    await page.locator("#export").click();
    const download = await downloadEvent;
    const backup = JSON.parse(await fs.readFile(await download.path(), "utf8"));
    assert.equal(backup.notes, notes);
    assert.deepEqual(backup.completed, ["trace"]);
    assert.equal(backup.version, 2);
    assert.equal(backup.evidence.trace.assistance, "independent");
    assert.match(backup.evidence.trace.note, /focused test evidence/);
    assert.equal(backup.session, "testing");
    await page.locator("#evidence-trace").evaluate(element => { element.closest("details").open = true; });
    await page.locator("#evidence-trace").fill("");
    assert.equal(await page.locator("#checkpoint-trace").isChecked(), false);
    assert.equal(await page.locator("#completed-count").textContent(), "0");
    await recordCheckpoint(page, "trace");
    const replacement = { version: 1, completed: ["race", "tenant"], notes: "Restored evidence" };
    console.log("Checking backup validation and replacement confirmation...");
    page.once("dialog", dialog => dialog.dismiss());
    await page.locator("#import-file").setInputFiles(payload(replacement));
    await page.waitForFunction(() => document.getElementById("import-file").value === "");
    assert.equal(await page.locator("#notes").inputValue(), notes);
    page.once("dialog", dialog => dialog.accept());
    await page.locator("#import-file").setInputFiles(payload(replacement));
    await page.waitForFunction(() => document.getElementById("notes").value === "Restored evidence");
    assert.equal(await page.locator("#completed-count").textContent(), "2");
    assert.match(await page.locator("#evidence-status").textContent(), /previously checked/);
    assert.equal(await page.locator("#session-choice").inputValue(), "reading");
    await page.reload();
    assert.equal(await page.locator("#notes").inputValue(), "Restored evidence");
    const malformedV2 = { version: 2, completed: [], notes: "bad", evidence: { trace: { note: "x", assistance: "invented" } }, session: "reading" };
    await page.locator("#import-file").setInputFiles(payload(malformedV2));
    await page.waitForFunction(() => document.getElementById("backup-status").textContent.includes("Import failed"));
    assert.equal(await page.locator("#notes").inputValue(), "Restored evidence");
    page.once("dialog", dialog => dialog.accept());
    await page.locator("#import-file").setInputFiles(payload(backup));
    await page.waitForFunction(() => document.getElementById("session-choice").value === "testing");
    assert.equal(await page.locator("#assistance-trace").inputValue(), "independent");
    assert.equal(await page.locator("#notes").inputValue(), notes);
    page.once("dialog", dialog => dialog.accept());
    await page.locator("#import-file").setInputFiles(payload(replacement));
    await page.waitForFunction(() => document.getElementById("notes").value === "Restored evidence");
    await page.locator("#import-file").setInputFiles(payload({ version: 1, completed: ["unknown"], notes: "bad" }));
    await page.waitForFunction(() => document.getElementById("backup-status").textContent.includes("Import failed"));
    assert.equal(await page.locator("#notes").inputValue(), "Restored evidence");
    await page.locator("#import-file").setInputFiles({ name: "invalid.json", mimeType: "application/json", buffer: Buffer.from("not JSON") });
    await page.waitForFunction(() => document.getElementById("backup-status").textContent.includes("not valid JSON"));
    await page.locator("#import-file").setInputFiles({ name: "large.json", mimeType: "application/json", buffer: Buffer.alloc(1024 * 1024 + 1, " ") });
    await page.waitForFunction(() => document.getElementById("backup-status").textContent.includes("1 MB"));

    // An older tab must not silently replace another tab's newer notebook.
    console.log("Checking stale tabs and unreadable stored data...");
    const other = await context.newPage();
    await other.goto(url);
    await page.locator("#notes").fill("Newer notes from the first tab");
    await recordCheckpoint(other, "trace");
    assert.match(await other.locator("#storage-status").textContent(), /another tab/);
    assert.equal(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).notes, key), "Newer notes from the first tab");
    await other.close();

    // Corrupt and future-version data stay intact until an explicit valid import.
    for (const unreadable of ["{broken", JSON.stringify({ version: 3, completed: [], notes: "future data" })]) {
      await page.evaluate(({ key, unreadable }) => localStorage.setItem(key, unreadable), { key, unreadable });
      await page.reload();
      assert.equal(await page.locator("#storage-status").isVisible(), true);
      await page.locator("#notes").fill("Session retained for export");
      assert.equal(await page.evaluate(key => localStorage.getItem(key), key), unreadable);
    }
    page.once("dialog", dialog => dialog.accept());
    await page.locator("#import-file").setInputFiles(payload(replacement));
    await page.waitForFunction(() => document.getElementById("notes").value === "Restored evidence");
    assert.equal(await page.locator("#storage-status").isVisible(), false);

    // Old locally stored progress is upgraded in memory as well as through file import.
    await page.evaluate(({ key, replacement }) => localStorage.setItem(key, JSON.stringify(replacement)), { key, replacement });
    await page.reload();
    assert.equal(await page.locator("#completed-count").textContent(), "2");
    assert.equal(await page.locator("#notes").inputValue(), "Restored evidence");
    await page.locator("#session-choice").selectOption("testing");
    assert.equal(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).version, key), 2);
    await page.locator("#session-choice").selectOption("reading");

    await page.setViewportSize({ width: 390, height: 844 });
    console.log("Checking narrow layout and unavailable storage...");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    assert.equal(await page.locator("#notes").isVisible(), true);
    await page.locator("#evidence-readmethod").evaluate(element => { element.closest("details").open = true; });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    if (process.env.GLOBEHIRE_SCREENSHOT) {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.screenshot({ path: process.env.GLOBEHIRE_SCREENSHOT, fullPage: true });
    }
    const blockedContext = await browser.newContext({ offline: true });
    blockedContext.setDefaultTimeout(15000);
    await blockedContext.addInitScript(() => {
      Storage.prototype.getItem = () => { throw new DOMException("Storage disabled", "SecurityError"); };
      Storage.prototype.setItem = () => { throw new DOMException("Storage disabled", "SecurityError"); };
    });
    const blocked = await blockedContext.newPage();
    blocked.on("pageerror", error => errors.push(error.message));
    await blocked.goto(url);
    await blocked.locator("#notes").fill("Unsaved but exportable");
    await recordCheckpoint(blocked, "test");
    assert.equal(await blocked.locator("#completed-count").textContent(), "1");
    assert.equal(await blocked.locator("#storage-status").isVisible(), true);
    const blockedDownload = blocked.waitForEvent("download");
    await blocked.locator("#export").click();
    const blockedBackup = JSON.parse(await fs.readFile(await (await blockedDownload).path(), "utf8"));
    assert.equal(blockedBackup.notes, "Unsaved but exportable");
    assert.deepEqual(errors, []);
    console.log("PASS: beginner defaults, prediction feedback, session prompts, evidence and help tracking, v1 migration/v2 backups, offline catalog, reload, import validation, stale tabs, corrupt/future data preservation, narrow layout, and unavailable-storage fallback.");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

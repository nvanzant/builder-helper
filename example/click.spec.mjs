// Click through the real page and check the server too, not just the words on it.
import { expect, test } from "@playwright/test";

const press = (page, name) => page.getByRole("button", { name }).click();
const download = async (page) => (await page.request.get("/download")).status();

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await press(page, "Start over");
  await expect(page.getByRole("status")).toHaveText("Not paid yet");
});

test("a customer pays and gets the download", async ({ page }) => {
  expect(await download(page)).toBe(403);
  await press(page, "Send payment message");
  await expect(page.getByRole("status")).toHaveText("Your download is ready");
  await page.reload();
  await page.getByRole("link", { name: "Download" }).click();
  await expect(page.getByText("The file")).toBeVisible();
});

test("the wrong amount gets nothing", async ({ page }) => {
  await press(page, "Send wrong amount");
  await expect(page.getByRole("status")).toHaveText("Not paid yet");
  expect(await download(page)).toBe(403);
});

test("a late payment message does not undo a refund", async ({ page }) => {
  await press(page, "Send refund message");
  await press(page, "Send payment message");
  await expect(page.getByRole("status")).toHaveText("This order was refunded");
  await expect(page.getByRole("link", { name: "Download" })).toHaveCount(0);
  expect(await download(page)).toBe(403);
});

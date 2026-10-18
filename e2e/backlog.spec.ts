import { test, expect } from "@playwright/test";
import { readFile, mkdir } from "node:fs/promises";
test.beforeEach(async ({ page }) => {
  await page.route("https://fonts.googleapis.com/**", (r) => r.abort());
  await page.route("https://fonts.gstatic.com/**", (r) => r.abort());
});
test("unknown venues require opt in and are honest for ten people", async ({
  page,
}) => {
  await page.goto("/#/chot-keo");
  await page
    .getByRole("spinbutton", { name: "Hội mình có mấy người?" })
    .fill("10");
  await page
    .getByRole("combobox", { name: "Thích làm gì?" })
    .selectOption("venue");
  await page
    .getByRole("button", { name: "Tìm kèo hợp hội", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Thêm vào lịch trình", exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Xem địa điểm chưa xác nhận giá" })
    .click();
  await expect(
    page
      .getByRole("button", { name: "Thêm vào lịch trình", exact: true })
      .first(),
  ).toBeVisible();
  await expect(
    page.getByText(/Chưa xác nhận sức chứa cho 10 người/).first(),
  ).toBeVisible();
});
test("setlist supports mixed era and saves metadata in order", async ({
  page,
}) => {
  await page.goto("/#/playlist");
  await page.setViewportSize({width:390,height:844});
  await page.getByRole("button", { name: "Tạo setlist 3 pha" }).click();
  await expect(page.locator(".setlist-builder ol li")).toHaveCount(12);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:"output/setlist-mobile.png",fullPage:true});
  await page.getByRole("button", { name: "Thêm setlist vào playlist" }).click();
  await expect(page.locator(".playlist .song-row")).toHaveCount(12);
  await page
    .getByRole("button", { name: "Tạo nội dung chia sẻ playlist" })
    .click();
  expect(
    await page
      .getByRole("textbox", { name: "Metadata playlist để gửi nhóm" })
      .inputValue(),
  ).toContain("chưa xác minh");
});
test("GPS denied and 320px remain usable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "geolocation", {
      value: {
        getCurrentPosition: (_success: unknown, error: (e: unknown) => void) =>
          error({ code: 1 }),
      },
    });
  });
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/#/dia-diem");
  await page.getByRole("button", { name: "Gần mình", exact: true }).click();
  await expect(
    page.getByText("Không lấy được vị trí. Bạn vẫn có thể lọc khu vực."),
  ).toBeVisible();
  await page
    .getByRole("combobox", { name: "Khu vực", exact: true })
    .selectOption("Cầu Giấy");
  expect(await page.locator(".place-row").count()).toBeGreaterThan(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("v1 local plan survives and shared snapshot does not overwrite it", async ({
  page,
}) => {
  await page.goto("/");
  const plan = {
    version: 1,
    title: "Lịch cũ",
    date: "2026-10-18",
    people: 4,
    stops: [
      {
        id: "legacy-stop",
        entryId: "two-truths",
        title: "Hai thật một đùa",
        start: 600,
        duration: 15,
        cost: [0, 0],
        note: "",
      },
    ],
  };
  await page.evaluate(
    (p) => localStorage.setItem("ck:plan", JSON.stringify(p)),
    plan,
  );
  await page.goto("/#/keo");
  await page.reload();
  await expect(
    page.getByRole("textbox", { name: "Tên kèo", exact: true }),
  ).toHaveValue("Lịch cũ");
  await page
    .getByRole("button", { name: "Sao chép link gửi nhóm", exact: true })
    .click();
  const url = await page
    .getByRole("textbox", { name: /Liên kết chỉ đọc/ })
    .inputValue();
  await page.goto(url);
  await expect(
    page.getByRole("textbox", { name: "Tên kèo", exact: true }),
  ).toHaveAttribute("readonly", "");
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("ck:plan")!).title,
    ),
  ).toBe("Lịch cũ");
});
test("offline navigation after controlled cache installation", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  try {
    await page.goto("/#/tro-choi");
    await expect(
      page.getByRole("heading", { name: "Chơi một trò, thân thêm chút." }),
    ).toBeVisible();
    expect(await page.locator("main article").count()).toBeGreaterThan(0);
  } finally {
    await context.setOffline(false);
  }
});
test("public HTML includes canonical and metadata before JavaScript", async ({
  request,
}) => {
  const response = await request.get("/dia-diem/cong-truc-bach/");
  const html = await response.text();
  expect(html).toContain('rel="canonical"');
  expect(html).toContain('property="og:title"');
  expect(html).toContain("<h1>");
});
test("plan warnings recalculate and reorder keeps manual times", async ({
  page,
}) => {
  await page.goto("/");
  const plan = {
    version: 1,
    title: "Ngân sách thử",
    date: "2026-10-18",
    people: 4,
    constraints: { budgetPerPerson: 300000, bufferMinutes: 15 },
    stops: [90000, 120000, 150000].map((n, i) => ({
      id: "warning-" + i,
      entryId: "cong-truc-bach",
      title: "Điểm " + i,
      start: 600 + i * 90,
      duration: 60,
      cost: [n, n],
      note: "",
    })),
  };
  await page.evaluate(
    (p) => localStorage.setItem("ck:plan", JSON.stringify(p)),
    plan,
  );
  await page.goto("/#/keo");
  await page.reload();
  await expect(page.getByText(/360.000đ\/người vượt ngân sách/)).toBeVisible();
  await page
    .getByRole("spinbutton", { name: "Số người", exact: true })
    .fill("12");
  await expect(
    page.getByText(/chưa xác nhận sức chứa cho nhóm 12 người/).first(),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Đưa Điểm 0 xuống", exact: true })
    .click();
  await expect(
    page.getByText(/Thứ tự điểm dừng khác thứ tự giờ/),
  ).toBeVisible();
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("ck:plan")!),
  );
  expect(saved.stops.map((s: { start: number }) => s.start)).toEqual([
    690, 600, 780,
  ]);
});
test("timer derives elapsed time after missed ticks", async ({ page }) => {
  await page.clock.install();
  await page.goto("/#/chi-tiet/two-truths");
  await page.getByRole("button", { name: "Bắt đầu", exact: true }).click();
  const before = await page.getByRole("timer").textContent();
  await page.clock.fastForward(5000);
  await page.getByRole("button", { name: "Tạm dừng", exact: true }).click();
  const after = await page.getByRole("timer").textContent();
  const seconds = (s: string | null) => {
    const [m, n] = (s ?? "0:0").trim().split(":").map(Number);
    return m * 60 + n;
  };
  expect(seconds(before) - seconds(after)).toBe(5);
});
test("changing context invalidates a generated outline", async ({ page }) => {
  await page.goto("/#/chot-keo");
  await page
    .getByRole("button", { name: "Ghép phác thảo theo lựa chọn" })
    .click();
  await expect(
    page.getByRole("button", { name: "Thêm cả phác thảo vào kèo" }).first(),
  ).toBeVisible();
  await page
    .getByRole("spinbutton", { name: "Hội mình có mấy người?" })
    .fill("12");
  await expect(
    page.getByRole("button", { name: "Thêm cả phác thảo vào kèo" }).first(),
  ).toHaveCount(0);
});
test("legacy end-to-end smoke remains compatible", async ({ page }) => {
  test.setTimeout(90000);
  await mkdir("output/playwright", { recursive: true });
  await page.goto("/");
  const source = await readFile("scripts/browser-smoke.js", "utf8");
  const result = await new Function("return (" + source + ")")()(page);
  expect(result.passed).toBe(29);
});
test("local group poll shares a readonly snapshot and imports only on explicit save", async ({
  page,
}) => {
  await page.setViewportSize({width:320,height:844});
  await page.goto("/#/binh-chon");
  await page.getByRole("button", { name: "Thêm một phiếu" }).click();
  await page.getByRole("button", { name: "Tạo link kết quả chỉ đọc" }).click();
  const url = await page
    .getByRole("textbox", { name: "Link bình chọn chỉ đọc" })
    .inputValue();
  await page.getByRole("button", { name: "Tạo bình chọn mới" }).click();
  await page.goto(url);
  await expect(
    page.getByRole("button", { name: "Thêm một phiếu" }),
  ).toHaveCount(0);
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("ck:poll")!).votes.length,
    ),
  ).toBe(0);
  await page
    .getByRole("button", { name: "Lưu bản riêng trên thiết bị" })
    .click();
  await expect(
    page.getByRole("button", { name: "Thêm một phiếu" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("ck:poll")!).votes.length,
    ),
  ).toBe(1);
});

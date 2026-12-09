import { afterEach, describe, expect, test, vi } from "vitest";

import { convertPage } from "./convert-page";

const ARTICLE = `<!doctype html><html><head><title>Use the saw, fear the saw</title>
<meta name="author" content="Steph Ango"></head><body><article>
<h1>Use the saw, fear the saw</h1>
<p>When I learned to use a table saw, my teacher impressed upon me that the machine wants to cut fingers. Fear the saw! Powerful tools can do powerful things.</p>
<h2>Respect is not avoidance</h2>
<p>If you want to make handmade wooden furniture you must cut wood. Your desire to have limbs and your desire to have furniture are not at odds.</p>
<ul><li>Learn where the blade is.</li><li>Never reach over it.</li></ul>
</article></body></html>`;

function mockFetch(body: string, init: { status?: number; type?: string } = {}) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      new Response(body, {
        status: init.status ?? 200,
        headers: { "content-type": init.type ?? "text/html; charset=utf-8" },
      }),
    ),
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("convertPage", () => {
  test("HTML 본문을 제목·저자·Markdown으로 바꾼다", async () => {
    mockFetch(ARTICLE);
    const r = await convertPage("https://stephango.com/saw");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.doc.title).toBe("Use the saw, fear the saw");
    expect(r.doc.author).toBe("Steph Ango");
    expect(r.doc.url).toBe("https://stephango.com/saw");
    expect(r.doc.content).toContain("## Respect is not avoidance");
    expect(r.doc.content).toMatch(/^- Learn where the blade is\./m);
  });

  test("브라우저 User-Agent로 요청한다", async () => {
    mockFetch(ARTICLE);
    await convertPage("https://stephango.com/saw");
    const [, init] = vi.mocked(fetch).mock.calls[0];
    expect(new Headers(init?.headers).get("user-agent")).toMatch(/Mozilla/);
  });

  test("4xx/5xx 응답은 가져오기 실패다", async () => {
    mockFetch("nope", { status: 404 });
    expect(await convertPage("https://example.com/x")).toEqual({ ok: false, error: "fetch_failed" });
  });

  test("HTML이 아닌 응답은 가져오기 실패다", async () => {
    mockFetch("%PDF", { type: "application/pdf" });
    expect(await convertPage("https://example.com/a.pdf")).toEqual({ ok: false, error: "fetch_failed" });
  });

  test("네트워크 오류는 가져오기 실패다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("fetch failed"); }));
    expect(await convertPage("https://example.com")).toEqual({ ok: false, error: "fetch_failed" });
  });

  test("추출된 본문이 비면 본문 없음이다", async () => {
    mockFetch("<html><head><title>Empty</title></head><body></body></html>");
    expect(await convertPage("https://example.com")).toEqual({ ok: false, error: "no_content" });
  });
});

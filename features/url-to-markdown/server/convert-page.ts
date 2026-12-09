import { Defuddle } from "defuddle/node";
import { parseHTML } from "linkedom";

import type { ConvertResult } from "../export";

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export async function convertPage(url: string): Promise<ConvertResult> {
  let html: string;
  try {
    const res = await fetch(url, {
      headers: { "user-agent": BROWSER_UA, accept: "text/html,application/xhtml+xml" },
      redirect: "follow",
    });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/text\/html|application\/xhtml\+xml/i.test(type)) {
      return { ok: false, error: "fetch_failed" };
    }
    html = await res.text();
  } catch {
    return { ok: false, error: "fetch_failed" };
  }

  const { document } = parseHTML(html);
  const result = await Defuddle(document, url, { markdown: true });
  const content = (result.content ?? "").trim();
  if (!content) return { ok: false, error: "no_content" };

  return {
    ok: true,
    doc: { url, title: result.title ?? "", author: result.author ?? "", content },
  };
}

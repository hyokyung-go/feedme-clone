import { describe, expect, test } from "vitest";

import {
  PREFILL_LIMIT,
  buildExportText,
  buildFileName,
  buildLlmHandoff,
  isWebUrl,
} from "./export";

const doc = {
  url: "https://stephango.com/saw",
  title: "Use the saw, fear the saw",
  author: "Steph Ango",
  content: "본문 문단",
};

describe("isWebUrl", () => {
  test("http(s)://로 시작하는 값만 웹 주소로 본다", () => {
    expect(isWebUrl("https://stephango.com/saw")).toBe(true);
    expect(isWebUrl("http://example.com")).toBe(true);
    expect(isWebUrl("stephango.com saw")).toBe(false);
    expect(isWebUrl("ftp://example.com")).toBe(false);
  });
});

describe("buildExportText", () => {
  test("제목, 저자·원문 URL 인용, 본문 순서로 만든다", () => {
    expect(buildExportText(doc)).toBe(
      "# Use the saw, fear the saw\n\n> Steph Ango · https://stephango.com/saw\n\n본문 문단",
    );
  });

  test("저자가 없으면 인용 줄에 원문 URL만 둔다", () => {
    expect(buildExportText({ ...doc, author: "" })).toBe(
      "# Use the saw, fear the saw\n\n> https://stephango.com/saw\n\n본문 문단",
    );
  });
});

describe("buildFileName", () => {
  test("파일명에 쓸 수 없는 문자를 빼고 공백을 하이픈으로 바꾼다", () => {
    expect(buildFileName({ ...doc, title: 'A/B: "C" <D>?' })).toBe("AB-C-D.md");
  });

  test("최대 80자로 자른다", () => {
    expect(buildFileName({ ...doc, title: "가".repeat(100) })).toBe(
      "가".repeat(80) + ".md",
    );
  });

  test("제목이 비면 도메인을 쓴다", () => {
    expect(buildFileName({ ...doc, title: "  " })).toBe("stephango.com.md");
  });
});

describe("buildLlmHandoff", () => {
  test("프롬프트가 있으면 프롬프트 + 빈 줄 + 본문을 프리필 URL로 만든다", () => {
    const h = buildLlmHandoff("chatgpt", "요약해줘", "본문");
    expect(h).toEqual({
      mode: "prefill",
      text: "요약해줘\n\n본문",
      url: "https://chatgpt.com/?q=" + encodeURIComponent("요약해줘\n\n본문"),
    });
  });

  test("빈 프롬프트는 프롬프트 없음으로 본다", () => {
    const h = buildLlmHandoff("claude", "   ", "본문");
    expect(h.text).toBe("본문");
    expect(h.url).toBe("https://claude.ai/new?q=" + encodeURIComponent("본문"));
  });

  test("인코딩 길이가 한도를 넘으면 프리필 없는 새 채팅 + 전체 텍스트를 돌려준다", () => {
    const long = "가".repeat(PREFILL_LIMIT);
    const h = buildLlmHandoff("claude", "", long);
    expect(h).toEqual({ mode: "clipboard", text: long, url: "https://claude.ai/new" });
  });

  test("인코딩 길이가 정확히 한도면 프리필한다", () => {
    const text = "a".repeat(PREFILL_LIMIT);
    expect(buildLlmHandoff("chatgpt", "", text).mode).toBe("prefill");
    expect(buildLlmHandoff("chatgpt", "", text + "a").mode).toBe("clipboard");
  });
});

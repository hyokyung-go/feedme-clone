export type ConvertedDoc = {
  url: string;
  title: string;
  author: string;
  content: string;
};

export type ConvertError = "fetch_failed" | "no_content";

export type ConvertResult =
  | { ok: true; doc: ConvertedDoc }
  | { ok: false; error: ConvertError };

export type Llm = "chatgpt" | "claude";

/** URL 프리필 한도: 보내는 텍스트를 URL 인코딩한 길이 기준. */
export const PREFILL_LIMIT = 8000;

const LLM_BASE: Record<Llm, string> = {
  chatgpt: "https://chatgpt.com/",
  claude: "https://claude.ai/new",
};

export function isWebUrl(value: string) {
  return /^https?:\/\//i.test(value.trim());
}

export function domainOf(url: string) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export function buildExportText(doc: ConvertedDoc) {
  const by = [doc.author, doc.url].filter(Boolean).join(" · ");
  return `# ${doc.title}\n\n> ${by}\n\n${doc.content}`;
}

export function buildFileName(doc: ConvertedDoc) {
  const base = doc.title
    .replace(/[\\/:*?"<>|]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
  return `${base || domainOf(doc.url)}.md`;
}

export function buildLlmHandoff(llm: Llm, prompt: string, exportText: string) {
  const p = prompt.trim();
  const text = p ? `${p}\n\n${exportText}` : exportText;
  const encoded = encodeURIComponent(text);
  if (encoded.length > PREFILL_LIMIT) {
    return { mode: "clipboard" as const, text, url: LLM_BASE[llm] };
  }
  return { mode: "prefill" as const, text, url: `${LLM_BASE[llm]}?q=${encoded}` };
}

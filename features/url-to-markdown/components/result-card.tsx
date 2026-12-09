"use client";

import { useEffect, useRef, useState } from "react";
import { CopyIcon, DownloadIcon, ExternalLinkIcon } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import {
  buildExportText,
  buildFileName,
  buildLlmHandoff,
  domainOf,
  type ConvertedDoc,
  type Llm,
} from "../export";
import { MarkdownView } from "./markdown-view";

const PRESETS = ["요약해줘", "한국어로 번역해줘", "쉽게 설명해줘"];
const CUSTOM = "__custom";
const LLM_NAME: Record<Llm, string> = { chatgpt: "ChatGPT", claude: "Claude" };

function copyToClipboard(text: string) {
  return navigator.clipboard?.writeText(text).catch(() => {});
}

export function ResultCard({ doc }: { doc: ConvertedDoc }) {
  const exportText = buildExportText(doc);
  const [copied, setCopied] = useState(false);
  const [chip, setChip] = useState<string | null>(null);
  const [custom, setCustom] = useState("");
  const customRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (chip === CUSTOM) customRef.current?.focus();
  }, [chip]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  const prompt = chip === CUSTOM ? custom : (chip ?? "");

  function onCopy() {
    copyToClipboard(exportText);
    setCopied(true);
    toast.success("Markdown을 복사했어요");
  }

  function onDownload() {
    const name = buildFileName(doc);
    const href = URL.createObjectURL(new Blob([exportText], { type: "text/markdown;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = href;
    a.download = name;
    a.click();
    URL.revokeObjectURL(href);
    toast.success("파일을 저장했어요", { description: name });
  }

  function onOpen(llm: Llm) {
    const handoff = buildLlmHandoff(llm, prompt, exportText);
    const name = LLM_NAME[llm];
    if (handoff.mode === "clipboard") {
      copyToClipboard(handoff.text);
      window.open(handoff.url, "_blank", "noopener,noreferrer");
      toast.info("본문이 길어 클립보드에 복사했어요", {
        description: `${name} 새 탭이 열리면 입력창에 붙여넣기(Ctrl+V) 해 주세요.`,
        duration: 6000,
      });
      return;
    }
    window.open(handoff.url, "_blank", "noopener,noreferrer");
    const p = prompt.trim();
    toast.success(`${name}를 새 탭에서 열었어요`, {
      description: p ? `"${p}" 프롬프트와 함께 보냈어요.` : "본문만 보냈어요.",
    });
  }

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="gap-1 border-b px-5 py-4.5">
        <CardTitle className="text-xl leading-snug tracking-tight">
          <h2>{doc.title}</h2>
        </CardTitle>
        <div className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted-foreground">
          {doc.author && (
            <>
              <span>{doc.author}</span>
              <span aria-hidden className="opacity-60">·</span>
            </>
          )}
          <a
            href={doc.url}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-3 [overflow-wrap:anywhere]"
          >
            {domainOf(doc.url)}
          </a>
          <span aria-hidden className="opacity-60">·</span>
          <Badge variant="secondary">{exportText.length.toLocaleString("ko-KR")}자</Badge>
        </div>
      </CardHeader>

      <div className="grid gap-3 border-b bg-muted/50 px-5 py-3.5">
        <Row label="내보내기">
          <Button variant="outline" size="sm" onClick={onCopy}>
            <CopyIcon data-icon="inline-start" />
            {copied ? "복사됨" : "복사하기"}
          </Button>
          <Button variant="outline" size="sm" onClick={onDownload}>
            <DownloadIcon data-icon="inline-start" />
            .md 다운로드
          </Button>
        </Row>
        <Row label="프롬프트">
          <ToggleGroup
            aria-label="프롬프트"
            variant="outline"
            size="sm"
            className="flex-wrap"
            value={chip ? [chip] : []}
            onValueChange={(v) => setChip((v[0] as string | undefined) ?? null)}
          >
            {PRESETS.map((p) => (
              <ToggleGroupItem key={p} value={p} className={CHIP}>
                {p}
              </ToggleGroupItem>
            ))}
            <Separator orientation="vertical" className="mx-1 hidden h-5 sm:block" />
            <ToggleGroupItem value={CUSTOM} className={CHIP}>
              직접 입력
            </ToggleGroupItem>
          </ToggleGroup>
        </Row>
        {chip === CUSTOM && (
          <Input
            ref={customRef}
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="예: 핵심 주장 3가지를 표로 정리해줘"
            aria-label="직접 입력한 프롬프트"
          />
        )}
        <Row label="보내기">
          {(["chatgpt", "claude"] as const).map((llm) => (
            <Button key={llm} size="sm" className="flex-1 sm:flex-none" onClick={() => onOpen(llm)}>
              {LLM_NAME[llm]}로 열기
              <ExternalLinkIcon data-icon="inline-end" />
            </Button>
          ))}
        </Row>
      </div>

      <MarkdownView markdown={doc.content} className="px-5 pt-5 pb-7" />
    </Card>
  );
}

const CHIP =
  "rounded-full bg-background px-3 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-full text-[13px] font-medium text-muted-foreground sm:w-auto sm:min-w-16">
        {label}
      </span>
      {children}
    </div>
  );
}

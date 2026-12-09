"use client";

import { useRef, useState } from "react";
import { AlertCircleIcon, ArrowRightIcon, LinkIcon, XIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";

import { isWebUrl, type ConvertError, type ConvertResult, type ConvertedDoc } from "../export";
import { ResultCard } from "./result-card";

type Status =
  | { kind: "idle" }
  | { kind: "invalid" }
  | { kind: "loading" }
  | { kind: "error"; error: ConvertError }
  | { kind: "result"; doc: ConvertedDoc; id: number };

const ERRORS: Record<ConvertError, { title: string; description: string }> = {
  fetch_failed: {
    title: "페이지를 가져오지 못했어요",
    description:
      "사이트가 응답하지 않거나 접근을 막고 있어요(로그인이 필요한 페이지 포함). 주소를 확인한 뒤 다시 시도해 주세요.",
  },
  no_content: {
    title: "본문을 찾지 못했어요",
    description:
      "이 페이지에는 추출할 글 내용이 없어요. 목록이나 홈 화면이 아닌 개별 글 주소를 넣어 보세요.",
  },
};

export function Converter() {
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const inputRef = useRef<HTMLInputElement>(null);
  const requestId = useRef(0);

  const loading = status.kind === "loading";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading || !value.trim()) return;
    if (!isWebUrl(value)) {
      setStatus({ kind: "invalid" });
      return;
    }
    const id = ++requestId.current;
    setStatus({ kind: "loading" });
    let result: ConvertResult;
    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: value.trim() }),
      });
      result = await res.json();
    } catch {
      result = { ok: false, error: "fetch_failed" };
    }
    if (id !== requestId.current) return;
    setStatus(
      result.ok
        ? { kind: "result", doc: result.doc, id }
        : { kind: "error", error: result.error === "no_content" ? "no_content" : "fetch_failed" },
    );
  }

  function onClear() {
    requestId.current++;
    setValue("");
    setStatus({ kind: "idle" });
    inputRef.current?.focus();
  }

  return (
    <div className="grid gap-5">
      <form onSubmit={onSubmit} noValidate className="grid gap-1.5">
        <InputGroup className="h-12 rounded-lg">
          <InputGroupInput
            ref={inputRef}
            type="url"
            inputMode="url"
            autoComplete="off"
            placeholder="https://example.com"
            aria-label="웹 페이지 URL"
            aria-invalid={status.kind === "invalid"}
            aria-describedby={status.kind === "invalid" ? "url-error" : undefined}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (status.kind === "invalid") setStatus({ kind: "idle" });
            }}
            className="px-3"
          />
          <InputGroupAddon align="inline-end" className="gap-1">
            {value && (
              <InputGroupButton size="icon-sm" aria-label="지우기" title="지우기" onClick={onClear}>
                <XIcon />
              </InputGroupButton>
            )}
            <InputGroupButton
              type="submit"
              size="icon-sm"
              variant="default"
              aria-label="변환"
              title="변환"
              disabled={loading || !value.trim()}
            >
              <ArrowRightIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        {status.kind === "invalid" && (
          <p id="url-error" role="alert" className="text-[13px] text-destructive">
            http:// 또는 https://로 시작하는 웹 페이지 주소를 입력해 주세요.
          </p>
        )}
      </form>

      {(status.kind === "idle" || status.kind === "invalid") && (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <LinkIcon />
            </EmptyMedia>
            <EmptyTitle>변환할 페이지 주소를 붙여넣어 주세요</EmptyTitle>
            <EmptyDescription className="break-keep">
              블로그 글, 뉴스 기사, 문서 페이지처럼 본문이 있는 페이지에서 잘 동작해요.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {loading && (
        <Card aria-busy="true" aria-label="변환 중" className="gap-0 py-0">
          <CardHeader className="gap-2.5 border-b px-5 py-4.5">
            <Skeleton className="h-5.5 w-[62%]" />
            <Skeleton className="h-3.5 w-[38%]" />
          </CardHeader>
          <CardContent className="grid gap-2.5 px-5 py-5">
            <Skeleton className="h-3.5" />
            <Skeleton className="h-3.5 w-[94%]" />
            <Skeleton className="h-3.5 w-[88%]" />
            <Skeleton className="h-3.5 w-[70%]" />
          </CardContent>
        </Card>
      )}

      {status.kind === "error" && (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>{ERRORS[status.error].title}</AlertTitle>
          <AlertDescription>{ERRORS[status.error].description}</AlertDescription>
        </Alert>
      )}

      {status.kind === "result" && <ResultCard key={status.id} doc={status.doc} />}
    </div>
  );
}

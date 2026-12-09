import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

import Home from "@/app/page";

afterEach(() => vi.unstubAllGlobals());

function setup() {
  render(<Home />);
  const input = screen.getByRole("textbox", { name: "웹 페이지 URL" });
  const submit = screen.getByRole("button", { name: "변환" });
  return { input, submit };
}

test("처음에는 → 버튼이 비활성이고 빈 상태 안내가 보인다", () => {
  const { submit } = setup();
  expect(screen.getByRole("heading", { level: 1, name: "FEED-ME" })).toBeInTheDocument();
  expect(submit).toBeDisabled();
  expect(screen.getByText("변환할 페이지 주소를 붙여넣어 주세요")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "지우기" })).not.toBeInTheDocument();
});

test("값이 생기면 ✕가 나타나고, ✕는 입력을 비우고 포커스를 돌려준다", () => {
  const { input, submit } = setup();
  fireEvent.change(input, { target: { value: "abc" } });
  expect(submit).toBeEnabled();
  fireEvent.click(screen.getByRole("button", { name: "지우기" }));
  expect(input).toHaveValue("");
  expect(input).toHaveFocus();
  expect(submit).toBeDisabled();
});

test("http(s)가 아닌 값은 서버 요청 없이 오류를 보이고, 고치기 시작하면 사라진다", () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  const { input } = setup();
  fireEvent.change(input, { target: { value: "stephango.com saw" } });
  fireEvent.submit(input.closest("form")!);
  expect(fetchMock).not.toHaveBeenCalled();
  expect(input).toHaveAttribute("aria-invalid", "true");
  expect(
    screen.getByText("http:// 또는 https://로 시작하는 웹 페이지 주소를 입력해 주세요."),
  ).toBeInTheDocument();
  fireEvent.change(input, { target: { value: "stephango.com sa" } });
  expect(screen.queryByText(/http:\/\/ 또는 https:\/\//)).not.toBeInTheDocument();
});

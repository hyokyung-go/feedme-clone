import { convertPage } from "@/features/url-to-markdown/server";

export async function POST(request: Request) {
  const { url } = (await request.json().catch(() => ({}))) as { url?: unknown };
  if (typeof url !== "string" || !/^https?:\/\//i.test(url.trim())) {
    return Response.json({ ok: false, error: "invalid_url" }, { status: 400 });
  }
  return Response.json(await convertPage(url.trim()));
}

import { ThemeToggle } from "@/components/theme-toggle";
import { Converter } from "@/features/url-to-markdown";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col px-4">
      <header className="flex justify-end pt-2">
        <ThemeToggle />
      </header>
      <main className="mx-auto grid w-full max-w-2xl gap-5 pt-3 pb-6 sm:pt-6">
        <div className="grid gap-1.5">
          <h1 className="text-[40px] leading-none font-extrabold tracking-tight sm:text-[56px]">
            FEED-ME
          </h1>
          <p className="text-[15px] text-muted-foreground">어떤 URL이든, Markdown으로.</p>
        </div>
        <Converter />
      </main>
      <footer className="pt-2 pb-16 text-center text-xs text-muted-foreground">
        본문 추출: defuddle
      </footer>
    </div>
  );
}

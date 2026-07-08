import { siteConfig } from "@/config/site";

type HeaderProps = {
  headline?: string;
  tagline?: string;
};

export default function Header({
  headline = "2026 종합소득세·4대보험 실수령액 계산기",
  tagline = siteConfig.tagline,
}: HeaderProps) {
  return (
    <header className="border-b border-gray-200/80 bg-white/80 backdrop-blur-sm">
      <div className="mx-auto flex max-w-4xl flex-col items-center px-4 py-8 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500 text-xl text-white shadow-sm">
          ₩
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
          {headline}
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-500 sm:text-base">
          {tagline}
        </p>
        <span className="mt-3 inline-block rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-500">
          2026년 6월 최신 요율
        </span>
      </div>
    </header>
  );
}

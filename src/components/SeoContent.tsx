import { faqItems, seoIntroSections } from "@/config/seo";

type IntroSection = { title: string; body: string };

type SeoContentProps = {
  introSections?: IntroSection[];
};

export default function SeoContent({
  introSections = [...seoIntroSections],
}: SeoContentProps) {
  return (
    <article
      className="mx-auto max-w-4xl px-4 pb-6"
      aria-label="종합소득세 계산기 안내"
    >
      {introSections.map((section) => (
        <section key={section.title} className="mb-8">
          <h2 className="mb-2 text-lg font-semibold text-gray-900">
            {section.title}
          </h2>
          <p className="text-sm leading-relaxed text-gray-600">{section.body}</p>
        </section>
      ))}

      <section className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="mb-6 text-lg font-semibold text-gray-900">
          자주 묻는 질문 (FAQ)
        </h2>
        <dl className="space-y-5">
          {faqItems.map((item) => (
            <div
              key={item.question}
              className="border-b border-gray-100 pb-5 last:border-0 last:pb-0"
            >
              <dt className="mb-2 font-medium text-gray-900">{item.question}</dt>
              <dd className="text-sm leading-relaxed text-gray-600">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </article>
  );
}

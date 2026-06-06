import { NewsCards } from "@/components/news-cards";
import { type Locale } from "@/lib/site-data";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Auto Parts News and Distributor Insights | MTYSUN",
  "Company updates, product programs, quality notes and practical aftermarket distribution insights.",
  "/en/news"
);

export default function NewsPage({ params }: { params: { locale: Locale } }) {
  return (
    <main>
      <section className="page-title">
        <div className="section-inner">
          <h1>News and insights</h1>
          <p>Use content to win product keywords, explain capability and support buyer decisions.</p>
        </div>
      </section>
      <section className="section">
        <div className="section-inner">
          <NewsCards locale={params.locale} />
        </div>
      </section>
    </main>
  );
}

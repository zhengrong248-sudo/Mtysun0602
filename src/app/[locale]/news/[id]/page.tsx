import { NewsArticle } from "@/components/news-cards";
import { news, type Locale } from "@/lib/site-data";

export function generateStaticParams() {
  return news.map((item) => ({ id: item.id, locale: "en" }));
}

export default function ArticlePage({ params }: { params: { locale: Locale; id: string } }) {
  const article = news.find((item) => item.id === params.id) ?? news[0];

  return (
    <main>
      <NewsArticle id={params.id} locale={params.locale} initial={article} />
    </main>
  );
}

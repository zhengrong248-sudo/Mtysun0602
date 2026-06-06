import { ProductsCatalog } from "@/components/products-catalog";
import { type Locale } from "@/lib/site-data";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Auto Parts Catalog | MTYSUN",
  "Search MTYSUN product categories, OEM numbers, vehicle applications and export-ready aftermarket parts.",
  "/en/products"
);

export default function ProductsPage({ params }: { params: { locale: Locale } }) {
  return (
    <main>
      <section className="page-title">
        <div className="section-inner">
          <h1>Product catalog</h1>
          <p>Search by category, OEM number, vehicle application and product program.</p>
        </div>
      </section>
      <section className="section">
        <div className="section-inner">
          <ProductsCatalog locale={params.locale} />
        </div>
      </section>
    </main>
  );
}

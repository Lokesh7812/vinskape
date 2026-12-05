import { PageHero } from "@/components/layout/PageHero";
import { ProductsClient } from "@/components/products/ProductsClient";
import type { Metadata } from "next";
import {
  getCorporateClientsData,
  getPartnerBrandsData,
  getProductsData,
} from "@/sanity/lib/data";

export const revalidate = 0;
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Products | VINSKAPE Interior Design",
  description:
    "Explore Vinskape's curated collection of furniture, furnishings, interior works, fabrication, and turnkey solutions.",
};

export default async function ProductsPage() {
  const [products, brandGroups, clients] = await Promise.all([
    getProductsData(),
    getPartnerBrandsData(),
    getCorporateClientsData(),
  ]);

  return (
    <main>
      <PageHero
        eyebrow="OUR PRODUCTS"
        title="Crafted with care,"
        titleAccent="built to last."
        subtitle="A curated collection of premium furniture, interior works, and architectural solutions for your space."
        backgroundImage="/images/Living Room/Living Room/8.png"
      />

      <ProductsClient products={products} />

      <section className="prod-brands shell" aria-labelledby="brands-heading">
        <div className="prod-brands-head">
          <p className="eyebrow dark">SPECIFICATIONS &amp; SOURCING</p>
          <h2 id="brands-heading">
            Brands we <em>work with.</em>
          </h2>
        </div>
        <div className="prod-brands-grid">
          {brandGroups.map((group) => (
            <div className="prod-brand-group" key={group.category}>
              <h3>{group.category}</h3>
              <div className="prod-brand-chips">
                {group.brands.map((brand) => (
                  <span className="prod-brand-chip" key={brand}>
                    {brand}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="prod-trusted" aria-labelledby="trusted-heading">
        <div className="shell">
          <p className="eyebrow dark">TRUSTED BY</p>
          <h2 id="trusted-heading">Corporate clients</h2>
          <div className="prod-trusted-list">
            {clients.map((clientName) => (
              <span className="prod-trusted-item" key={clientName}>
                {clientName}
              </span>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

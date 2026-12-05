"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  productFilterCategories,
  type ProductCategory,
  type ProductItemData,
} from "@/sanity/lib/data";

function ProductCardContent({ product }: { product: ProductItemData }) {
  return (
    <div className="prod-card-content">
      {product.icon && <div className="prod-card-icon">{product.icon}</div>}
      <span className="prod-card-num">{product.num}</span>
      <h2>{product.name}</h2>
      <p>{product.desc}</p>
      {product.features && product.features.length > 0 && (
        <ul className="prod-features">
          {product.features.map((f) => (
            <li key={f}>
              <span className="prod-check">✓</span>
              {f}
            </li>
          ))}
        </ul>
      )}
      <Link
        href={`/contact?service=${encodeURIComponent(product.name)}`}
        className="button light"
        style={{
          display: "inline-flex",
          alignItems: "center",
          textDecoration: "none",
          alignSelf: "flex-start",
          marginTop: "auto",
        }}
      >
        Enquire Now <span>↗</span>
      </Link>
    </div>
  );
}

export function ProductsClient({ products }: { products: ProductItemData[] }) {
  const [activeCategory, setActiveCategory] = useState<"All" | ProductCategory>("All");

  const filtered =
    activeCategory === "All"
      ? products
      : products.filter((p) => p.category === activeCategory);

  const featuredProducts = filtered.filter((p) => Boolean(p.image));
  const catalogProducts = filtered.filter((p) => !p.image);

  return (
    <section className="prod-section shell">
      <div className="prod-filters" role="group" aria-label="Filter products by category">
        {productFilterCategories.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={activeCategory === category}
            className={`prod-filter-btn ${activeCategory === category ? "prod-filter-btn--active" : ""}`}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {featuredProducts.map((product, i) => (
        <article
          className={`prod-card ${i % 2 === 1 ? "prod-card--reverse" : ""}`}
          key={product.slug || product.name}
        >
          <div className="prod-card-img">
            <Image
              src={product.image!}
              alt={product.imageAlt || product.name}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
          <ProductCardContent product={product} />
        </article>
      ))}

      {catalogProducts.length > 0 && (
        <div className="prod-compact-grid">
          {catalogProducts.map((product) => (
            <article className="prod-card prod-card--compact" key={product.slug || product.name}>
              <ProductCardContent product={product} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

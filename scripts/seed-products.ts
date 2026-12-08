import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { createClient } from "@sanity/client";
import {
  brandWorkGroups,
  defaultProductsData,
  trustedClients,
} from "../src/sanity/lib/data";

const envLocalPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
} else {
  dotenv.config({ path: ".env.local" });
}
dotenv.config();

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01";
const token = process.env.SANITY_API_WRITE_TOKEN;

if (!projectId || !dataset || !token) {
  console.error(
    "Missing NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET, or SANITY_API_WRITE_TOKEN in .env.local"
  );
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion,
  token,
  useCdn: false,
});

const assetCache = new Map<string, string>();

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getContentType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".webp") return "image/webp";
  if (ext === ".png") return "image/png";
  return "image/jpeg";
}

async function uploadLocalAsset(publicRelativePath: string): Promise<string | null> {
  if (!publicRelativePath) return null;
  if (assetCache.has(publicRelativePath)) {
    return assetCache.get(publicRelativePath)!;
  }

  const localPath = path.join(
    process.cwd(),
    "public",
    publicRelativePath.replace(/^\/+/, "")
  );
  if (!fs.existsSync(localPath)) {
    console.warn(`Image not found, skipping asset upload: ${localPath}`);
    return null;
  }

  const buffer = fs.readFileSync(localPath);
  const asset = await client.assets.upload("image", buffer, {
    filename: path.basename(localPath),
    contentType: getContentType(localPath),
  });
  assetCache.set(publicRelativePath, asset._id);
  return asset._id;
}

async function main() {
  let productCount = 0;

  for (const [index, prod] of defaultProductsData.entries()) {
    const assetId = prod.image ? await uploadLocalAsset(prod.image) : null;
    await client.createOrReplace({
      _id: `product-${prod.slug}`,
      _type: "product",
      title: prod.name,
      slug: { _type: "slug", current: prod.slug },
      number: prod.num,
      emoji: prod.icon || "",
      category: prod.category,
      description: prod.desc,
      features: prod.features.slice(0, 4),
      ...(assetId
        ? {
            image: {
              _type: "image",
              asset: { _type: "reference", _ref: assetId },
              alt: prod.name,
            },
          }
        : {}),
      order: index + 1,
      visible: true,
    });
    productCount++;
  }

  // Remove deprecated separate docs now merged into product-home-theatres-and-recliners
  const obsoleteIds = ["product-recliners", "product-home-theatres"];
  for (const oldId of obsoleteIds) {
    try {
      await client.delete(oldId);
    } catch {
      // Ignore if already absent
    }
  }

  let brandGroupCount = 0;
  for (const [index, group] of brandWorkGroups.entries()) {
    await client.createOrReplace({
      _id: `partner-brand-${slugify(group.category)}`,
      _type: "partnerBrandGroup",
      category: group.category,
      brands: group.brands,
      order: index + 1,
      visible: true,
    });
    brandGroupCount++;
  }

  let clientCount = 0;
  for (const [index, name] of trustedClients.entries()) {
    await client.createOrReplace({
      _id: `client-${slugify(name)}`,
      _type: "corporateClient",
      name,
      order: index + 1,
      visible: true,
    });
    clientCount++;
  }

  console.log(
    `Seeded ${productCount} product docs, ${brandGroupCount} partnerBrandGroup docs, ${clientCount} corporateClient docs.`
  );
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});

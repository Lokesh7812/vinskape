import { client, hasSanityConfig } from "./client";
import { homeQuery } from "../queries/home";
import {
  aboutQuery,
  servicesQuery,
  galleryQuery,
  productsCatalogQuery,
  partnerBrandsQuery,
  corporateClientsQuery,
  portfolioCategoriesQuery,
  portfolioCategoryBySlugQuery,
  testimonialsQuery,
  contactQuery,
} from "../queries/pages";
import { demoHomeData } from "../demoContent";
import type { HomeData, ImageAsset } from "../types";

function usableImage(image: ImageAsset | undefined): boolean {
  return typeof image?.url === "string" && image.url.trim().length > 0;
}

function usableItems<T extends { image: ImageAsset }>(items: T[] | undefined, fallback: T[]): T[] {
  const validItems = items?.filter((item) => usableImage(item.image)) ?? [];
  return validItems.length ? validItems : fallback;
}

function usableBrand(brand: HomeData["brand"] | undefined): brand is HomeData["brand"] {
  return Boolean(
    brand &&
      typeof brand.name === "string" &&
      brand.name.trim() &&
      brand.contact &&
      typeof brand.contact.whatsapp === "string"
  );
}

function dedupeItems<T extends { name: string; slug?: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = (item.slug || item.name).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function getHomeData(): Promise<HomeData> {
  if (!hasSanityConfig) return demoHomeData;
  try {
    const live = await client.fetch<Partial<HomeData>>(homeQuery);
    return {
      brand: usableBrand(live.brand) ? live.brand : demoHomeData.brand,
      navigation: live.navigation?.length ? live.navigation : demoHomeData.navigation,
      heroSlides: usableItems(live.heroSlides, demoHomeData.heroSlides),
      introduction:
        live.introduction && usableImage(live.introduction.image)
          ? live.introduction
          : demoHomeData.introduction,
      services: usableItems(live.services, demoHomeData.services),
      projects: usableItems(live.projects, demoHomeData.projects),
      portfolio: dedupeItems(usableItems(live.portfolio, demoHomeData.portfolio)),
      testimonials: live.testimonials?.length ? live.testimonials : demoHomeData.testimonials,
      dealers:
        live.dealers && live.dealers.length
          ? live.dealers.filter((d) => usableImage(d.image))
          : undefined,
    };
  } catch {
    return demoHomeData;
  }
}

// ----------------------------------------------------
// About Page Data
// ----------------------------------------------------
export interface AboutData {
  hero: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    subtitle: string;
    backgroundImage: string;
  };
  story: {
    eyebrow: string;
    heading: string;
    headingAccent: string;
    paragraphs: string[];
    image: string;
  };
  values: Array<{ icon: string; title: string; desc: string }>;
  stats: Array<{ value: string; label: string }>;
  mission: {
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
  };
  vision: {
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
  };
  cta: {
    heading: string;
    headingAccent: string;
    subtitle: string;
    buttonText: string;
  };
}

export const defaultAboutData: AboutData = {
  hero: {
    eyebrow: "ABOUT VINSKAPE",
    title: "Crafting Spaces.",
    titleAccent: "Defining Lifestyles.",
    subtitle: "We are a design studio dedicated to creating thoughtful, elegant and functional interiors.",
    backgroundImage: "/images/Living Room/Living Room/2.png",
  },
  story: {
    eyebrow: "OUR STORY",
    heading: "Where it all",
    headingAccent: "began.",
    paragraphs: [
      "Vinskape was founded with a singular vision: to transform the way people experience their everyday spaces. What started as a passion for beautiful interiors has grown into a full-service design studio serving homes, offices, and commercial spaces across India.",
      "We believe that great design is not just about aesthetics — it's about creating environments that enhance the quality of life for the people who inhabit them. Every project begins with a deeper understanding of how a space should feel, function, and evolve with its occupants.",
      "Our team of designers, architects and craftspeople bring together decades of combined experience, working with the finest materials and the most innovative techniques to deliver spaces that exceed expectations.",
    ],
    image: "/images/Living Room/Living Room/129 Living.png",
  },
  values: [
    { icon: "✦", title: "Thoughtful Design", desc: "Every space starts with listening to the life that will unfold within it. We design with empathy and intention." },
    { icon: "◆", title: "Functional Luxury", desc: "Beauty and practicality are never separate ideas. We create spaces that look stunning and work flawlessly." },
    { icon: "▣", title: "Attention to Detail", desc: "Light, proportion, material and finish — considered as one cohesive experience." },
    { icon: "◈", title: "End-to-End Approach", desc: "From early concept through to the smallest finishing touch, we manage every step." },
  ],
  stats: [
    { value: "10+", label: "Years of Experience" },
    { value: "250+", label: "Spaces Crafted" },
    { value: "100+", label: "Happy Clients" },
    { value: "24+", label: "Brand Partners" },
  ],
  mission: {
    eyebrow: "OUR MISSION",
    heading: "To create spaces that",
    headingAccent: "inspire.",
    description: "We are committed to delivering interiors that not only look exceptional but enhance the way people live, work and connect. Through innovation, craftsmanship and a deep respect for our clients' visions, we craft spaces that stand the test of time.",
  },
  vision: {
    eyebrow: "OUR VISION",
    heading: "Redefining",
    headingAccent: "interior design.",
    description: "To be the most trusted interior design studio in India, known for our thoughtful approach, premium craftsmanship, and unwavering commitment to client satisfaction.",
  },
  cta: {
    heading: "Let's create something",
    headingAccent: "extraordinary.",
    subtitle: "Start a conversation about your dream space today.",
    buttonText: "Get in touch",
  },
};

export async function getAboutData(): Promise<AboutData> {
  if (!hasSanityConfig) return defaultAboutData;
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = await client.fetch<any>(aboutQuery);
    if (!res) return defaultAboutData;
    return {
      hero: {
        eyebrow: res.heroEyebrow || defaultAboutData.hero.eyebrow,
        title: res.heroTitle || defaultAboutData.hero.title,
        titleAccent: res.heroTitleAccent || defaultAboutData.hero.titleAccent,
        subtitle: res.heroSubtitle || defaultAboutData.hero.subtitle,
        backgroundImage: res.heroBackgroundImage || defaultAboutData.hero.backgroundImage,
      },
      story: {
        eyebrow: res.storyEyebrow || defaultAboutData.story.eyebrow,
        heading: res.storyHeading || defaultAboutData.story.heading,
        headingAccent: res.storyHeadingAccent || defaultAboutData.story.headingAccent,
        paragraphs: res.storyParagraphs?.length ? res.storyParagraphs : defaultAboutData.story.paragraphs,
        image: res.storyImage || defaultAboutData.story.image,
      },
      values: res.values?.length ? res.values : defaultAboutData.values,
      stats: res.stats?.length ? res.stats : defaultAboutData.stats,
      mission: res.mission?.heading ? res.mission : defaultAboutData.mission,
      vision: res.vision?.heading ? res.vision : defaultAboutData.vision,
      cta: res.cta?.heading ? res.cta : defaultAboutData.cta,
    };
  } catch {
    return defaultAboutData;
  }
}

// ----------------------------------------------------
// Services Page Data
// ----------------------------------------------------
export interface ServiceItem {
  name: string;
  desc: string;
  icon: string;
  slug?: string;
}

export interface ServicesData {
  hero: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    subtitle: string;
    backgroundImage: string;
  };
  residential: {
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
    items: ServiceItem[];
  };
  commercial: {
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
    items: ServiceItem[];
  };
  enterprise: {
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
    items: ServiceItem[];
  };
  cta: {
    heading: string;
    description: string;
    buttonText: string;
  };
}

export const defaultServicesData: ServicesData = {
  hero: {
    eyebrow: "OUR SERVICES",
    title: "Designing every kind",
    titleAccent: "of space.",
    subtitle: "From residential dream homes to enterprise workplaces, we bring thoughtful design to every scale.",
    backgroundImage: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2200&q=85",
  },
  residential: {
    eyebrow: "RESIDENTIAL",
    heading: "Homes designed around",
    headingAccent: "you.",
    description: "Elegant apartments and sophisticated villas, balanced for beauty, comfort and the rhythms of everyday life.",
    items: [
      { name: "2BHK Interior", desc: "Smart, space-efficient designs that transform compact 2BHK apartments into elegant, functional living spaces.", icon: "🏠", slug: "residential/apartment-2bhk" },
      { name: "3BHK Interiors", desc: "Balanced layouts with premium finishes, creating distinct zones for family, work and relaxation.", icon: "🏡", slug: "residential/3bhk-interiors" },
      { name: "4BHK Interiors", desc: "Spacious, luxurious interiors with custom furnishings and refined material palettes throughout.", icon: "🏘️", slug: "residential/4bhk-interiors" },
      { name: "Villa", desc: "Grand-scale villa interiors combining architectural drama with intimate, liveable comfort.", icon: "🏛️", slug: "residential/villa" },
    ],
  },
  commercial: {
    eyebrow: "COMMERCIAL",
    heading: "Spaces that build",
    headingAccent: "experiences.",
    description: "Memorable environments that strengthen your brand and elevate each customer interaction.",
    items: [
      { name: "Workspace", desc: "Productive, inspiring work environments that reflect your company culture and boost team performance.", icon: "💼", slug: "commercial/office-workspaces" },
      { name: "Outlet", desc: "Store designs that guide the customer journey, strengthen brand identity and drive conversions.", icon: "🛍️", slug: "commercial/retail-outlets" },
      { name: "Hospitality", desc: "Hotels, restaurants and cafés designed for memorable guest experiences and operational excellence.", icon: "🍽️", slug: "commercial/hospitality" },
      { name: "Healthcare & Clinics", desc: "Calming, hygienic spaces that prioritize patient comfort and efficient clinical workflows.", icon: "🏥", slug: "commercial/healthcare-clinics" },
      { name: "Educational Institution", desc: "Dynamic learning environments designed to inspire focus, creativity and collaboration.", icon: "🎓", slug: "commercial/educational-institutions" },
    ],
  },
  enterprise: {
    eyebrow: "ENTERPRISE",
    heading: "Workplaces calibrated for",
    headingAccent: "performance.",
    description: "Corporate environments designed for people, purpose and long-term value.",
    items: [
      { name: "Corporate Office Interiors", desc: "Executive-grade office spaces with boardrooms, lounges and workstations that command presence.", icon: "🏢", slug: "enterprise/corporate-offices" },
      { name: "Collaborative Workspaces", desc: "Open-plan co-working environments designed for flexibility, interaction and innovation.", icon: "🤝", slug: "enterprise/collaborative-workspaces" },
    ],
  },
  cta: {
    heading: "Ready to transform your space?",
    description: "Let's discuss your project and bring your vision to life.",
    buttonText: "Get in touch",
  },
};

export function resolveServiceSlug(category: "residential" | "commercial" | "enterprise", name: string): string {
  const n = name.toLowerCase();
  if (category === "residential") {
    if (n.includes("2bhk")) return "residential/apartment-2bhk";
    if (n.includes("3bhk")) return "residential/3bhk-interiors";
    if (n.includes("4bhk")) return "residential/4bhk-interiors";
    if (n.includes("villa")) return "residential/villa";
    return "residential";
  }
  if (category === "commercial") {
    if (n.includes("work") || n.includes("office")) return "commercial/office-workspaces";
    if (n.includes("outlet") || n.includes("retail")) return "commercial/retail-outlets";
    if (n.includes("hospit")) return "commercial/hospitality";
    if (n.includes("health") || n.includes("clinic")) return "commercial/healthcare-clinics";
    if (n.includes("educat") || n.includes("institution")) return "commercial/educational-institutions";
    return "commercial";
  }
  if (category === "enterprise") {
    if (n.includes("corporate") || n.includes("office")) return "enterprise/corporate-offices";
    if (n.includes("collab") || n.includes("work")) return "enterprise/collaborative-workspaces";
    return "enterprise";
  }
  return "";
}

function normalizeServiceItems(
  category: "residential" | "commercial" | "enterprise",
  rawItems: ServiceItem[]
): ServiceItem[] {
  return (rawItems || [])
    .filter((item) => !item.name.toLowerCase().includes("bungalow"))
    .map((item) => {
      let cleanName = item.name;
      if (category === "residential") {
        if (cleanName.includes("Apartment 2BHK")) cleanName = "2BHK Interior";
      } else if (category === "commercial") {
        if (cleanName.toLowerCase().includes("office workspace")) cleanName = "Workspace";
        else if (cleanName.toLowerCase().includes("retail outlet")) cleanName = "Outlet";
        else if (cleanName.toLowerCase().includes("educational")) cleanName = "Educational Institution";
      }
      const slug = item.slug || resolveServiceSlug(category, cleanName);
      return {
        ...item,
        name: cleanName,
        slug,
      };
    });
}

export async function getServicesData(): Promise<ServicesData> {
  if (!hasSanityConfig) {
    return {
      ...defaultServicesData,
      residential: {
        ...defaultServicesData.residential,
        items: normalizeServiceItems("residential", defaultServicesData.residential.items),
      },
      commercial: {
        ...defaultServicesData.commercial,
        items: normalizeServiceItems("commercial", defaultServicesData.commercial.items),
      },
      enterprise: {
        ...defaultServicesData.enterprise,
        items: normalizeServiceItems("enterprise", defaultServicesData.enterprise.items),
      },
    };
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = await client.fetch<any>(servicesQuery);
    if (!res) return defaultServicesData;
    return {
      hero: {
        eyebrow: res.heroEyebrow || defaultServicesData.hero.eyebrow,
        title: res.heroTitle || defaultServicesData.hero.title,
        titleAccent: res.heroTitleAccent || defaultServicesData.hero.titleAccent,
        subtitle: res.heroSubtitle || defaultServicesData.hero.subtitle,
        backgroundImage: res.heroBackgroundImage || defaultServicesData.hero.backgroundImage,
      },
      residential: {
        eyebrow: res.residential?.eyebrow || defaultServicesData.residential.eyebrow,
        heading: res.residential?.heading || defaultServicesData.residential.heading,
        headingAccent: res.residential?.headingAccent || defaultServicesData.residential.headingAccent,
        description: res.residential?.description || defaultServicesData.residential.description,
        items: normalizeServiceItems(
          "residential",
          res.residential?.items?.length ? res.residential.items : defaultServicesData.residential.items
        ),
      },
      commercial: {
        eyebrow: res.commercial?.eyebrow || defaultServicesData.commercial.eyebrow,
        heading: res.commercial?.heading || defaultServicesData.commercial.heading,
        headingAccent: res.commercial?.headingAccent || defaultServicesData.commercial.headingAccent,
        description: res.commercial?.description || defaultServicesData.commercial.description,
        items: normalizeServiceItems(
          "commercial",
          res.commercial?.items?.length ? res.commercial.items : defaultServicesData.commercial.items
        ),
      },
      enterprise: {
        eyebrow: res.enterprise?.eyebrow || defaultServicesData.enterprise.eyebrow,
        heading: res.enterprise?.heading || defaultServicesData.enterprise.heading,
        headingAccent: res.enterprise?.headingAccent || defaultServicesData.enterprise.headingAccent,
        description: res.enterprise?.description || defaultServicesData.enterprise.description,
        items: normalizeServiceItems(
          "enterprise",
          res.enterprise?.items?.length ? res.enterprise.items : defaultServicesData.enterprise.items
        ),
      },
      cta: res.cta?.heading ? res.cta : defaultServicesData.cta,
    };
  } catch {
    return defaultServicesData;
  }
}

// ----------------------------------------------------
// Gallery Page Data
// ----------------------------------------------------
export interface GalleryItem {
  name: string;
  location: string;
  type: string;
  image: string;
  status?: "Ongoing" | "Completed";
  progress?: number;
  year?: string;
}

export const defaultOngoingProjects: GalleryItem[] = [
  { name: "Modern Villa Interiors", location: "Kochi", type: "Residential", image: "/images/Living Room/Living Room/4.png", progress: 75, status: "Ongoing" },
  { name: "Corporate Office Redesign", location: "Bengaluru", type: "Enterprise", image: "/images/Commercial/Commercial/Hotel.png", progress: 45, status: "Ongoing" },
  { name: "Luxury 4BHK Apartment", location: "Chennai", type: "Residential", image: "/images/Bedroom/Bedroom/Premium.png", progress: 60, status: "Ongoing" },
  { name: "Restaurant & Café", location: "Kochi", type: "Commercial", image: "/images/Kitchen/Kitchen/Modern Kitchen (1).png", progress: 30, status: "Ongoing" },
];

export const defaultCompletedProjects: GalleryItem[] = [
  { name: "Contemporary Residence", location: "Kochi", type: "Residential", image: "/images/Living Room/Living Room/1.png", year: "2026", status: "Completed" },
  { name: "Premium 3BHK Interior", location: "Thrissur", type: "Residential", image: "/images/Bedroom/Bedroom/Classic Bedroom.png", year: "2026", status: "Completed" },
  { name: "Dental Clinic Design", location: "Ernakulam", type: "Healthcare", image: "/images/Commercial/Commercial/Dental Clinic.png", year: "2025", status: "Completed" },
  { name: "Modern Kitchen & Dining", location: "Kochi", type: "Residential", image: "/images/Kitchen/Kitchen/1.png", year: "2025", status: "Completed" },
  { name: "Kids Room Collection", location: "Bengaluru", type: "Residential", image: "/images/Kids Room/Kids Room/Kids Room.png", year: "2025", status: "Completed" },
  { name: "Luxury Living Spaces", location: "Mumbai", type: "Residential", image: "/images/Living Room/Living Room/Living.png", year: "2024", status: "Completed" },
];

export async function getGalleryData(): Promise<{ ongoing: GalleryItem[]; completed: GalleryItem[] }> {
  if (!hasSanityConfig) return { ongoing: defaultOngoingProjects, completed: defaultCompletedProjects };
  try {
    const list = await client.fetch<GalleryItem[]>(galleryQuery);
    if (!list || list.length === 0) {
      return { ongoing: defaultOngoingProjects, completed: defaultCompletedProjects };
    }
    const ongoing = list.filter((p) => p.status === "Ongoing" && Boolean(p.image));
    const completed = list.filter((p) => p.status === "Completed" && Boolean(p.image));
    return {
      ongoing: ongoing.length ? ongoing : defaultOngoingProjects,
      completed: completed.length ? completed : defaultCompletedProjects,
    };
  } catch {
    return { ongoing: defaultOngoingProjects, completed: defaultCompletedProjects };
  }
}

// ----------------------------------------------------
// Products Page Data
// ----------------------------------------------------
export type ProductCategory =
  | "Furniture & Furnishing"
  | "Interior Works"
  | "Fabrication & Glass"
  | "Outdoor & Services";

export const productFilterCategories: readonly ("All" | ProductCategory)[] = [
  "All",
  "Furniture & Furnishing",
  "Interior Works",
  "Fabrication & Glass",
  "Outdoor & Services",
];

export interface ProductItemData {
  num: string;
  slug: string;
  name: string;
  desc: string;
  features: string[];
  image?: string;
  imageAlt?: string;
  icon?: string;
  category: ProductCategory;
}

export interface BrandGroupData {
  category: string;
  brands: string[];
}

export const brandWorkGroups: BrandGroupData[] = [
  {
    category: "Paints",
    brands: ["JSW"],
  },
  {
    category: "Kitchen & Appliances",
    brands: ["Electrolux", "Crompton Greaves", "Crompton", "Havells", "Inventa"],
  },
  {
    category: "Doors & Fittings",
    brands: ["Ozone", "Doorset Euro"],
  },
  {
    category: "Comfort & Furnishing",
    brands: ["Suhanaa", "Nilkamal"],
  },
];

export const trustedClients: string[] = [
  "Hyundai Glovis",
  "Shriram Properties",
  "Tusker Designs",
];

export const defaultProductsData: ProductItemData[] = [
  {
    num: "01",
    slug: "wooden-furnitures",
    name: "Wooden Furnitures",
    desc: "Handcrafted solid wood furniture built with premium teak, walnut and oak. From dining tables to bookshelves, each piece is designed for lasting beauty and structural integrity.",
    features: ["Solid wood construction", "Custom finishes", "Lifetime durability", "Traditional & modern styles"],
    image: "/images/Dining/Dining/Dining.png",
    icon: "🪵",
    category: "Furniture & Furnishing",
  },
  {
    num: "02",
    slug: "custom-made-sofas",
    name: "Custom Made Sofas",
    desc: "Bespoke sofa designs tailored to your space, style and comfort preferences. Choose your fabric, dimensions and configuration for a truly personal centrepiece.",
    features: ["Made to measure", "Premium fabrics", "Ergonomic design", "5-year frame warranty"],
    image: "/images/Living Room/Living Room/Living.png",
    icon: "🛋️",
    category: "Furniture & Furnishing",
  },
  {
    num: "03",
    slug: "cushion-furnitures",
    name: "Cushion Furnitures",
    desc: "Luxuriously upholstered accent chairs, ottomans and seating designed for comfort without compromising on aesthetics. Perfect for living rooms and lounges.",
    features: ["High-density foam", "Stain-resistant fabrics", "Modular options", "Designer patterns"],
    image: "/images/Living Room/Living Room/3.png",
    icon: "💺",
    category: "Furniture & Furnishing",
  },
  {
    num: "04",
    slug: "recliners",
    name: "Recliners",
    desc: "Premium recliners with smooth mechanisms, plush cushioning and elegant leather or fabric upholstery. Designed for ultimate relaxation in your living space.",
    features: ["Manual & motorized", "Genuine leather options", "Zero-gravity positions", "Built-in lumbar support"],
    image: "/images/Living Room/Living Room/7.png",
    icon: "🪑",
    category: "Furniture & Furnishing",
  },
  {
    num: "05",
    slug: "curtains",
    name: "Curtains",
    desc: "Curated curtain collections ranging from sheer elegance to blackout luxury. Custom lengths, motorized tracks and premium fabrics to complement every interior.",
    features: ["Motorized options", "Blackout & sheer", "Custom sizing", "UV protection"],
    image: "/images/Bedroom/Bedroom/Bedroom.png",
    icon: "🪟",
    category: "Furniture & Furnishing",
  },
  {
    num: "06",
    slug: "false-ceiling",
    name: "False Ceiling",
    desc: "Interior & exterior false ceilings in gypsum, POP and PVC with integrated cove lighting.",
    features: ["Gypsum, POP & PVC options", "Cove & concealed lighting", "Interior & exterior use", "Custom designs"],
    image: "/products/false-ceiling.webp",
    icon: "🏠",
    category: "Interior Works",
  },
  {
    num: "07",
    slug: "painting-lighting",
    name: "Painting & Lighting",
    desc: "Complete interior and exterior painting with decorative lighting plans to lift every space.",
    features: ["Interior & exterior painting", "Texture & designer finishes", "Accent & ambient lighting", "Neat, on-time finishing"],
    image: "/products/painting-lighting.webp",
    icon: "🎨",
    category: "Interior Works",
  },
  {
    num: "08",
    slug: "home-theatres",
    name: "Home Theatres",
    desc: "Dedicated home theatre rooms with acoustic treatment, seating and lighting for a cinema-like feel.",
    features: ["Acoustic wall & ceiling treatment", "Projector & screen setup", "Recliner seating options", "Mood lighting"],
    icon: "🎬",
    category: "Interior Works",
  },
  {
    num: "09",
    slug: "doors-windows",
    name: "Doors & Windows",
    desc: "Doors and windows in wood, UPVC and aluminium, built to fit your design and security needs.",
    features: ["Wooden, UPVC & aluminium", "Custom sizes & finishes", "Sturdy hardware", "Sound & weather resistance"],
    image: "/products/doors-windows.webp",
    icon: "🚪",
    category: "Interior Works",
  },
  {
    num: "10",
    slug: "glass-work",
    name: "Glass Work",
    desc: "Pergola glass roofing, mirrors, partitions and custom glass installations.",
    features: ["Pergola glass work", "Decorative & wall mirrors", "Toughened glass options", "Precise installation"],
    image: "/products/glass-work.webp",
    icon: "🪞",
    category: "Fabrication & Glass",
  },
  {
    num: "11",
    slug: "tensile-canopies",
    name: "Tensile Canopies",
    desc: "Durable tensile structures for porches, parking, terraces and outdoor seating.",
    features: ["UV & weather resistant fabric", "Custom shapes & colours", "Parking & terrace use", "Low maintenance"],
    icon: "⛱️",
    category: "Outdoor & Services",
  },
  {
    num: "12",
    slug: "blinds",
    name: "Blinds",
    desc: "Roller, zebra and wooden blinds for light control and privacy.",
    features: ["Roller, zebra & wooden styles", "Light control & privacy", "Custom sizing", "Motorized options"],
    icon: "🪟",
    category: "Furniture & Furnishing",
  },
  {
    num: "13",
    slug: "ms-ss-fabrications",
    name: "MS / SS Fabrications",
    desc: "Custom mild steel and stainless steel work: railings, gates, grills, frames and staircases.",
    features: ["MS & SS fabrication", "Railings, gates & grills", "Rust-resistant finishes", "Made to measure"],
    icon: "🔩",
    category: "Fabrication & Glass",
  },
  {
    num: "14",
    slug: "upvc-fabrications",
    name: "UPVC Fabrications",
    desc: "UPVC windows, doors and partitions that are durable and easy to maintain.",
    features: ["Termite & rust proof", "Weather & noise resistant", "Low maintenance", "Energy efficient"],
    icon: "🏗️",
    category: "Fabrication & Glass",
  },
  {
    num: "15",
    slug: "centralised-ac",
    name: "Centralised AC (HVAC)",
    desc: "Planning and installation of centralised AC and HVAC systems for homes and commercial spaces.",
    features: ["Design & load planning", "Residential & commercial", "Energy-efficient systems", "Installation & support"],
    icon: "❄️",
    category: "Outdoor & Services",
  },
  {
    num: "16",
    slug: "landscaping",
    name: "Landscaping",
    desc: "Garden, terrace and balcony landscaping that blends greenery with your architecture.",
    features: ["Garden & terrace design", "Plant & lawn selection", "Outdoor lighting", "Hardscape elements"],
    icon: "🌿",
    category: "Outdoor & Services",
  },
  {
    num: "17",
    slug: "pest-control",
    name: "Pest Control Solutions",
    desc: "Safe, effective pest control for homes, offices and construction sites.",
    features: ["Termite & general pest control", "Safe, family-friendly methods", "Residential & commercial", "Scheduled treatments"],
    icon: "🐜",
    category: "Outdoor & Services",
  },
  {
    num: "18",
    slug: "signages",
    name: "Signages",
    desc: "Indoor and outdoor signage: name boards, LED signs and branding displays.",
    features: ["Name boards & LED signs", "Indoor & outdoor", "Custom branding", "Durable materials"],
    icon: "🪧",
    category: "Outdoor & Services",
  },
];

interface SanityCatalogProductRow {
  num?: string;
  slug?: string;
  name?: string;
  desc?: string;
  features?: string[];
  image?: string;
  imageAlt?: string;
  icon?: string;
  category?: ProductCategory;
}

export async function getProductsData(): Promise<ProductItemData[]> {
  if (!hasSanityConfig) return defaultProductsData;
  try {
    const list = await client.fetch<SanityCatalogProductRow[]>(productsCatalogQuery);
    const valid =
      list?.filter(
        (p): p is SanityCatalogProductRow & { name: string } => Boolean(p?.name)
      ) ?? [];
    if (!valid.length) return defaultProductsData;

    return valid.map((item, idx) => ({
      num: item.num || String(idx + 1).padStart(2, "0"),
      slug: item.slug || item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: item.name,
      desc: item.desc || "",
      features: Array.isArray(item.features) ? item.features : [],
      image: item.image || undefined,
      imageAlt: item.imageAlt || item.name,
      icon: item.icon || undefined,
      category: item.category || "Furniture & Furnishing",
    }));
  } catch {
    return defaultProductsData;
  }
}

export async function getPartnerBrandsData(): Promise<BrandGroupData[]> {
  if (!hasSanityConfig) return brandWorkGroups;
  try {
    const list = await client.fetch<BrandGroupData[]>(partnerBrandsQuery);
    const valid = list?.filter((g) => Boolean(g?.category && g?.brands?.length)) ?? [];
    return valid.length ? valid : brandWorkGroups;
  } catch {
    return brandWorkGroups;
  }
}

export async function getCorporateClientsData(): Promise<string[]> {
  if (!hasSanityConfig) return trustedClients;
  try {
    const list = await client.fetch<Array<{ name?: string }>>(corporateClientsQuery);
    const valid = list?.map((c) => c?.name).filter((n): n is string => Boolean(n)) ?? [];
    return valid.length ? valid : trustedClients;
  } catch {
    return trustedClients;
  }
}

// ----------------------------------------------------
// Portfolio Categories & Sub-Page Data
// ----------------------------------------------------
export interface RoomFeature {
  title: string;
  desc: string;
}

export interface RoomData {
  name: string;
  slug?: string;
  eyebrow: string;
  title: string;
  titleAccent: string;
  subtitle: string;
  heroImage: string;
  coverImage?: string;
  overview: string;
  features: RoomFeature[];
  materials: string[];
  images: string[];
}

export const defaultRoomsData: Record<string, RoomData> = {
  "living-room": {
    name: "Living Room",
    eyebrow: "PORTFOLIO · LIVING ROOMS",
    title: "The heart of",
    titleAccent: "the home.",
    subtitle: "Sophisticated living spaces balanced for comfort, conversation, and visual grandeur.",
    heroImage: "/images/Living Room/Living Room/Living.png",
    overview: "Our living room designs combine architectural lighting, bespoke media consoles, and curated seating configurations to create spaces that welcome and inspire.",
    features: [
      { title: "Bespoke Entertainment Consoles", desc: "Concealed wire management, fluted wall claddings, and floating stone-finish credenzas." },
      { title: "Architectural Ceiling & Illumination", desc: "Warm recessed cove lights, profile tracks, and designer accent pendants." },
      { title: "Custom Seating & Upholstery", desc: "Ergonomic sofa layouts engineered with stain-resistant premium textiles." },
    ],
    materials: ["Italian Marble Accents", "Smoked Oak Veneer", "Warm Brass Detailing", "Acoustic Wall Panels"],
    images: [
      "/images/Living Room/Living Room/Living.png",
      "/images/Living Room/Living Room/1.png",
      "/images/Living Room/Living Room/129 Living.png",
      "/images/Living Room/Living Room/2.png",
      "/images/Living Room/Living Room/3.png",
      "/images/Living Room/Living Room/4.png",
      "/images/Living Room/Living Room/5.png",
      "/images/Living Room/Living Room/6 (1).png",
      "/images/Living Room/Living Room/6 (3).png",
      "/images/Living Room/Living Room/7.png",
      "/images/Living Room/Living Room/8.png",
      "/images/Living Room/Living Room/Modern altar shrine with warm lighting.png",
      "/images/Living Room/Living Room/living_room_furniture_high_quality (2).png",
      "/images/Living Room/Living Room/1772258803450.jpg",
    ],
  },
  "modular-kitchen": {
    name: "Modular Kitchen",
    eyebrow: "PORTFOLIO · KITCHENS",
    title: "Precision engineered",
    titleAccent: "culinary hubs.",
    subtitle: "German-standard modular hardware, seamless anti-fingerprint surfaces, and intuitive work triangles.",
    heroImage: "/images/Kitchen/Kitchen/Modern Kitchen (1).png",
    overview: "Every kitchen we craft maximizes functional efficiency through smart corner pullouts, integrated appliances, and durable, heat-resistant quartz worktops.",
    features: [
      { title: "Ergonomic Golden Triangle", desc: "Effortless flow between preparation, cooking, and refrigeration zones." },
      { title: "Hettich & Ebco Soft-Close Systems", desc: "Heavy-duty tandem drawers, lift-up bi-fold shutters, and silent-close hinges." },
      { title: "Quartz & Solid Countertops", desc: "Non-porous, scratch-proof surfaces designed for everyday heavy Indian cooking." },
    ],
    materials: ["Anti-fingerprint Acrylic", "BWP Grade Marine Plywood", "Quartz Countertops", "Lacquer Glass Shutters"],
    images: [
      "/images/Kitchen/Kitchen/Modern Kitchen (1).png",
      "/images/Kitchen/Kitchen/1.png",
      "/images/Kitchen/Kitchen/Modern Kitchen (2).png",
      "/images/Kitchen/Kitchen/Modern Kitchen (3).png",
      "/images/Kitchen/Kitchen/Modern Kitchen (4).png",
      "/images/Kitchen/Kitchen/Modern Sage-Green Scandinavian Kitchen.png",
      "/images/Kitchen/Kitchen/Modern Scandinavian U-shaped kitchen design.png",
      "/images/Kitchen/Kitchen/Modern minimalistic kitchen design.png",
      "/images/Kitchen/Kitchen/Modern minimalistic kitchen with green accents.png",
      "/images/Kitchen/Kitchen/Modern yellow kitchen with dark accents.png",
      "/images/Kitchen/Kitchen/Warm Beige Marble Modern Kitchen.png",
      "/images/Kitchen/Kitchen/Warm Blush and Walnut Kitchen.png",
      "/images/Kitchen/Kitchen/Warm Minimalist Kitchen with Glass Cabinets.png",
      "/images/Kitchen/Kitchen/Warm Modern Kitchen Breakfast Bar(1).png",
      "/images/Kitchen/Kitchen/Warm Modern Kitchen with City Views.png",
      "/images/Kitchen/Kitchen/Warm Sage Green Kitchen Retreat.png",
      "/images/Kitchen/Kitchen/dining_room_premium_daylight.jpg",
    ],
  },
  kitchen: {
    name: "Modular Kitchen",
    eyebrow: "PORTFOLIO · KITCHENS",
    title: "Precision engineered",
    titleAccent: "culinary hubs.",
    subtitle: "German-standard modular hardware, seamless anti-fingerprint surfaces, and intuitive work triangles.",
    heroImage: "/images/Kitchen/Kitchen/Modern Kitchen (1).png",
    overview: "Every kitchen we craft maximizes functional efficiency through smart corner pullouts, integrated appliances, and durable, heat-resistant quartz worktops.",
    features: [
      { title: "Ergonomic Golden Triangle", desc: "Effortless flow between preparation, cooking, and refrigeration zones." },
      { title: "Hettich & Ebco Soft-Close Systems", desc: "Heavy-duty tandem drawers, lift-up bi-fold shutters, and silent-close hinges." },
      { title: "Quartz & Solid Countertops", desc: "Non-porous, scratch-proof surfaces designed for everyday heavy Indian cooking." },
    ],
    materials: ["Anti-fingerprint Acrylic", "BWP Grade Marine Plywood", "Quartz Countertops", "Lacquer Glass Shutters"],
    images: [
      "/images/Kitchen/Kitchen/Modern Kitchen (1).png",
      "/images/Kitchen/Kitchen/1.png",
      "/images/Kitchen/Kitchen/Modern Kitchen (2).png",
      "/images/Kitchen/Kitchen/Modern Kitchen (3).png",
      "/images/Kitchen/Kitchen/Modern Kitchen (4).png",
      "/images/Kitchen/Kitchen/Modern Sage-Green Scandinavian Kitchen.png",
      "/images/Kitchen/Kitchen/Modern Scandinavian U-shaped kitchen design.png",
      "/images/Kitchen/Kitchen/Modern minimalistic kitchen design.png",
      "/images/Kitchen/Kitchen/Modern minimalistic kitchen with green accents.png",
      "/images/Kitchen/Kitchen/Modern yellow kitchen with dark accents.png",
      "/images/Kitchen/Kitchen/Warm Beige Marble Modern Kitchen.png",
      "/images/Kitchen/Kitchen/Warm Blush and Walnut Kitchen.png",
      "/images/Kitchen/Kitchen/Warm Minimalist Kitchen with Glass Cabinets.png",
      "/images/Kitchen/Kitchen/Warm Modern Kitchen Breakfast Bar(1).png",
      "/images/Kitchen/Kitchen/Warm Modern Kitchen with City Views.png",
      "/images/Kitchen/Kitchen/Warm Sage Green Kitchen Retreat.png",
      "/images/Kitchen/Kitchen/dining_room_premium_daylight.jpg",
    ],
  },
  bedroom: {
    name: "Master & Guest Bedrooms",
    eyebrow: "PORTFOLIO · BEDROOMS",
    title: "Sanctuaries of rest",
    titleAccent: "and quiet luxury.",
    subtitle: "Thoughtfully zoned master suites, walk-in closets, and customized acoustic paneling.",
    heroImage: "/images/Bedroom/Bedroom/Classic Bedroom.png",
    overview: "We turn bedrooms into deeply restorative personal sanctuaries with integrated lighting scenes, upholstered feature headboards, and ample storage solutions.",
    features: [
      { title: "Floor-to-Ceiling Wardrobes", desc: "Custom tinted glass, sensor LED wardrobe profiles, and built-in vanity stations." },
      { title: "Acoustic Bedhead Paneling", desc: "Fabric or leatherette wrapped wall panels that dampen ambient noise." },
      { title: "Multifunctional Study Desks", desc: "Integrated executive work nooks that blend harmoniously into room aesthetics." },
    ],
    materials: ["Fluted Wood Slats", "Tinted Mirrored Shutters", "Italian Leatherette", "Warm Neutral Laminates"],
    images: [
      "/images/Bedroom/Bedroom/Classic Bedroom.png",
      "/images/Bedroom/Bedroom/Premium.png",
      "/images/Bedroom/Bedroom/Bedroom.png",
      "/images/Bedroom/Bedroom/Classic Bedroom wardrobe with work table.png",
      "/images/Bedroom/Bedroom/Pastel with wood combo.png",
      "/images/Bedroom/Bedroom/Walk-in-Wardrobe 1.png",
      "/images/Bedroom/Bedroom/Walk-in-Wardrobe 2.png",
      "/images/Bedroom/Bedroom/a_cozy_modern_minimalist_bedroom_interior_photogr.png",
      "/images/Bedroom/Bedroom/1.jpeg",
      "/images/Bedroom/Bedroom/2.jpeg",
      "/images/Bedroom/Bedroom/3 (1).png",
      "/images/Bedroom/Bedroom/3 (2).png",
      "/images/Bedroom/Bedroom/ChatGPT Image Aug 1, 2026, 03_50_24 PM.png",
      "/images/Bedroom/Bedroom/ChatGPT Image May 1, 2026, 01_33_11 PM.png",
      "/images/Bedroom/Bedroom/Contemporary minimalist entryway vanity design.png",
      "/images/Bedroom/Bedroom/Cozy Mauve and Navy Bedroom Retreat.png",
      "/images/Bedroom/Bedroom/Custom walnut wardrobe with vanity section.png",
      "/images/Bedroom/Bedroom/Minimalist room with navy wardrobe.png",
      "/images/Bedroom/Bedroom/Modern Minimalist Bedroom Retreat.png",
      "/images/Bedroom/Bedroom/Modern Neutral Entryway with Built-Ins.png",
      "/images/Bedroom/Bedroom/Modern Sage Green Bedroom Retreat.png",
      "/images/Bedroom/Bedroom/Modern bedroom with oak furniture.png",
      "/images/Bedroom/Bedroom/Modern home office with brass accents.png",
      "/images/Bedroom/Bedroom/Modern minimalist bedroom wardrobe and vanity.png",
      "/images/Bedroom/Bedroom/Modern minimalist walk-in closet design.png",
      "/images/Bedroom/Bedroom/Warm Blush Modern Bedroom.png",
      "/images/Bedroom/Bedroom/Warm Minimalist Bedroom Alcove.png",
      "/images/Bedroom/Bedroom/Warm Minimalist Bedroom Studio.png",
      "/images/Bedroom/Bedroom/Warm Minimalist Home Office Lounge.png",
      "/images/Bedroom/Bedroom/Warm Olive Modern Bedroom Retreat.png",
      "/images/Bedroom/Bedroom/aa (1).jpg",
      "/images/Bedroom/Bedroom/premium_modern_bedroom_daylight.png",
    ],
  },
  "kids-room": {
    name: "Kids Room",
    eyebrow: "PORTFOLIO · KIDS ROOMS",
    title: "Spaces to imagine,",
    titleAccent: "learn and grow.",
    subtitle: "Playful, safe, and adaptable children's rooms designed with ergonomic storage and study setups.",
    heroImage: "/images/Kids Room/Kids Room/Kids Room.png",
    overview: "Designed to evolve as your children grow, our kids' rooms balance creative play, structured study space, and generous toy and book organization.",
    features: [
      { title: "Safe Rounded Edges", desc: "Child-safe finishes, non-toxic waterborne coatings, and soft cushioned edges." },
      { title: "Loft Beds & Study Hubs", desc: "Space-saving bunk or loft arrangements with integrated work desks." },
      { title: "Accessible Organization", desc: "Low-height modular cubbies, drawer organizers, and colorful pin-up display walls." },
    ],
    materials: ["Non-toxic Pastel Laminates", "Birch Plywood", "Magnetic Whiteboard Paneling", "Soft Fabrics"],
    images: [
      "/images/Kids Room/Kids Room/Kids Room.png",
      "/images/Kids Room/Kids Room/Loft Bed with study table.png",
      "/images/Kids Room/Kids Room/6 (2).png",
      "/images/Kids Room/Kids Room/ChatGPT Image Aug 26, 2026, 04_10_34 PM.png",
      "/images/Kids Room/Kids Room/Modern home office with lounge area.png",
      "/images/Kids Room/Kids Room/Modern minimalist home office setup.png",
      "/images/Kids Room/Kids Room/Pastel Butterfly Bedroom with Cat-Ear Bed.png",
      "/images/Kids Room/Kids Room/SR.png",
      "/images/Kids Room/Kids Room/Warm Minimalist Bedroom with Pink Accents.png",
      "/images/Kids Room/Kids Room/room.png",
    ],
  },
  dining: {
    name: "Dining Spaces",
    eyebrow: "PORTFOLIO · DINING",
    title: "Moments made",
    titleAccent: "around the table.",
    subtitle: "Warm, inviting dining rooms engineered for both family dinners and memorable hosting.",
    heroImage: "/images/Dining/Dining/Dining.png",
    overview: "We shape dining rooms that foster connection, highlighting distinctive light fixtures, statement tables, and complementary crockery cabinets.",
    features: [
      { title: "Custom Statement Tables", desc: "Solid hardwood, ceramic-topped, and marble dining tables seating 6 to 10 guests." },
      { title: "Bar & Crockery Units", desc: "Backlit fluted glass bar display cabinets with dedicated wine rack storage." },
      { title: "Layered Dining Lighting", desc: "Low-hanging pendant chandeliers paired with dimmable perimeter warm spots." },
    ],
    materials: ["Italian Sintered Stone", "Solid Teak & Oak", "Frosted & Reeded Glass", "Brushed Brass"],
    images: [
      "/images/Dining/Dining/Dining.png",
      "/images/Dining/Dining/2.png",
      "/images/Kitchen/Kitchen/dining_room_premium_daylight.jpg",
      "/images/Kitchen/Kitchen/Warm Modern Kitchen Breakfast Bar(1).png",
    ],
  },
  office: {
    name: "Home Office & Workspaces",
    eyebrow: "PORTFOLIO · OFFICES",
    title: "Focused calm for",
    titleAccent: "deep work.",
    subtitle: "Ergonomically tuned study nooks, executive cabins, and modern home office suites.",
    heroImage: "/images/Commercial/Commercial/Hotel.png",
    overview: "Designed for concentration and productivity, our office interiors optimize natural light, conceal cables, and feature acoustic dampening surfaces.",
    features: [
      { title: "Cable-Free Desks", desc: "Hidden grommets, power docks, and integrated cable raceways." },
      { title: "Acoustic Wall Cladding", desc: "Fabric panels and wooden baffles that minimize echo during video conferences." },
      { title: "Custom Bookcases & Credenzas", desc: "Ample filing capacity, display shelving for awards and curated books." },
    ],
    materials: ["Smoked Walnut", "Powder-coated Matte Black Steel", "Acoustic Felt", "Lacquered Glass"],
    images: [
      "/images/Commercial/Commercial/Hotel.png",
      "/images/Commercial/Commercial/Dental Clinic.png",
      "/images/Bedroom/Bedroom/Classic Bedroom wardrobe with work table.png",
      "/images/Bedroom/Bedroom/Modern home office with brass accents.png",
      "/images/Bedroom/Bedroom/Warm Minimalist Home Office Lounge.png",
      "/images/Kids Room/Kids Room/Modern home office with lounge area.png",
      "/images/Kids Room/Kids Room/Modern minimalist home office setup.png",
    ],
  },
  commercial: {
    name: "Commercial Spaces",
    eyebrow: "PORTFOLIO · COMMERCIAL",
    title: "Environments that",
    titleAccent: "elevate your brand.",
    subtitle: "Retail storefronts, boutique hotels, restaurants, and medical clinics that leave lasting impressions.",
    heroImage: "/images/Commercial/Commercial/Hotel.png",
    overview: "Commercial interiors engineered to support customer movement, brand storytelling, and high-traffic resilience.",
    features: [
      { title: "High-Traffic Surface Durability", desc: "Commercial grade laminate coatings and anti-skid porcelain flooring." },
      { title: "Brand Identity Integration", desc: "Custom reception desks, 3D backlit logo walls, and display vitrines." },
      { title: "Compliant HVAC & Lighting Layouts", desc: "Energy-efficient lighting distribution and optimized climate airflows." },
    ],
    materials: ["Corian Solid Surfaces", "Commercial Vitrified Tiles", "Architectural LED Tracks", "Acoustic Ceiling Grid"],
    images: [
      "/images/Commercial/Commercial/Hotel.png",
      "/images/Commercial/Commercial/Dental Clinic.png",
      "/images/Commercial/Commercial/Dental Clinic 1.png",
      "/images/Commercial/Commercial/Elegant Textiles in a Modern Showroom.png",
      "/images/Commercial/Commercial/Luxury Jewelry Boutique Interior.png",
      "/images/Commercial/Commercial/Modern Jewelry Showroom with Velvet Displays.png",
      "/images/Commercial/Commercial/Pastel Biophilic Café Interior.png",
      "/images/Commercial/Commercial/Warm Modern Textile Boutique.png",
      "/images/Commercial/Commercial/WhatsApp Image 2026-08-12 at 16.43.38 (1).jpeg",
      "/images/Commercial/Commercial/image-gen-1(20260806-123352).png",
      "/images/Commercial/Commercial/image-gen-1(20260812-111047).png",
      "/images/Commercial/Commercial/image-gen-1.png",
    ],
  },
  bathroom: {
    name: "Luxury Bathrooms",
    eyebrow: "PORTFOLIO · BATHROOMS",
    title: "Spa-like calm in",
    titleAccent: "your own home.",
    subtitle: "Waterproofed modular vanities, LED back-lit mirrors, and concealed plumbing suites.",
    heroImage: "/images/Bathroom/Modern Spa Bathroom with Warm Lighting.png",
    overview: "We turn functional bathrooms into luxurious private retreats with floating vanities, niche lighting, and walk-in rain showers.",
    features: [
      { title: "Moisture-Resistant Vanities", desc: "100% waterproof HDHMR cabinetry with soft-close drawer organizers." },
      { title: "LED Backlit Mirrors", desc: "Anti-fog demister mirrors with customizable daylight/warm light settings." },
      { title: "Seamless Glass Partitions", desc: "Toughened frameless glass enclosures separating wet and dry zones." },
    ],
    materials: ["Large Format Porcelain Slabs", "Waterproof HDHMR", "Rose Gold & Matte Black Fixtures", "Fluted Glass"],
    images: [
      "/images/Bathroom/Modern Spa Bathroom with Warm Lighting.png",
      "/images/Bathroom/Modern Marble Bathroom Vanity.png",
      "/images/Bathroom/Modern Minimalist Laundry Nook.png",
      "/images/Bathroom/Modern minimalist laundry nook (1).png",
      "/images/Bathroom/Modern spa bathroom with teal accents.png",
      "/images/Bedroom/Bedroom/Walk-in-Wardrobe 1.png",
      "/images/Bedroom/Bedroom/Walk-in-Wardrobe 2.png",
    ],
  },
};

export interface PortfolioCategoryData {
  name: string;
  slug: string;
  coverImage?: string;
  images: string[];
}

export const defaultPortfolioCategories: PortfolioCategoryData[] = [
  { name: defaultRoomsData["living-room"].name, slug: "living-room", images: defaultRoomsData["living-room"].images },
  { name: defaultRoomsData["modular-kitchen"].name, slug: "modular-kitchen", images: defaultRoomsData["modular-kitchen"].images },
  { name: defaultRoomsData["bedroom"].name, slug: "bedroom", images: defaultRoomsData["bedroom"].images },
  { name: defaultRoomsData["kids-room"].name, slug: "kids-room", images: defaultRoomsData["kids-room"].images },
  { name: defaultRoomsData["dining"].name, slug: "dining", images: defaultRoomsData["dining"].images },
  { name: defaultRoomsData["office"].name, slug: "office", images: defaultRoomsData["office"].images },
  { name: defaultRoomsData["commercial"].name, slug: "commercial", images: defaultRoomsData["commercial"].images },
  { name: defaultRoomsData["bathroom"].name, slug: "bathroom", images: defaultRoomsData["bathroom"].images },
];

export async function getPortfolioCategories(): Promise<PortfolioCategoryData[]> {
  if (!hasSanityConfig) return defaultPortfolioCategories;
  try {
    const list = await client.fetch<PortfolioCategoryData[]>(portfolioCategoriesQuery);
    const valid = list?.filter((c) => c.images && c.images.length > 0) ?? [];
    return valid.length ? valid : defaultPortfolioCategories;
  } catch {
    return defaultPortfolioCategories;
  }
}

export async function getPortfolioCategoryBySlug(slug: string): Promise<RoomData | null> {
  const normalizedSlug = slug.toLowerCase();
  const fallbackKey = normalizedSlug === "modular-kitchen" ? "modular-kitchen" : normalizedSlug;
  const fallback = defaultRoomsData[fallbackKey] || defaultRoomsData[normalizedSlug] || null;

  if (!hasSanityConfig) return fallback;
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = await client.fetch<any>(portfolioCategoryBySlugQuery, { slug: normalizedSlug });
    if (!res) return fallback;

    const validImages = Array.isArray(res.images) ? res.images.filter((img: unknown) => typeof img === "string" && img.length > 0) : [];

    return {
      name: res.name || fallback?.name || "",
      slug: res.slug || normalizedSlug,
      eyebrow: res.eyebrow || fallback?.eyebrow || `PORTFOLIO · ${res.name?.toUpperCase() || ""}`,
      title: res.heroTitle || fallback?.title || res.name || "",
      titleAccent: res.heroTitleAccent || fallback?.titleAccent || "",
      subtitle: res.heroSubtitle || fallback?.subtitle || "",
      heroImage: res.heroImage || res.coverImage || (validImages.length > 0 ? validImages[0] : fallback?.heroImage || ""),
      coverImage: res.coverImage || fallback?.coverImage,
      overview: res.overview || fallback?.overview || "",
      features: (res.features && res.features.length > 0) ? res.features : fallback?.features || [],
      materials: (res.materials && res.materials.length > 0) ? res.materials : fallback?.materials || [],
      images: validImages.length > 0 ? validImages : fallback?.images || [],
    };
  } catch {
    return fallback;
  }
}

// ----------------------------------------------------
// Testimonials Data
// ----------------------------------------------------
export interface TestimonialData {
  quote: string;
  name: string;
  place: string;
  project: string;
  rating: number;
}

export const defaultTestimonials: TestimonialData[] = [
  {
    quote: "The team listened closely, then made every room feel more considered than we imagined possible. Our 3BHK apartment feels like a luxury villa now.",
    name: "Priya & Arun Menon",
    place: "Kochi",
    project: "3BHK Apartment Interior",
    rating: 5,
  },
  {
    quote: "The process was grounded, thoughtful and exceptionally clear from the first sketch to the final detail. Our office space completely transformed.",
    name: "Rajesh Kumar",
    place: "Bengaluru",
    project: "Corporate Office Design",
    rating: 5,
  },
  {
    quote: "Vinskape understood our brand identity and translated it beautifully into our restaurant space. Customers constantly compliment the ambiance.",
    name: "Sneha Patel",
    place: "Mumbai",
    project: "Restaurant Interior",
    rating: 5,
  },
  {
    quote: "From modular kitchen to kids room, every single space in our villa was designed with such attention to detail. Truly exceptional work.",
    name: "Dr. Anand & Deepa",
    place: "Thrissur",
    project: "Villa Interior",
    rating: 5,
  },
  {
    quote: "The dental clinic design they created puts our patients at ease instantly. The calming colors and smart layout have made a real difference.",
    name: "Dr. Sarah Thomas",
    place: "Ernakulam",
    project: "Dental Clinic Design",
    rating: 5,
  },
  {
    quote: "We chose Vinskape for our 4BHK and the results exceeded all expectations. The walk-in wardrobe alone is worth every penny!",
    name: "Mohammed & Fathima",
    place: "Calicut",
    project: "4BHK Premium Interior",
    rating: 5,
  },
];

export async function getTestimonials(): Promise<TestimonialData[]> {
  if (!hasSanityConfig) return defaultTestimonials;
  try {
    const list = await client.fetch<TestimonialData[]>(testimonialsQuery);
    return list?.length ? list : defaultTestimonials;
  } catch {
    return defaultTestimonials;
  }
}

// ----------------------------------------------------
// Contact Page Data
// ----------------------------------------------------
export interface ContactPageData {
  heroEyebrow: string;
  heroTitle: string;
  heroTitleAccent: string;
  heroSubtitle: string;
  heading: string;
  headingAccent: string;
  description: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  workingHours: string;
  instagram: string;
  facebook?: string;
  linkedin?: string;
}

export const defaultContactData: ContactPageData = {
  heroEyebrow: "CONTACT VINSKAPE",
  heroTitle: "Bring us the beginning",
  heroTitleAccent: "of an idea.",
  heroSubtitle: "Whether it's a question, a concept, or a complete brief — we'd love to hear from you.",
  heading: "Let's start a",
  headingAccent: "conversation.",
  description: "Reach out to us through any of the channels below, or fill out the form and we'll get back to you within 24 hours.",
  phone: "+91 81110 00245",
  whatsapp: "+91 81110 00245",
  email: "studio@vinskape.in",
  address: "S.No.75 Ponmar Kandigai Road, Opposite Jones Castle Valley, Vengadamangalam, Chennai - 600127",
  workingHours: "Mon–Sat, 09:30–19:00",
  instagram: "https://www.instagram.com/vinskape?igsi=MXQwYW5qZHYyMDFpaA==",
};

export async function getContactData(): Promise<ContactPageData> {
  if (!hasSanityConfig) return defaultContactData;
  try {
    const res = await client.fetch<Partial<ContactPageData>>(contactQuery);
    if (!res) return defaultContactData;
    return {
      heroEyebrow: res.heroEyebrow || defaultContactData.heroEyebrow,
      heroTitle: res.heroTitle || defaultContactData.heroTitle,
      heroTitleAccent: res.heroTitleAccent || defaultContactData.heroTitleAccent,
      heroSubtitle: res.heroSubtitle || defaultContactData.heroSubtitle,
      heading: res.heading || defaultContactData.heading,
      headingAccent: res.headingAccent || defaultContactData.headingAccent,
      description: res.description || defaultContactData.description,
      phone: res.phone || defaultContactData.phone,
      whatsapp: res.whatsapp || defaultContactData.whatsapp,
      email: res.email || defaultContactData.email,
      address: res.address || defaultContactData.address,
      workingHours: res.workingHours || defaultContactData.workingHours,
      instagram: res.instagram || defaultContactData.instagram,
      facebook: res.facebook,
      linkedin: res.linkedin,
    };
  } catch {
    return defaultContactData;
  }
}

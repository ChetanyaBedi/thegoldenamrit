import { EMPTY_LABEL, formatMeasure, specsFor } from "@/lib/product-fields";
import type {
  BundleItem,
  MeasurementUnit,
  PackContent,
  PackStyle,
  PackTone,
  Product,
  ProductType,
  ProductVariant,
} from "@/types/product";

/**
 * PRODUCT CATALOGUE — SAMPLE SEED DATA
 * ------------------------------------------------------------------
 * Every product, pack size, price and stock level here is a PLACEHOLDER for
 * the preview store. None of it is confirmed inventory, and no ingredient,
 * allergen, origin, processing or certification detail is stated.
 *
 * With a database configured, run `npm run db:seed` once to load this, then
 * manage the real catalogue in /admin/products.
 */

type V = [value: number, unit: MeasurementUnit, price: number, stock?: number];

function variants(prefix: string, list: V[]): ProductVariant[] {
  return list.map(([value, unit, price, stock = 40]) => {
    const id = `${prefix}-${value}${unit}`.toLowerCase();
    return {
      id,
      sku: `TGA-${id.toUpperCase()}`,
      label: formatMeasure(value, unit),
      measurementValue: value,
      unit,
      price,
      compareAtPrice: null,
      mrp: null,
      stockQuantity: stock,
      trackInventory: true,
      image: null,
      active: true,
    };
  });
}

interface Def {
  slug: string;
  name: string;
  category: string;
  sub: string | null;
  type: ProductType;
  tagline: string;
  short: string;
  description: string[];
  pack: [PackStyle, PackTone, PackContent, string, [string, string]];
  variants: ProductVariant[];
  specs?: Record<string, string>;
  usage?: string[];
  storage?: string[];
  highlights?: string[];
  featured?: boolean;
  isNew?: boolean;
  related?: string[];
  fbt?: string[];
  bundle?: BundleItem[];
}

const DRY_STORAGE = [
  "Store in an airtight container in a cool, dry place.",
  "Keep away from steam, moisture and direct sunlight.",
  "Always use a dry spoon.",
];
const OIL_STORAGE = [
  "Store in a cool, dark place with the cap tightly closed.",
  "Keep away from direct sunlight and heat from the stove.",
];

let order = 0;
function product(d: Def): Product {
  order += 1;
  return {
    id: d.slug,
    slug: d.slug,
    name: d.name,
    categoryId: d.category,
    subcategoryId: d.sub,
    productType: d.type,
    tagline: d.tagline,
    shortDescription: d.short,
    description: d.description,
    images: [],
    pack: { style: d.pack[0], tone: d.pack[1], content: d.pack[2], fill: d.pack[3], lines: d.pack[4] },
    specifications: specsFor(d.type, d.specs),
    label: { ...EMPTY_LABEL },
    usage: d.usage ?? [],
    storage: d.storage ?? (d.type === "oil" ? OIL_STORAGE : DRY_STORAGE),
    highlights: d.highlights ?? [],
    variants: d.variants,
    featured: d.featured ?? false,
    isNew: d.isNew ?? false,
    active: true,
    isSample: true,
    relatedSlugs: d.related ?? [],
    frequentlyBoughtWith: d.fbt ?? [],
    bundleItems: d.bundle ?? [],
    seo: {},
    sortOrder: order,
  };
}

/* ── Hing ────────────────────────────────────────────────────────────── */
const hing: Product[] = [
  product({
    slug: "golden-compounded-hing",
    name: "Golden Compounded Hing",
    category: "hing",
    sub: "compounded",
    type: "hing",
    tagline: "The everyday pinch, perfected",
    short: "A balanced compounded hing for daily tadkas: dal, sabzi, kadhi and more.",
    description: [
      "Compounded hing is the form most Indian kitchens reach for every day. The resin is blended with an edible base so a small pinch measures easily and blooms evenly in hot oil or ghee.",
      "Add it to the tadka just after the seeds crackle. The sharp raw note softens into a deep, savoury aroma that carries through the whole dish.",
    ],
    pack: ["tin", "forest", "powder", "#EAD9A6", ["Compounded", "Hing"]],
    variants: variants("gch", [[50, "g", 149, 60], [100, "g", 279, 32], [200, "g", 529, 6]]),
    specs: { Form: "Compounded (powder)" },
    usage: [
      "Heat oil or ghee, add whole seeds, then a small pinch of hing for a few seconds before the next ingredient.",
      "Start with less than you think. A pinch is usually enough for a family pot of dal.",
    ],
    highlights: ["Everyday tadka", "Easy to measure"],
    featured: true,
    related: ["fine-hing-powder", "hing-granules", "jeera-cumin-seeds"],
    fbt: ["jeera-cumin-seeds", "haldi-powder"],
  }),
  product({
    slug: "fine-hing-powder",
    name: "Fine Hing Powder",
    category: "hing",
    sub: "powder",
    type: "hing",
    tagline: "Quick to bloom, rich in aroma",
    short: "Finely milled hing powder for a fast, fragrant tadka.",
    description: [
      "A fine powder that releases its aroma within seconds of touching hot oil, ideal for quick weekday cooking.",
      "Sprinkle it into tempering for dals, buttermilk, raitas and dry vegetables, or whisk a little into batters.",
    ],
    pack: ["jar", "gold", "powder", "#EFE0B4", ["Hing", "Powder"]],
    variants: variants("fhp", [[25, "g", 99], [50, "g", 179], [100, "g", 329, 0]]),
    specs: { Form: "Powder" },
    usage: ["Add a pinch to hot fat and stir for a few seconds before the next ingredient."],
    highlights: ["Fine texture", "Fast aroma release"],
    featured: true,
    related: ["golden-compounded-hing", "rai-mustard-seeds"],
    fbt: ["rai-mustard-seeds"],
  }),
  product({
    slug: "hing-granules",
    name: "Hing Granules",
    category: "hing",
    sub: "granules",
    type: "hing",
    tagline: "A little texture, a lot of aroma",
    short: "Granulated hing that dissolves readily in hot oil or ghee.",
    description: [
      "Granules sit between powder and resin: easy to portion with a spoon, and they melt into a hot tadka without fuss.",
      "Well suited to pickling masalas, kadhi and slow-cooked dals where the aroma has time to develop.",
    ],
    pack: ["pouch", "sage", "seeds", "#E5D3A0", ["Hing", "Granules"]],
    variants: variants("hgr", [[50, "g", 169], [100, "g", 309], [500, "g", 1399, 8]]),
    specs: { Form: "Granules" },
    usage: ["Add a few granules to hot oil or ghee and let them dissolve before adding vegetables or dal."],
    related: ["golden-compounded-hing", "methi-dana"],
    fbt: ["methi-dana"],
  }),
  product({
    slug: "raw-hing-resin",
    name: "Raw Hing Resin",
    category: "hing",
    sub: "raw",
    type: "hing",
    tagline: "For the purist's kitchen",
    short: "Unblended hing resin pieces. Intense, aromatic and made to be used sparingly.",
    description: [
      "Raw hing is the resin itself, before it is blended with any base. It is far more concentrated than compounded hing, so the smallest piece goes a long way.",
      "Traditionally a tiny piece is crushed or dissolved in a few drops of warm water before cooking.",
    ],
    pack: ["jar", "brown", "resin", "#6B4022", ["Raw", "Hing"]],
    variants: variants("rhr", [[10, "g", 199], [25, "g", 449, 4]]),
    specs: { Form: "Resin pieces" },
    usage: ["Crush a piece the size of a grain of rice, or dissolve it in a few drops of warm water, then add to hot fat."],
    highlights: ["Unblended", "Highly concentrated"],
    featured: true,
    related: ["golden-compounded-hing", "fine-hing-powder"],
  }),
  product({
    slug: "strong-aroma-hing",
    name: "Strong Aroma Hing",
    category: "hing",
    sub: "compounded",
    type: "hing",
    tagline: "For cooks who like it bold",
    short: "A bolder compounded hing for pickles, sambar and cooks who want a stronger note.",
    description: [
      "A compounded hing made for cooks who prefer a more pronounced aroma, or who use hing in pickles, sambar and rasam.",
      "Use a little less than your everyday hing and adjust to taste.",
    ],
    pack: ["tin", "brown", "powder", "#E2CC8E", ["Strong Aroma", "Hing"]],
    variants: variants("sah", [[50, "g", 169], [100, "g", 319]]),
    specs: { Form: "Compounded (powder)" },
    isNew: true,
    related: ["golden-compounded-hing", "rai-mustard-seeds"],
  }),
];

/* ── Spices & Masalas ────────────────────────────────────────────────── */
const ground = (slug: string, name: string, lines: [string, string], fill: string, short: string, desc: string, prices: [number, number, number], extra: Partial<Def> = {}) =>
  product({
    slug,
    name,
    category: "spices",
    sub: "ground",
    type: "ground-spice",
    tagline: extra.tagline ?? "An everyday essential",
    short,
    description: [desc],
    pack: ["pouch", "terracotta", "powder", fill, lines],
    variants: variants(slug, [[100, "g", prices[0]], [200, "g", prices[1]], [500, "g", prices[2]]]),
    specs: { Form: "Ground" },
    ...extra,
  });

const masala = (slug: string, name: string, lines: [string, string], fill: string, tone: PackTone, short: string, desc: string, prices: [number, number], extra: Partial<Def> = {}) =>
  product({
    slug,
    name,
    category: "spices",
    sub: "blended",
    type: "blended-masala",
    tagline: extra.tagline ?? "A blend built for one dish",
    short,
    description: [desc],
    pack: ["carton", tone, "powder", fill, lines],
    variants: variants(slug, [[50, "g", prices[0]], [100, "g", prices[1]]]),
    specs: { Form: "Blended" },
    ...extra,
  });

const spices: Product[] = [
  ground("haldi-powder", "Haldi Powder", ["Haldi", "Powder"], "#E3A81A", "Ground turmeric for colour and earthy warmth in everyday cooking.", "Turmeric gives dals and sabzis their familiar golden colour and a gentle earthy note. Add it early so it cooks through in the oil.", [59, 109, 249], { featured: true, tagline: "The colour of home cooking", related: ["red-chilli-powder", "coriander-powder"], fbt: ["red-chilli-powder", "coriander-powder"] }),
  ground("red-chilli-powder", "Red Chilli Powder", ["Red Chilli", "Powder"], "#B3261E", "Ground red chilli for heat and a deep red colour.", "Bloom it briefly in hot oil, or off the heat for colour without bitterness. Adjust to your preferred heat.", [69, 129, 289], { related: ["haldi-powder"], fbt: ["haldi-powder"] }),
  ground("coriander-powder", "Coriander Powder", ["Dhania", "Powder"], "#A88B4A", "Ground coriander seed: citrusy, mellow and the body of most curries.", "Coriander powder thickens and rounds out gravies. It pairs naturally with cumin and turmeric.", [55, 99, 229], { related: ["jeera-powder", "haldi-powder"], fbt: ["jeera-powder"] }),
  ground("jeera-powder", "Jeera Powder", ["Jeera", "Powder"], "#8A6A3A", "Ground cumin for raitas, chaats and curries.", "Dry-roast and grind cumin's nutty warmth, or use it straight for raita, buttermilk and chaat.", [79, 149, 339], { related: ["jeera-cumin-seeds", "coriander-powder"] }),
  ground("black-pepper-powder", "Black Pepper Powder", ["Black Pepper", "Powder"], "#3E342C", "Ground black pepper for sharp, lingering heat.", "Finish soups, eggs and stir-fries, or add depth to rasam and pepper chicken.", [119, 229, 529], { related: ["black-peppercorns"] }),
  masala("garam-masala", "Garam Masala", ["Garam", "Masala"], "#6B3E22", "brown", "A warm blend of whole spices to finish curries and dals.", "Add a pinch at the end of cooking to lift a curry with warmth and fragrance.", [79, 149], { featured: true, tagline: "The finishing touch", related: ["kitchen-king-masala", "green-cardamom"], fbt: ["essential-spice-box"] }),
  masala("kitchen-king-masala", "Kitchen King Masala", ["Kitchen King", "Masala"], "#8C4A23", "terracotta", "An all-purpose masala for sabzis, paneer and mixed vegetables.", "A versatile blend for everyday vegetable dishes and paneer gravies.", [79, 149]),
  masala("chole-masala", "Chole Masala", ["Chole", "Masala"], "#5A2E1A", "forest", "A deep, tangy blend made for Punjabi-style chole.", "Built for chickpeas: dark, tangy and robust. Simmer it into the gravy for a full flavour.", [75, 139], { related: ["rajma-masala", "garam-masala"], fbt: ["mustard-oil"] }),
  masala("rajma-masala", "Rajma Masala", ["Rajma", "Masala"], "#7A3B22", "brown", "A comforting blend for slow-cooked rajma.", "Designed for kidney beans in an onion-tomato gravy. Pair with steamed rice.", [75, 139], { related: ["chole-masala"] }),
  masala("pav-bhaji-masala", "Pav Bhaji Masala", ["Pav Bhaji", "Masala"], "#A0401F", "terracotta", "The Mumbai street-food blend for buttery bhaji.", "Mash vegetables with butter and this masala for a classic pav bhaji.", [75, 139], { isNew: true }),
  masala("biryani-masala", "Biryani Masala", ["Biryani", "Masala"], "#8B5A2B", "forest", "An aromatic blend for layered biryanis and pulaos.", "Use it in the marinade and the rice layers for an aromatic biryani.", [89, 169], { related: ["green-cardamom", "bay-leaves"], fbt: ["bay-leaves", "green-cardamom"] }),
  masala("chaat-masala", "Chaat Masala", ["Chaat", "Masala"], "#9A6B4A", "terracotta", "A tangy, savoury sprinkle for fruit, chaat and snacks.", "Sprinkle it over fruit, salads, chaats and fries for a tangy lift.", [59, 109]),
  masala("sabzi-masala", "Sabzi Masala", ["Sabzi", "Masala"], "#9E5A26", "brown", "A simple blend for everyday dry vegetables.", "Toss it into dry sabzis like aloo-gobi or bhindi towards the end of cooking.", [69, 129]),
];

/* ── Cooking oils ────────────────────────────────────────────────────── */
const oil = (slug: string, name: string, sub: string, lines: [string, string], fill: string, oilType: string, short: string, desc: string[], prices: [number, number, number], extra: Partial<Def> = {}) =>
  product({
    slug,
    name,
    category: "oils",
    sub,
    type: "oil",
    tagline: extra.tagline ?? "A traditional cooking oil",
    short,
    description: desc,
    pack: ["bottle", "amber", "liquid", fill, lines],
    variants: variants(slug, [[500, "ml", prices[0]], [1, "l", prices[1]], [5, "l", prices[2], 10]]),
    specs: { "Oil type": oilType },
    usage: extra.usage ?? ["Heat gently before adding whole spices for a tadka."],
    ...extra,
  });

const oils: Product[] = [
  oil("mustard-oil", "Mustard Oil", "mustard", ["Mustard", "Oil"], "#C99A1E", "Mustard oil", "Sarson oil with the pungent character of North and East Indian cooking.", [
    "Mustard oil is the backbone of Bengali, Bihari, Punjabi and Kashmiri kitchens, prized for its pungent, sharp character.",
    "Many cooks heat it until it just begins to smoke before adding spices, which mellows its sharpness.",
  ], [129, 239, 1099], { featured: true, tagline: "The soul of eastern and northern kitchens", related: ["rai-mustard-seeds", "kalonji"], fbt: ["kalonji", "haldi-powder"] }),
  oil("groundnut-oil", "Groundnut Oil", "groundnut", ["Groundnut", "Oil"], "#D9B35A", "Groundnut oil", "Peanut oil with a mild, nutty character for everyday cooking and frying.", [
    "Groundnut oil is a staple across Gujarat, Maharashtra and the South, valued for its mild, nutty flavour.",
    "Its gentle character suits everyday sabzis, dals and deep-frying alike.",
  ], [149, 279, 1299], { featured: true, related: ["rai-mustard-seeds"] }),
  oil("sesame-oil", "Sesame Oil", "sesame", ["Sesame", "Til Oil"], "#B8862B", "Sesame (til) oil", "Til oil with a nutty depth, central to South Indian cooking and pickles.", [
    "Gingelly or til oil is used across Tamil Nadu, Andhra Pradesh and Karnataka for tempering, pickles and podi.",
    "A spoonful over hot rice with podi is one of the simplest pleasures of a South Indian kitchen.",
  ], [179, 339, 1599], { related: ["sesame-seeds", "rai-mustard-seeds"] }),
  oil("coconut-oil", "Coconut Oil", "coconut", ["Coconut", "Oil"], "#EDE3C6", "Coconut oil", "Coconut oil for the cooking of Kerala and the coast.", [
    "Coconut oil gives Kerala and coastal cooking its distinctive aroma, from thorans to fish curries.",
    "It may solidify in cooler weather; warm the bottle gently to liquefy it.",
  ], [159, 299, 1399], { storage: [...OIL_STORAGE, "It may solidify below room temperature; this is normal."] }),
];

/* ── Whole spices ────────────────────────────────────────────────────── */
const whole = (slug: string, name: string, sub: string, lines: [string, string], content: PackContent, fill: string, short: string, desc: string, list: V[], extra: Partial<Def> = {}) =>
  product({
    slug,
    name,
    category: "whole-spices",
    sub,
    type: "whole-spice",
    tagline: extra.tagline ?? "Whole and aromatic",
    short,
    description: [desc],
    pack: ["jar", "forest", content, fill, lines],
    variants: variants(slug, list),
    specs: { Form: "Whole" },
    ...extra,
  });

const wholeSpices: Product[] = [
  whole("green-cardamom", "Green Cardamom", "pods", ["Green", "Cardamom"], "pods", "#7D8F4E", "Elaichi pods for chai, sweets and biryanis.", "Crush a pod or two into chai, kheer or a pot of biryani for a sweet, floral aroma.", [[25, "g", 149], [50, "g", 279], [100, "g", 539, 3]], { featured: true, tagline: "The queen of spices", related: ["cloves", "cinnamon-sticks"], fbt: ["cloves", "cinnamon-sticks"] }),
  whole("black-cardamom", "Black Cardamom", "pods", ["Black", "Cardamom"], "pods", "#4A3A2E", "Badi elaichi with a smoky depth for rich curries.", "A smoky, camphor-like pod that adds depth to rajma, chole and meat curries.", [[25, "g", 119], [50, "g", 219]]),
  whole("cloves", "Cloves", "pods", ["Whole", "Cloves"], "pods", "#4B2E1E", "Laung buds: warm, sweet and intensely aromatic.", "A few cloves in hot ghee perfume a pulao or biryani from the very first minute.", [[25, "g", 99], [50, "g", 179]], { related: ["green-cardamom", "bay-leaves"] }),
  whole("cinnamon-sticks", "Cinnamon Sticks", "bark-leaves", ["Cinnamon", "Sticks"], "sticks", "#8A4E2B", "Dalchini bark for pulaos, curries and chai.", "Break a stick into hot ghee for pulao, or simmer it into curries and masala chai.", [[50, "g", 99], [100, "g", 179]]),
  whole("bay-leaves", "Bay Leaves", "bark-leaves", ["Tej", "Patta"], "leaves", "#6E7F45", "Tej patta for pulaos, dals and biryanis.", "Drop one or two leaves into hot oil at the start of a pulao or dal.", [[25, "g", 59], [50, "g", 99]]),
  whole("star-anise", "Star Anise", "pods", ["Star", "Anise"], "pods", "#5C3A24", "Chakra phool with a sweet, liquorice-like aroma.", "One star is enough to perfume a whole pot of biryani or a slow-cooked curry.", [[25, "g", 89], [50, "g", 159]], { isNew: true }),
  whole("black-peppercorns", "Black Peppercorns", "chillies-pepper", ["Black", "Peppercorns"], "seeds", "#2E2621", "Kali mirch for grinding fresh or tempering whole.", "Crush fresh over food, or add whole to rasam, pulao and marinades.", [[50, "g", 129], [100, "g", 239]], { related: ["black-pepper-powder"] }),
  whole("dry-red-chillies", "Dry Red Chillies", "chillies-pepper", ["Dry Red", "Chillies"], "pods", "#A5281B", "Sookhi lal mirch for tadkas, chutneys and pickles.", "Break one into a hot tadka for dal, or grind into chutneys and masalas.", [[50, "g", 69], [100, "g", 129]]),
];

/* ── Kitchen essentials ──────────────────────────────────────────────── */
const seed = (slug: string, name: string, lines: [string, string], content: PackContent, fill: string, short: string, desc: string, prices: [number, number], extra: Partial<Def> = {}) =>
  product({
    slug,
    name,
    category: "kitchen-essentials",
    sub: extra.sub ?? "seeds",
    type: "seed",
    tagline: extra.tagline ?? "A tadka essential",
    short,
    description: [desc],
    pack: ["jar", "sage", content, fill, lines],
    variants: variants(slug, [[100, "g", prices[0]], [200, "g", prices[1]]]),
    specs: { Form: content === "leaves" ? "Dried leaves" : "Whole seeds" },
    ...extra,
  });

const essentials: Product[] = [
  seed("jeera-cumin-seeds", "Jeera (Cumin Seeds)", ["Jeera", "Cumin Seeds"], "seeds", "#8A6E46", "The seed that starts most North Indian tadkas.", "Let cumin seeds crackle in hot oil or ghee before adding hing, onions or dal.", [79, 149], { featured: true, related: ["jeera-powder", "golden-compounded-hing"], fbt: ["golden-compounded-hing"] }),
  seed("rai-mustard-seeds", "Rai (Mustard Seeds)", ["Rai", "Mustard Seeds"], "seeds", "#3B2A22", "Small black mustard seeds for South Indian tempering.", "Heat until they pop and splutter, the classic start to sambar, poha and chutneys.", [49, 89], { related: ["mustard-oil", "fine-hing-powder"], fbt: ["fine-hing-powder"] }),
  seed("saunf-fennel-seeds", "Saunf (Fennel Seeds)", ["Saunf", "Fennel Seeds"], "seeds", "#9AA05B", "Sweet, cooling fennel for cooking and after meals.", "Used in pickles, panch phoron and Kashmiri cooking, and enjoyed on its own after a meal.", [69, 129]),
  seed("ajwain", "Ajwain (Carom Seeds)", ["Ajwain", "Carom Seeds"], "seeds", "#A08A60", "Pungent, thyme-like seeds for parathas, pakoras and dals.", "A small pinch goes into paratha dough, pakora batter and tadka for dals.", [59, 109]),
  seed("methi-dana", "Methi Dana (Fenugreek Seeds)", ["Methi Dana", "Fenugreek"], "seeds", "#C9A04A", "Fenugreek seeds for kadhi, sambar and pickles.", "Fry briefly until they darken slightly. Too long and they turn bitter.", [49, 89]),
  seed("kalonji", "Kalonji (Nigella Seeds)", ["Kalonji", "Nigella Seeds"], "seeds", "#1E1A18", "Nigella seeds for naan, pickles and Bengali cooking.", "Scatter over naan, add to pickles, or use as part of panch phoron.", [69, 129], { related: ["mustard-oil"] }),
  seed("dhania-coriander-seeds", "Dhania (Coriander Seeds)", ["Dhania", "Coriander Seeds"], "seeds", "#B49862", "Whole coriander seeds to roast and grind fresh.", "Dry-roast and grind for the freshest coriander powder, or crush into pickles.", [49, 89], { related: ["coriander-powder"] }),
  seed("sesame-seeds", "Sesame Seeds", ["Til", "Sesame Seeds"], "seeds", "#EDE1C0", "White til for laddoos, chikkis and chutneys.", "Toast lightly for til laddoos, chikkis, chutneys and garnishing.", [69, 129], { related: ["sesame-oil"] }),
  seed("kasuri-methi", "Kasuri Methi", ["Kasuri", "Methi"], "leaves", "#7D8A4A", "Dried fenugreek leaves to finish gravies.", "Crush between your palms and stir into butter chicken, paneer and dal makhani at the end.", [49, 89], { sub: "dried-herbs" }),
];

/* ── Combos & gift boxes ─────────────────────────────────────────────── */
const combo = (slug: string, name: string, sub: string, lines: [string, string], tone: PackTone, short: string, desc: string[], price: number, bundle: BundleItem[], extra: Partial<Def> = {}) =>
  product({
    slug,
    name,
    category: "combos",
    sub,
    type: "combo",
    tagline: extra.tagline ?? "Curated together",
    short,
    description: desc,
    pack: ["giftbox", tone, "none", "#C9A24A", lines],
    variants: [
      {
        id: `${slug}-box`,
        sku: `TGA-${slug.toUpperCase()}`,
        label: "1 box",
        measurementValue: 1,
        unit: "pack",
        price,
        compareAtPrice: null,
        mrp: null,
        stockQuantity: 15,
        trackInventory: true,
        image: null,
        active: true,
      },
    ],
    bundle,
    storage: DRY_STORAGE,
    ...extra,
  });

const combos: Product[] = [
  combo("essential-spice-box", "Essential Indian Spice Box", "combos", ["Essential", "Spice Box"], "forest", "Five everyday spices and our compounded hing, the foundation of an Indian kitchen.", [
    "Everything a new kitchen needs to start cooking Indian food: our compounded hing with haldi, red chilli, coriander and jeera powders, and garam masala to finish.",
  ], 549, [
    { productSlug: "golden-compounded-hing", variantId: "gch-50g", quantity: 1 },
    { productSlug: "haldi-powder", variantId: "haldi-powder-100g", quantity: 1 },
    { productSlug: "red-chilli-powder", variantId: "red-chilli-powder-100g", quantity: 1 },
    { productSlug: "coriander-powder", variantId: "coriander-powder-100g", quantity: 1 },
    { productSlug: "jeera-powder", variantId: "jeera-powder-100g", quantity: 1 },
    { productSlug: "garam-masala", variantId: "garam-masala-50g", quantity: 1 },
  ], { featured: true, tagline: "Start your kitchen here" }),
  combo("hing-masala-combo", "Hing & Masala Combo", "combos", ["Hing &", "Masala Combo"], "brown", "Our compounded hing with garam masala and kitchen king, for everyday curries.", [
    "The flagship pinch with two of our most versatile blends, a natural trio for dals, sabzis and paneer.",
  ], 349, [
    { productSlug: "golden-compounded-hing", variantId: "gch-50g", quantity: 1 },
    { productSlug: "garam-masala", variantId: "garam-masala-50g", quantity: 1 },
    { productSlug: "kitchen-king-masala", variantId: "kitchen-king-masala-50g", quantity: 1 },
  ]),
  combo("mustard-oil-spice-combo", "Mustard Oil & Spice Combo", "combos", ["Mustard Oil", "& Spices"], "forest", "Mustard oil with kalonji, rai and haldi, an eastern kitchen in a box.", [
    "Mustard oil paired with the seeds and spice it meets most often in Bengali and Bihari cooking.",
  ], 399, [
    { productSlug: "mustard-oil", variantId: "mustard-oil-500ml", quantity: 1 },
    { productSlug: "kalonji", variantId: "kalonji-100g", quantity: 1 },
    { productSlug: "rai-mustard-seeds", variantId: "rai-mustard-seeds-100g", quantity: 1 },
    { productSlug: "haldi-powder", variantId: "haldi-powder-100g", quantity: 1 },
  ]),
  combo("festive-spice-gift-box", "Festive Spice Gift Box", "gift-boxes", ["Festive", "Gift Box"], "brown", "Whole spices and hing in a keepsake box, made for gifting.", [
    "A gift box of whole aromatics (green cardamom, cloves, cinnamon and star anise) alongside our raw hing.",
    "Made for festivals, housewarmings and the friend who loves to cook.",
  ], 899, [
    { productSlug: "raw-hing-resin", variantId: "rhr-10g", quantity: 1 },
    { productSlug: "green-cardamom", variantId: "green-cardamom-25g", quantity: 1 },
    { productSlug: "cloves", variantId: "cloves-25g", quantity: 1 },
    { productSlug: "cinnamon-sticks", variantId: "cinnamon-sticks-50g", quantity: 1 },
    { productSlug: "star-anise", variantId: "star-anise-25g", quantity: 1 },
  ], { featured: true, tagline: "Made for giving", isNew: true }),
];

export const seedProducts: Product[] = [...hing, ...spices, ...oils, ...wholeSpices, ...essentials, ...combos];

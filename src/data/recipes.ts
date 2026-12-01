/**
 * Recipe content. Times are approximate home-cooking estimates (marked "approx." in the UI).
 * Edit freely; add `image` paths under /public/images/recipes/ when real photography exists.
 */

export interface Recipe {
  slug: string;
  title: string;
  description: string;
  /** Approximate total time in minutes. */
  approxMinutes: number;
  serves: string;
  /** Colours for the generated illustration until a photo is supplied. */
  art: { food: string; foodDeep: string; garnish: "coriander" | "curry-leaf" | "chilli" | "cumin" };
  image?: { src: string; alt: string };
  /** Product slugs used in this recipe — shown as "Cook it with" links */
  products: string[];
  hingTip: string;
  ingredients: string[];
  steps: string[];
  /** Hidden from the storefront when false (admin-managed recipes). Defaults to true. */
  active?: boolean;
  /** Lower numbers appear first. Defaults to the order in this file. */
  sortOrder?: number;
}

/** Starter recipes: shown when no database is configured, and imported by `npm run db:seed`. */
export const seedRecipes: Recipe[] = [
  {
    slug: "dal-tadka",
    title: "Dal Tadka",
    description: "Comforting yellow dal finished with a sizzling ghee tadka of cumin, garlic and hing.",
    approxMinutes: 40,
    serves: "3–4",
    art: { food: "#E2A93B", foodDeep: "#B9781F", garnish: "coriander" },
    products: ["golden-compounded-hing", "jeera-cumin-seeds", "haldi-powder", "dry-red-chillies"],
    hingTip: "Add hing to the ghee right after the cumin crackles, then pour the tadka over the dal immediately.",
    ingredients: [
      "1 cup toor dal (or a mix of toor and moong), rinsed",
      "3 cups water",
      "½ tsp turmeric",
      "Salt to taste",
      "2 tbsp ghee",
      "1 tsp cumin seeds",
      "A small pinch of hing",
      "3 cloves garlic, sliced",
      "1 dried red chilli",
      "1 small onion and 1 tomato, finely chopped",
      "½ tsp Kashmiri chilli powder",
      "Fresh coriander to finish",
    ],
    steps: [
      "Pressure-cook the dal with water, turmeric and salt until completely soft (about 3–4 whistles). Whisk until smooth.",
      "In a pan, cook the onion and tomato in a little ghee until soft and jammy. Stir into the dal and simmer for 5 minutes.",
      "For the tadka, heat the ghee until hot. Add cumin seeds; when they crackle, add the hing, garlic and red chilli.",
      "Once the garlic turns golden, take the pan off the heat, add the chilli powder and pour the tadka straight over the dal.",
      "Finish with coriander and serve with rice or roti.",
    ],
  },
  {
    slug: "hing-jeera-aloo",
    title: "Hing Jeera Aloo",
    description: "Golden potatoes tossed with cumin, hing and green chilli — simple, fragrant and quick.",
    approxMinutes: 25,
    serves: "2–3",
    art: { food: "#D9A441", foodDeep: "#9C6A1E", garnish: "cumin" },
    products: ["golden-compounded-hing", "jeera-cumin-seeds", "coriander-powder", "haldi-powder"],
    hingTip: "Hing and cumin go in together once the oil is hot; let them sizzle for just a few seconds before the potatoes.",
    ingredients: [
      "4 medium potatoes, boiled, peeled and cubed",
      "2 tbsp oil or ghee",
      "1½ tsp cumin seeds",
      "A pinch of hing",
      "1–2 green chillies, slit",
      "½ tsp turmeric",
      "1 tsp coriander powder",
      "Salt and amchur to taste",
      "Fresh coriander",
    ],
    steps: [
      "Heat the oil in a wide pan. Add the cumin seeds and let them crackle.",
      "Add the hing and green chillies and stir for a few seconds.",
      "Add the potatoes, turmeric, coriander powder and salt. Toss gently.",
      "Cook on medium heat for 6–8 minutes, letting the edges turn golden.",
      "Finish with amchur and coriander.",
    ],
  },
  {
    slug: "kadhi",
    title: "Kadhi",
    description: "Silky yoghurt and gram-flour curry, gently simmered and tempered with hing and curry leaves.",
    approxMinutes: 35,
    serves: "3–4",
    art: { food: "#EED27A", foodDeep: "#C9A24A", garnish: "curry-leaf" },
    products: ["fine-hing-powder", "rai-mustard-seeds", "methi-dana", "dry-red-chillies"],
    hingTip: "The tadka — ghee, mustard, fenugreek, hing and curry leaves — is what gives kadhi its unmistakable aroma.",
    ingredients: [
      "1 cup yoghurt",
      "3 tbsp besan (gram flour)",
      "3 cups water",
      "½ tsp turmeric",
      "Salt to taste",
      "1 tbsp ghee",
      "½ tsp mustard seeds",
      "¼ tsp fenugreek seeds",
      "A pinch of hing",
      "1 sprig curry leaves",
      "2 dried red chillies",
      "1 tsp grated ginger",
    ],
    steps: [
      "Whisk the yoghurt, besan, turmeric, salt and water until completely smooth.",
      "Bring to a boil while stirring constantly, then simmer on low for 15–20 minutes until it thickens slightly.",
      "Heat the ghee. Add mustard and fenugreek seeds; once they splutter, add the hing, curry leaves, red chillies and ginger.",
      "Pour the tadka over the kadhi and simmer for 2 more minutes.",
      "Serve hot with steamed rice.",
    ],
  },
  {
    slug: "aloo-sabzi",
    title: "Aloo Sabzi",
    description: "A homestyle potato curry in a light tomato gravy — the classic partner to hot puris.",
    approxMinutes: 30,
    serves: "3–4",
    art: { food: "#C9762E", foodDeep: "#8B4A1C", garnish: "chilli" },
    products: ["golden-compounded-hing", "jeera-cumin-seeds", "red-chilli-powder", "garam-masala"],
    hingTip: "Many homestyle versions skip onion and garlic entirely — hing brings the savoury depth instead.",
    ingredients: [
      "4 potatoes, boiled and roughly broken",
      "2 tomatoes, puréed",
      "2 tbsp oil",
      "1 tsp cumin seeds",
      "A pinch of hing",
      "1 tsp grated ginger",
      "½ tsp turmeric",
      "1 tsp Kashmiri chilli powder",
      "1 tsp coriander powder",
      "2 cups hot water",
      "Salt and garam masala to taste",
    ],
    steps: [
      "Heat the oil, add cumin seeds, then the hing and ginger.",
      "Add the tomato purée and spice powders; cook until the oil separates.",
      "Add the potatoes, salt and hot water. Mash a few pieces to thicken the gravy.",
      "Simmer for 8–10 minutes. Finish with garam masala and coriander.",
    ],
  },
  {
    slug: "chole",
    title: "Chole",
    description: "Punjabi-style chickpeas simmered in a dark, tangy onion-tomato gravy.",
    approxMinutes: 60,
    serves: "4",
    art: { food: "#9A4A22", foodDeep: "#5A2A14", garnish: "coriander" },
    products: ["chole-masala", "golden-compounded-hing", "bay-leaves", "mustard-oil"],
    hingTip: "A pinch of hing with the cumin and bay leaf at the start keeps the chickpeas savoury and easy on the stomach.",
    ingredients: [
      "2 cups chickpeas, soaked overnight and pressure-cooked until soft",
      "3 tbsp oil",
      "1 tsp cumin seeds",
      "1 bay leaf",
      "A pinch of hing",
      "2 onions, finely chopped",
      "1 tbsp ginger-garlic paste",
      "3 tomatoes, puréed",
      "2–3 tsp chole masala",
      "Salt to taste",
      "Fresh coriander and sliced onion to serve",
    ],
    steps: [
      "Heat the oil and add the cumin seeds, bay leaf and hing.",
      "Add the onions and cook until deep golden, then the ginger-garlic paste.",
      "Add the tomato purée and chole masala; cook until the oil separates.",
      "Add the chickpeas with some of their cooking water and salt. Mash a few chickpeas to thicken.",
      "Simmer for 15–20 minutes. Finish with coriander and serve with bhature, puri or rice.",
    ],
  },
  {
    slug: "rajma",
    title: "Rajma",
    description: "Kidney beans slow-cooked in a comforting onion-tomato gravy. Sunday lunch with rice.",
    approxMinutes: 70,
    serves: "4",
    art: { food: "#8E3B22", foodDeep: "#4E1E12", garnish: "coriander" },
    products: ["rajma-masala", "golden-compounded-hing", "jeera-cumin-seeds", "kasuri-methi"],
    hingTip: "Add hing with the cumin. It is a traditional companion to beans and lentils in North Indian cooking.",
    ingredients: [
      "1½ cups rajma, soaked overnight and pressure-cooked until very soft",
      "3 tbsp ghee or oil",
      "1 tsp cumin seeds",
      "A pinch of hing",
      "2 onions, finely chopped",
      "1 tbsp ginger-garlic paste",
      "3 tomatoes, puréed",
      "2 tsp rajma masala",
      "1 tsp kasuri methi",
      "Salt to taste",
    ],
    steps: [
      "Heat the ghee, add cumin seeds and, once they crackle, the hing.",
      "Cook the onions until golden, then add ginger-garlic paste and the tomato purée.",
      "Stir in rajma masala and cook until the masala darkens and the oil separates.",
      "Add the beans with their cooking liquid and salt; simmer for 20–25 minutes until creamy.",
      "Finish with crushed kasuri methi. Serve with steamed rice.",
    ],
  },
  {
    slug: "jeera-rice",
    title: "Jeera Rice",
    description: "Fragrant basmati tempered with cumin and whole spices in ghee. Simple and elegant.",
    approxMinutes: 30,
    serves: "3–4",
    art: { food: "#F3E7C4", foodDeep: "#D8C08A", garnish: "cumin" },
    products: ["jeera-cumin-seeds", "bay-leaves", "green-cardamom", "cloves"],
    hingTip: "Jeera rice is usually made without hing, but a tiny pinch in the ghee is a welcome variation when you serve it with dal.",
    ingredients: [
      "1½ cups basmati rice, rinsed and soaked for 20 minutes",
      "2 tbsp ghee",
      "1½ tsp cumin seeds",
      "1 bay leaf",
      "2 green cardamom pods",
      "3 cloves",
      "3 cups hot water",
      "Salt to taste",
    ],
    steps: [
      "Heat the ghee and add the cumin seeds, bay leaf, cardamom and cloves.",
      "When the cumin turns fragrant, add the drained rice and stir gently for a minute.",
      "Add hot water and salt; bring to a boil, then cover and cook on low for 12–15 minutes.",
      "Rest covered for 5 minutes, then fluff with a fork.",
    ],
  },
];


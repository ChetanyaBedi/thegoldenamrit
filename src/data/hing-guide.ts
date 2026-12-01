/**
 * Educational content about hing. Kept general and factual — no health claims.
 */

export interface GuideTopic {
  id: string;
  title: string;
  body: string[];
}

export const hingGuide: GuideTopic[] = [
  {
    id: "what",
    title: "What is hing?",
    body: [
      "Hing, or asafoetida, is the dried resin of Ferula plants — tall, fennel-like perennials whose roots exude a milky sap when cut. Left to dry, the sap hardens into the pungent resin that has flavoured Indian kitchens for centuries.",
      "Most of the hing used in India has traditionally been imported from Central and West Asia, then processed and blended here.",
    ],
  },
  {
    id: "use",
    title: "How it is used",
    body: [
      "Hing is almost always bloomed in hot oil or ghee as part of the tadka (tempering), usually just after whole seeds like cumin or mustard crackle.",
      "It appears across dals, kadhi, sambar, rasam, sabzis, pickles and chaas, and is especially valued in kitchens that cook without onion and garlic.",
    ],
  },
  {
    id: "pinch",
    title: "Why only a pinch?",
    body: [
      "Raw hing has a strong, sulphurous smell. Heat transforms it into a mellow, savoury, onion-and-garlic-like depth — but its intensity means a little goes a long way.",
      "A small pinch of compounded hing is typically enough for a family pot of dal. Raw resin is stronger still, so start with a piece no bigger than a grain of rice.",
    ],
  },
  {
    id: "forms",
    title: "Different forms",
    body: [
      "Compounded hing blends resin with an edible base such as flour and gum so it measures easily — it is the most common form in Indian homes. Because bases vary (some contain wheat), always check the label if you avoid gluten.",
      "Powder and granules are ready-to-use variations; raw hing is the unblended resin, the most concentrated of all.",
    ],
  },
  {
    id: "store",
    title: "How to store it",
    body: [
      "Keep hing in a tightly closed, airtight container — its aroma easily travels into neighbouring spices.",
      "Store it somewhere cool and dry, away from the steam of the stove, and always use a dry spoon.",
    ],
  },
];

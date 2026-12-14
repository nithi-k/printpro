// Merch Partner page content (B2B). Edit text here.
export const CONTACT = {
  email: "printpro@chaiyaboon.com",
  line: "https://lin.ee/JXKVmm4",
};

/**
 * Print techniques. To add a photo: put it in public/images/techniques/ and set `image`,
 * e.g. image: "/images/techniques/dtg.jpg" (4:5, at least 800×1000). Empty = gray placeholder.
 */
export const techniques: { t: string; d: string; best: string; image?: string }[] = [
  { t: "SILK SCREEN", d: "Perfect for mass production. Bold, solid colours that last, at the lowest cost per piece on large runs.", best: "Mass production" },
  { t: "DTG", d: "Prints straight onto the garment. Great for on-demand orders and detailed, photo-realistic artwork with unlimited colours.", best: "On-demand · Photo-realistic detail", image: "/images/techniques/dtg.jpg" },
  { t: "DTF", d: "The design is printed on film, then heat-pressed onto the garment. Ideal for synthetic fabrics.", best: "Synthetic fabrics" },
  { t: "SUBLIMATION", d: "Fabric is printed by the roll, then cut and sewn. Best for sportswear and all-over patterns.", best: "Sportswear · All-over patterns", image: "/images/techniques/sublimation.jpg" },
  { t: "HEAT TRANSFER — WATER-BASED", d: "Thin, soft transfers for neck labels, care labels and tags.", best: "Neck labels · Labels · Tags" },
  { t: "HEAT TRANSFER — SILICONE 3D", d: "Raised silicone transfers for logos with a 3D, embossed look.", best: "Raised logos" },
  { t: "EMBROIDERY", d: "Stitched logos and designs for a premium, textured finish.", best: "Embroidered logos" },
];

/** What we make. Photos: public/images/merch/<slug>.jpg (900×900, light studio background). */
const m = (name: string, slug: string) => ({ name, image: `/images/merch/${slug}.jpg` });
export const catalogue: { t: string; d: string; items: { name: string; image: string }[] }[] = [
  {
    t: "APPAREL", d: "Tees, cuts, layers and outerwear.",
    items: [
      m("Regular T-Shirt", "regular-tee"), m("Crop T-Shirt", "crop-tee"), m("Oversized T-Shirt", "oversized-tee"), m("Washed T-Shirt", "washed-tee"),
      m("Baby Tee", "baby-tee"), m("Tank Top", "tank-top"), m("Hoodie", "hoodie"), m("Sweatpants", "sweatpants"),
      m("Baseball Jersey", "baseball-jersey"), m("Basketball Jersey", "basketball-jersey"), m("Jacket", "jacket"),
      m("Basketball Shorts", "basketball-shorts"), m("Boxer Shorts", "boxer-shorts"),
    ],
  },
  {
    t: "HEADWEAR", d: "Sun-blocking, crowd-ready — for every festival moment.",
    items: [
      m("Baseball Cap", "baseball-cap"), m("Trucker Hat", "trucker-hat"), m("Bucket Hat", "bucket-hat"), m("Lifeguard Hat", "lifeguard-hat"),
      m("Dad Hat", "dad-hat"), m("Snapback", "snapback"), m("Outdoor Bucket Hat", "outdoor-bucket-hat"), m("Beanie", "beanie"), m("Headband", "headband"),
    ],
  },
  {
    t: "ACCESSORIES", d: "Carry-ons, collectibles and keepsakes.",
    items: [
      m("Blanket", "blanket"), m("Towel", "towel"), m("Bandana", "bandana"), m("Keychain", "keychain"), m("Sticker Pack", "sticker-pack"),
      m("Wristband", "wristband"), m("Waterproof Phone Pouch", "phone-pouch"), m("Magnet", "magnet"), m("Hand Fan", "hand-fan"),
      m("Inhalant", "inhalant"), m("Tote Bag", "tote-bag"), m("Tissue Box", "tissue-box"), m("Pillow", "pillow"),
      m("Mini Backpack", "mini-backpack"), m("Pashmina", "pashmina"),
    ],
  },
];
export const alsoMake = ["Logo umbrellas", "Woven lanyards", "Water bottles", "Tumblers", "Slides", "Packaging"];

export const sustainability = [
  { t: "Certified ink manufacturing", d: "CBG's ink factory meets REACH, RoHS and EN71, covering EU safety and chemical requirements for ink formulations." },
  { t: "Low-VOC ink formulas", d: "Our screen-printing inks are formulated for low VOC, reducing the impact on printers, wearers and the environment during curing." },
  { t: "OEKO-TEX certified DTG inks", d: "DTG on Kornit uses only OEKO-TEX certified, water-based inks that are skin-safe and approved for apparel." },
  { t: "Recycled and organic fabrics", d: "Recycled polyester (rPET) and organic cotton options, sourced through ArriveGuide and our mill network in Southeast Asia." },
];

/**
 * Standards shown under Sustainability (plain badges, not the official marks — see note in README).
 * To use an official logo, you need the file and permission from the certificate holder.
 */
export const certs = [
  { name: "REACH", scope: "EU chemical safety (inks)" },
  { name: "RoHS", scope: "Restricted substances (inks)" },
  { name: "EN 71", scope: "Toy safety, EN 71-3 (inks)" },
  { name: "ZDHC", scope: "Chemical management (inks)" },
  { name: "OEKO-TEX", scope: "Certified inks on Kornit DTG" },
  { name: "GRS · rPET", scope: "Recycled fabrics via ArriveGuide" },
];

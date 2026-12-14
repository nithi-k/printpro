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
  { t: "SILK SCREEN", d: "Classic screen printing with inks made in-house by CBG. Vivid, opaque and wash-fast, with the lowest cost per piece on larger runs.", best: "Large runs · Special colours" },
  { t: "DTG", d: "Direct-to-garment printing on Kornit and Brother GTX machines. Photo-quality detail, unlimited colours, no screens needed.", best: "Fine detail · Small runs · Live printing" },
  { t: "DTF", d: "Printed on film, then heat-pressed onto the product. Works on many fabrics and materials DTG can't print on, with vivid colour and fine detail.", best: "Mixed fabrics · Caps · Bags" },
  { t: "SUBLIMATION", d: "Dye sublimates into polyester fibres for full-coverage prints that never crack or peel and stay soft to wear.", best: "Sportswear · All-over print" },
  { t: "HEAT TRANSFER — WATER-BASED", d: "Water-based ink transfers, heat-pressed onto garments. Thin, soft and breathable, with a hand-feel close to screen printing.", best: "Logos · Neck labels · Repeat runs" },
  { t: "HEAT TRANSFER — SILICONE 3D", d: "Raised 3D silicone transfers. Flexible, durable and premium-looking for logos.", best: "Raised logos · Sportswear · Jackets" },
  { t: "EMBROIDERY", d: "Stitched designs — the most premium and durable finish for logos and brand pieces.", best: "Caps · Polos · Jackets · Hoodies" },
];

export const catalogue = [
  { t: "APPAREL", items: ["Regular tees", "Oversized tees", "Washed tees", "Custom football jerseys", "Basketball jerseys", "Basketball shorts", "Crop tops", "Baby tees", "Tank tops", "Hoodies", "Sweatpants", "Baseball jerseys", "Jackets", "Boxer shorts"] },
  { t: "HEADWEAR", items: ["Caps", "Trucker hats", "Bucket hats", "Lifeguard hats", "Snapbacks", "Outdoor bucket hats", "Beanies", "Headbands"] },
  { t: "OTHERS", items: ["Logo umbrellas", "Woven lanyards", "Water bottles", "Tumblers", "Slides", "Packaging", "Blankets", "Towels", "Bandanas", "Keychains", "Stickers", "Waterproof phone pouches", "Magnets", "Hand fans", "Tote bags", "Pillows", "Mini backpacks", "Scarves", "Wristbands"] },
];

export const sustainability = [
  { t: "Certified ink manufacturing", d: "CBG's ink factory meets REACH, RoHS and EN71, covering EU safety and chemical requirements for ink formulations." },
  { t: "Low-VOC ink formulas", d: "Our screen-printing inks are formulated for low VOC, reducing the impact on printers, wearers and the environment during curing." },
  { t: "ECO TEX-certified DTG inks", d: "DTG on Kornit uses only ECO TEX-certified, water-based inks that are skin-safe and approved for apparel." },
  { t: "Recycled and organic fabrics", d: "Recycled polyester (rPET) and organic cotton options, sourced through ArriveGuide and our mill network in Southeast Asia." },
];

export const reasons = [
  { t: "70+ years of manufacturing", d: "We don't just print — we make the inks we print with. Decades of know-how go into every step of production." },
  { t: "End to end, under one roof", d: "Ink formulation, sourcing, printing, quality control and delivery are connected, so fewer hand-offs and fewer mistakes." },
  { t: "A full range for events and brands", d: "Apparel, headwear and accessories — from basic tees to souvenirs printed live at your event." },
  { t: "Sustainable materials, certified inks", d: "REACH, RoHS, EN71, ZDHC and ECO TEX compliant, with rPET and organic cotton options." },
  { t: "From small runs to big ones", d: "Brother GTX for live printing at events; Kornit DTG and screen printing for volume — 50 to 50,000 pieces with one partner." },
];

export const certs = ["REACH", "RoHS", "EN71", "ZDHC", "ECO TEX"];

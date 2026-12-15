// Merch Partner page content (B2B). Edit text here — { th, en } = Thai and English.
import type { L, Text } from "./i18n";

export const CONTACT = {
  email: "support@printpromerch.com",
  line: "https://lin.ee/JXKVmm4",
};

/**
 * Print techniques. To add a photo: put it in public/images/techniques/ and set `image`,
 * e.g. image: "/images/techniques/dtg.jpg" (4:5, at least 800×1000). Empty = gray placeholder.
 */
export const techniques: { t: Text; d: L; best: L; image?: string }[] = [
  { t: "SILK SCREEN",
    d: { en: "Perfect for mass production. Bold, solid colours that last, at the lowest cost per piece on large runs.", th: "เหมาะกับงานผลิตจำนวนมาก สีสดทึบ ทนทาน และต้นทุนต่อชิ้นต่ำที่สุดเมื่อผลิตล็อตใหญ่" },
    best: { en: "Mass production", th: "งานผลิตจำนวนมาก" } },
  { t: "DTG",
    d: { en: "Prints straight onto the garment. Great for on-demand orders and detailed, photo-realistic artwork with unlimited colours.", th: "พิมพ์ลงบนเสื้อโดยตรง เหมาะกับงานสั่งผลิตตามจำนวนจริงและลายละเอียดสมจริงเหมือนภาพถ่าย ไม่จำกัดจำนวนสี" },
    best: { en: "On-demand · Photo-realistic detail", th: "ผลิตตามออเดอร์ · ลายละเอียดสมจริง" }, image: "/images/techniques/dtg.jpg" },
  { t: "DTF",
    d: { en: "The design is printed on film, then heat-pressed onto the garment. Ideal for synthetic fabrics.", th: "พิมพ์ลายลงฟิล์มแล้วรีดร้อนลงบนเสื้อ เหมาะกับผ้าใยสังเคราะห์" },
    best: { en: "Synthetic fabrics", th: "ผ้าใยสังเคราะห์" } },
  { t: { en: "SUBLIMATION", th: "ซับลิเมชัน (SUBLIMATION)" },
    d: { en: "Fabric is printed by the roll, then cut and sewn. Best for sportswear and all-over patterns.", th: "พิมพ์ผ้าเป็นม้วนแล้วนำไปตัดเย็บ เหมาะกับเสื้อกีฬาและลายเต็มตัว" },
    best: { en: "Sportswear · All-over patterns", th: "เสื้อกีฬา · ลายเต็มตัว" }, image: "/images/techniques/sublimation.jpg" },
  { t: { en: "HEAT TRANSFER — WATER-BASED", th: "ฮีททรานสเฟอร์ — สูตรน้ำ" },
    d: { en: "Thin, soft transfers for neck labels, care labels and tags.", th: "แผ่นรีดบางและนุ่ม สำหรับป้ายคอเสื้อ ป้ายวิธีดูแล และแท็ก" },
    best: { en: "Neck labels · Labels · Tags", th: "ป้ายคอเสื้อ · ลาเบล · แท็ก" } },
  { t: { en: "HEAT TRANSFER — SILICONE 3D", th: "ฮีททรานสเฟอร์ — ซิลิโคน 3D" },
    d: { en: "Raised silicone transfers for logos with a 3D, embossed look.", th: "แผ่นรีดซิลิโคนนูน สำหรับโลโก้ที่ต้องการลุคนูนแบบสามมิติ" },
    best: { en: "Raised logos", th: "โลโก้นูน" } },
  { t: { en: "EMBROIDERY", th: "งานปัก (EMBROIDERY)" },
    d: { en: "Stitched logos and designs for a premium, textured finish.", th: "ปักโลโก้และลวดลาย ให้งานดูพรีเมียมมีมิติ" },
    best: { en: "Embroidered logos", th: "โลโก้งานปัก" } },
];

/** What we make. Photos: public/images/merch/<slug>.jpg (900×900, light studio background). */
const m = (en: string, th: string, slug: string) => ({ name: { en, th }, image: `/images/merch/${slug}.jpg` });
export const catalogue: { t: L; d: L; items: { name: L; image: string }[] }[] = [
  {
    t: { en: "APPAREL", th: "เสื้อผ้า" }, d: { en: "Tees, cuts, layers and outerwear.", th: "เสื้อยืด ทรงต่าง ๆ เสื้อเลเยอร์ และเสื้อคลุม" },
    items: [
      m("Regular T-Shirt", "เสื้อยืดทรงปกติ", "regular-tee"), m("Crop T-Shirt", "เสื้อครอป", "crop-tee"), m("Oversized T-Shirt", "เสื้อยืดโอเวอร์ไซส์", "oversized-tee"),
      m("Washed T-Shirt", "เสื้อยืดฟอกสี", "washed-tee"), m("Baby Tee", "เสื้อเบบี้ที", "baby-tee"), m("Tank Top", "เสื้อกล้าม", "tank-top"),
      m("Hoodie", "ฮู้ดดี้", "hoodie"), m("Sweatpants", "กางเกงวอร์ม", "sweatpants"), m("Baseball Jersey", "เสื้อเบสบอล", "baseball-jersey"),
      m("Basketball Jersey", "เสื้อบาสเกตบอล", "basketball-jersey"), m("Jacket", "แจ็กเก็ต", "jacket"),
      m("Basketball Shorts", "กางเกงบาสเกตบอล", "basketball-shorts"), m("Boxer Shorts", "กางเกงบ็อกเซอร์", "boxer-shorts"),
    ],
  },
  {
    t: { en: "HEADWEAR", th: "หมวก" }, d: { en: "Sun-blocking, crowd-ready — for every festival moment.", th: "กันแดด พร้อมลุยทุกโมเมนต์ในเทศกาล" },
    items: [
      m("Baseball Cap", "หมวกแก๊ป", "baseball-cap"), m("Trucker Hat", "หมวกตาข่าย", "trucker-hat"), m("Bucket Hat", "หมวกบักเก็ต", "bucket-hat"),
      m("Lifeguard Hat", "หมวกไลฟ์การ์ด", "lifeguard-hat"), m("Dad Hat", "หมวกแด๊ด", "dad-hat"), m("Snapback", "หมวกสแนปแบ็ก", "snapback"),
      m("Outdoor Bucket Hat", "หมวกบักเก็ตเอาต์ดอร์", "outdoor-bucket-hat"), m("Beanie", "หมวกไหมพรม", "beanie"), m("Headband", "ผ้าคาดผม", "headband"),
    ],
  },
  {
    t: { en: "ACCESSORIES", th: "ของที่ระลึก" }, d: { en: "Carry-ons, collectibles and keepsakes.", th: "ของพกพา ของสะสม และของที่ระลึก" },
    items: [
      m("Blanket", "ผ้าห่ม", "blanket"), m("Towel", "ผ้าขนหนู", "towel"), m("Bandana", "ผ้าบันดานา", "bandana"), m("Keychain", "พวงกุญแจ", "keychain"),
      m("Sticker Pack", "ชุดสติกเกอร์", "sticker-pack"), m("Wristband", "ริสต์แบนด์", "wristband"), m("Waterproof Phone Pouch", "ซองกันน้ำใส่โทรศัพท์", "phone-pouch"),
      m("Magnet", "แม่เหล็กติดตู้เย็น", "magnet"), m("Hand Fan", "พัด", "hand-fan"), m("Inhalant", "ยาดม", "inhalant"), m("Tote Bag", "กระเป๋าผ้า", "tote-bag"),
      m("Tissue Box", "กล่องทิชชู", "tissue-box"), m("Pillow", "หมอน", "pillow"), m("Mini Backpack", "เป้ใบเล็ก", "mini-backpack"), m("Pashmina", "ผ้าพันคอพาชมีนา", "pashmina"),
    ],
  },
];
export const alsoMake: L<string[]> = {
  en: ["Logo umbrellas", "Woven lanyards", "Water bottles", "Tumblers", "Slides", "Packaging"],
  th: ["ร่มพิมพ์โลโก้", "สายคล้องคอแบบทอ", "ขวดน้ำ", "แก้วเก็บความเย็น", "รองเท้าแตะ", "บรรจุภัณฑ์"],
};

export const sustainability: { t: L; d: L }[] = [
  { t: { en: "Certified ink manufacturing", th: "โรงงานผลิตหมึกที่ได้มาตรฐาน" },
    d: { en: "CBG's ink factory meets REACH, RoHS and EN71, covering EU safety and chemical requirements for ink formulations.", th: "โรงงานหมึกของ CBG ผ่านมาตรฐาน REACH, RoHS และ EN71 ครอบคลุมข้อกำหนดด้านความปลอดภัยและสารเคมีของสหภาพยุโรปสำหรับสูตรหมึก" } },
  { t: { en: "Low-VOC ink formulas", th: "สูตรหมึก VOC ต่ำ" },
    d: { en: "Our screen-printing inks are formulated for low VOC, reducing the impact on printers, wearers and the environment during curing.", th: "หมึกพิมพ์สกรีนของเราพัฒนาสูตรให้มี VOC ต่ำ ลดผลกระทบต่อช่างพิมพ์ ผู้สวมใส่ และสิ่งแวดล้อมระหว่างการอบหมึก" } },
  { t: { en: "OEKO-TEX certified DTG inks", th: "หมึก DTG ผ่านมาตรฐาน OEKO-TEX" },
    d: { en: "DTG on Kornit uses only OEKO-TEX certified, water-based inks that are skin-safe and approved for apparel.", th: "งาน DTG บนเครื่อง Kornit ใช้เฉพาะหมึกสูตรน้ำที่ผ่านมาตรฐาน OEKO-TEX ปลอดภัยต่อผิวและรับรองสำหรับเครื่องแต่งกาย" } },
  { t: { en: "Recycled and organic fabrics", th: "ผ้ารีไซเคิลและผ้าออร์แกนิก" },
    d: { en: "Recycled polyester (rPET) and organic cotton options, sourced through ArriveGuide and our mill network in Southeast Asia.", th: "มีตัวเลือกโพลีเอสเตอร์รีไซเคิล (rPET) และคอตตอนออร์แกนิก จัดหาผ่าน ArriveGuide และเครือข่ายโรงทอในเอเชียตะวันออกเฉียงใต้" } },
];

/**
 * Standards shown under Sustainability (plain badges, not the official marks — see note in README).
 * To use an official logo, you need the file and permission from the certificate holder.
 */
export const certs: { name: string; scope: L }[] = [
  { name: "REACH", scope: { en: "EU chemical safety (inks)", th: "ความปลอดภัยด้านสารเคมีของ EU (หมึก)" } },
  { name: "RoHS", scope: { en: "Restricted substances (inks)", th: "สารต้องห้าม (หมึก)" } },
  { name: "EN 71", scope: { en: "Toy safety, EN 71-3 (inks)", th: "ความปลอดภัยของเล่น EN 71-3 (หมึก)" } },
  { name: "ZDHC", scope: { en: "Chemical management (inks)", th: "การจัดการสารเคมี (หมึก)" } },
  { name: "OEKO-TEX", scope: { en: "Certified inks on Kornit DTG", th: "หมึกที่ได้รับรองบน Kornit DTG" } },
  { name: "GRS · rPET", scope: { en: "Recycled fabrics via ArriveGuide", th: "ผ้ารีไซเคิลผ่าน ArriveGuide" } },
];

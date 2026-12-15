import type { L } from "@/lib/i18n";

/**
 * Collection Partner Program — the explainer page (/partner-program/).
 * DRAFT terms: every "[TODO …]" must be confirmed by the team (and legal) before launch.
 */
type Item = { title: L<string>; text: L<string> };

export const program = {
  eyebrow: { en: "FOR ARTISTS & CREATORS", th: "สำหรับศิลปินและครีเอเตอร์" },
  title: { en: "COLLECTION PARTNER", th: "COLLECTION PARTNER" },
  intro: {
    en: "Co-create a merch collection with PrintPro. You bring the art and the fans — we handle production, the shop, payment, packing and shipping. Track every sale of your collection in your own partner dashboard.",
    th: "ร่วมสร้างคอลเลกชันเมอร์ชกับ PrintPro คุณเตรียมงานอาร์ตและแฟน ๆ มา ส่วนการผลิต หน้าร้าน การชำระเงิน แพ็ก และจัดส่ง PrintPro ดูแลให้ทั้งหมด แล้วคุณติดตามยอดขายคอลเลกชันของตัวเองได้ทุกออเดอร์ผ่านแดชบอร์ดพาร์ทเนอร์",
  },

  stepsTitle: { en: "HOW IT WORKS", th: "ขั้นตอน" },
  steps: [
    { title: { en: "Apply", th: "สมัคร" }, text: { en: "Tell us about you, your art and your audience. We review every application.", th: "เล่าให้เราฟังเกี่ยวกับตัวคุณ ผลงาน และกลุ่มแฟน ทีมงานพิจารณาทุกใบสมัคร" } },
    { title: { en: "Co-create", th: "ร่วมพัฒนา" }, text: { en: "We develop the collection together — concept, artwork placement, garments, print technique and samples.", th: "พัฒนาคอลเลกชันร่วมกัน ตั้งแต่คอนเซปต์ การวางลาย เลือกเสื้อ เทคนิคการพิมพ์ ไปจนถึงทำตัวอย่าง" } },
    { title: { en: "Launch", th: "เปิดขาย" }, text: { en: "Your collection goes live on the PrintPro shop. We produce, pack and ship; you share it with your fans.", th: "คอลเลกชันขึ้นขายบน PrintPro shop เราผลิต แพ็ก และจัดส่ง คุณช่วยโปรโมตให้แฟน ๆ" } },
    { title: { en: "Track & get paid", th: "ติดตามยอดและรับส่วนแบ่ง" }, text: { en: "Log in to see units sold, sales and your royalty — updated as orders are paid — and every payout with its proof of transfer.", th: "ล็อกอินดูจำนวนชิ้น ยอดขาย และส่วนแบ่งของคอลเลกชันคุณ อัปเดตทันทีเมื่อมีออเดอร์ชำระเงิน พร้อมดูการจ่ายเงินทุกรอบและหลักฐานการโอน" } },
  ] as Item[],

  splitTitle: { en: "WHO DOES WHAT", th: "ใครทำอะไร" },
  printpro: {
    title: { en: "PRINTPRO HANDLES", th: "PRINTPRO ดูแล" },
    list: {
      en: ["Product development & samples", "Production — Silk Screen, DTG, DTF, embroidery", "Product photos & shop listing", "Payment, stock & order management", "Packing, shipping & customer service"],
      th: ["พัฒนาสินค้าและทำตัวอย่าง", "ผลิต — Silk Screen, DTG, DTF, ปัก", "ถ่ายภาพสินค้าและลงหน้าร้าน", "รับชำระเงิน สต็อก และจัดการออเดอร์", "แพ็ก จัดส่ง และดูแลลูกค้า"],
    } as L<string[]>,
  },
  artist: {
    title: { en: "YOU BRING", th: "คุณเตรียม" },
    list: {
      en: ["Original artwork you own the rights to", "Input on the design and final approval", "Promotion to your fans and channels"],
      th: ["งานอาร์ตต้นฉบับที่คุณเป็นเจ้าของสิทธิ์", "ร่วมออกความเห็นและอนุมัติแบบสุดท้าย", "โปรโมตกับแฟน ๆ และช่องทางของคุณ"],
    } as L<string[]>,
  },

  dashTitle: { en: "YOUR PARTNER DASHBOARD", th: "แดชบอร์ดพาร์ทเนอร์" },
  dash: {
    en: ["Units sold and sales by product, size and day", "Your estimated royalty for any date range", "Each month's royalty: paid or not yet paid, with proof of transfer", "Only your own collection — never other partners' numbers", "No customer names, emails or addresses — we keep buyers' data private"],
    th: ["จำนวนชิ้นและยอดขาย แยกตามสินค้า ไซซ์ และวัน", "ประมาณการส่วนแบ่งของคุณ เลือกช่วงวันที่ได้", "ส่วนแบ่งรายเดือน จ่ายแล้วหรือยัง พร้อมหลักฐานการโอน", "เห็นเฉพาะคอลเลกชันของคุณเท่านั้น ไม่เห็นยอดของพาร์ทเนอร์อื่น", "ไม่แสดงชื่อ อีเมล หรือที่อยู่ลูกค้า เพื่อปกป้องข้อมูลผู้ซื้อ"],
  } as L<string[]>,

  termsTitle: { en: "PROGRAM TERMS (SUMMARY)", th: "เงื่อนไขโปรแกรม (สรุป)" },
  termsNote: {
    en: "A summary only. Each collection has its own written partner agreement, which takes priority over this page.",
    th: "สรุปโดยย่อเท่านั้น แต่ละคอลเลกชันจะมีสัญญาพาร์ทเนอร์เป็นลายลักษณ์อักษร ซึ่งมีผลเหนือกว่าข้อความในหน้านี้",
  },
  terms: [
    { title: { en: "Royalty", th: "ส่วนแบ่ง" }, text: { en: "You tell us the royalty you'd like when you apply. The agreed rate — a % of item sales (price × quantity) on paid orders of your collection, excluding shipping — is set per collection in your agreement.", th: "คุณเสนออัตราส่วนแบ่งที่ต้องการได้ตอนสมัคร อัตราที่ตกลงกันจะคิดเป็น % ของยอดขายสินค้า (ราคา × จำนวน) จากออเดอร์ที่ชำระเงินแล้วในคอลเลกชันของคุณ ไม่รวมค่าจัดส่ง และระบุไว้ในสัญญาของแต่ละคอลเลกชัน" } },
    { title: { en: "What counts", th: "ยอดที่นับ" }, text: { en: "Only paid orders. Cancelled, refunded or returned items are deducted in the statement.", th: "นับเฉพาะออเดอร์ที่ชำระเงินแล้ว รายการที่ยกเลิก คืนเงิน หรือคืนสินค้า จะถูกหักในรายงานสรุปยอด" } },
    { title: { en: "Payout", th: "การจ่ายเงิน" }, text: { en: "Paid by bank transfer on the 28th of every month for sales of the previous month(s). Minimum payout ฿1,000 — smaller amounts roll over to the next payout.", th: "โอนเข้าบัญชีทุกวันที่ 28 ของเดือน สำหรับยอดขายของเดือนก่อนหน้า ยอดขั้นต่ำ ฿1,000 หากไม่ถึงจะยกไปรวมรอบถัดไป" } },
    { title: { en: "Tax", th: "ภาษี" }, text: { en: "Withholding tax is deducted as required by Thai law, and we issue a withholding tax certificate for every payment.", th: "หักภาษี ณ ที่จ่ายตามที่กฎหมายไทยกำหนด และออกหนังสือรับรองการหักภาษี ณ ที่จ่ายให้ทุกครั้งที่จ่าย" } },
    { title: { en: "Your artwork", th: "ลิขสิทธิ์งานอาร์ต" }, text: { en: "You keep the copyright. Each collection can be exclusive to PrintPro or non-exclusive — agreed in your agreement. PrintPro is responsible only for the products it produces and sells.", th: "ลิขสิทธิ์ยังเป็นของคุณ แต่ละคอลเลกชันเลือกได้ว่าจะเป็น exclusive กับ PrintPro หรือไม่ ตามที่ตกลงในสัญญา PrintPro รับผิดชอบเฉพาะสินค้าที่ PrintPro ผลิตและจำหน่ายเท่านั้น" } },
    { title: { en: "Cost to join", th: "ค่าใช้จ่าย" }, text: { en: "Free. There is no fee to join the program.", th: "ฟรี ไม่มีค่าใช้จ่ายในการเข้าร่วมโปรแกรม" } },
    { title: { en: "Dashboard figures", th: "ตัวเลขในแดชบอร์ด" }, text: { en: "Dashboard numbers are live estimates; the monthly statement is the final figure for payment. Each month shows whether your royalty has been paid, with the proof of transfer to view.", th: "ตัวเลขในแดชบอร์ดเป็นยอดประมาณการแบบเรียลไทม์ ยอดที่ใช้จ่ายจริงยึดตามรายงานประจำเดือน ทุกเดือนแสดงสถานะว่าจ่ายส่วนแบ่งแล้วหรือยัง พร้อมดูหลักฐานการโอนได้" } },
  ] as Item[],

  faqTitle: { en: "FAQ", th: "คำถามที่พบบ่อย" },
  faq: [
    { title: { en: "Who can apply?", th: "ใครสมัครได้บ้าง" }, text: { en: "Bands, illustrators, designers, tattoo artists, creators — anyone with original art and an audience.", th: "วงดนตรี นักวาด ดีไซเนอร์ ช่างสัก ครีเอเตอร์ ใครก็ได้ที่มีผลงานต้นฉบับและมีกลุ่มแฟน" } },
    { title: { en: "How long is the review?", th: "พิจารณานานแค่ไหน" }, text: { en: "Usually within [TODO: 7] working days. We'll contact you by email or phone.", th: "โดยปกติภายใน [TODO: 7] วันทำการ ทีมงานจะติดต่อกลับทางอีเมลหรือโทรศัพท์" } },
    { title: { en: "Can I see who bought my collection?", th: "เห็นได้ไหมว่าใครซื้อ" }, text: { en: "No. To protect buyers' privacy, partners see totals only — never names or addresses.", th: "ไม่ได้ เพื่อปกป้องข้อมูลส่วนบุคคลของผู้ซื้อ พาร์ทเนอร์จะเห็นเฉพาะยอดรวม ไม่เห็นชื่อหรือที่อยู่" } },
    { title: { en: "I already have a PrintPro account.", th: "มีบัญชี PrintPro อยู่แล้ว" }, text: { en: "Great — apply with the same login. Once approved, your partner dashboard appears in your account.", th: "ใช้บัญชีเดิมสมัครได้เลย เมื่ออนุมัติแล้ว แดชบอร์ดพาร์ทเนอร์จะปรากฏในหน้าบัญชีของคุณ" } },
  ] as Item[],
};

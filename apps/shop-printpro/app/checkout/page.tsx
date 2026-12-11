import { getStoreConfig } from "@/lib/commerce";
import CheckoutForm from "./CheckoutForm";

export const metadata = { title: "Checkout — PrintPro" };
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const config = await getStoreConfig();
  return (
    <section className="mx-auto max-w-[1100px] py-8 md:py-14">
      <p className="micro mb-2 font-bold text-pp-glow">CHECKOUT</p>
      <h1 className="label mb-8 text-[36px] leading-none md:text-[56px]">ชำระเงิน</h1>
      {config ? (
        <CheckoutForm config={config} />
      ) : (
        <p className="opacity-70">ระบบชำระเงินยังไม่เชื่อมต่อ (Commerce API ไม่ทำงาน) — ลองใหม่อีกครั้งภายหลัง</p>
      )}
    </section>
  );
}

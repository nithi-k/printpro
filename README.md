# PrintPro Shop

ร้านออนไลน์ PrintPro (คอลเลกชัน Rock Alarm 2027) + หน้า B2B รับผลิตเมอร์ช
หน้าร้าน **Next.js** · หลังบ้าน **WordPress + WooCommerce** (ทีมเพิ่มสินค้าและเนื้อหาเองได้) · ชำระเงิน **Omise**

Layout แบบ insomniacshop.com · ธีม PrintPro ดำ/ม่วง · ธีม Rock Alarm ใช้เฉพาะในส่วนของคอลเลกชัน

## เริ่มใช้งานในเครื่อง

```bash
npm install
npm run backend    # หน้าต่างที่ 1: หลังบ้าน http://localhost:8080/wp-admin (ไม่ต้องใช้ Docker)
npm run dev        # หน้าต่างที่ 2: หน้าร้าน  http://localhost:3000
```
รายละเอียดหลังบ้าน วิธีใช้สำหรับทีม Omise และการขึ้นเซิร์ฟเวอร์: **[wordpress/README.md](wordpress/README.md)**

ไม่มี WordPress ก็รันหน้าร้านได้ (ลบ `WP_URL` ใน `.env` ออก) — จะใช้ข้อมูลตัวอย่างใน `lib/demo.ts`

## Stack
Next.js 15 (App Router, ISR) · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · Zustand
WordPress 6.7 · WooCommerce (Store API) · Omise for WooCommerce · MySQL 8 · Docker Compose

## โครงสร้าง

| ส่วน | ไฟล์ |
|---|---|
| ดึงข้อมูลจาก WordPress/Woo (+ ข้อมูลสำรอง) | `lib/wp.ts`, `lib/demo.ts`, `lib/types.ts` |
| เมนูซ้าย แถบนับถอยหลัง ตะกร้า → Checkout | `components/Shell.tsx` |
| หน้าแรก: สไลด์ ข้อความวิ่ง tile แบนเนอร์ B2B | `components/Home.tsx`, `app/page.tsx` |
| คอลเลกชัน / สินค้า / หน้าเนื้อหา | `app/collections/[slug]`, `app/products/[slug]`, `app/pages/[slug]` |
| หน้า B2B รับผลิต merch + ฟอร์มขอใบเสนอราคา | `app/merch-production/page.tsx`, `lib/b2b.ts`, `components/QuoteForm.tsx` |
| รับสัญญาณรีเฟรชจาก WordPress | `app/api/revalidate/route.ts` |
| หลังบ้าน | `wordpress/` (ปลั๊กอิน PrintPro, ข้อมูลตั้งต้น, สคริปต์ติดตั้ง), `docker-compose.yml` |

## Production
`npm run build && npm start` (Node server — ต้องรันแบบ server เพื่อให้แก้ใน WordPress แล้วหน้าเว็บอัปเดตเอง)
ตั้ง `WP_URL`, `NEXT_PUBLIC_WP_URL`, `REVALIDATE_SECRET` ตาม `.env.example`

## ก่อนเปิดขาย
- รูป/ราคาสินค้าเป็น mockup จากเสื้อปี 2026 — เปลี่ยนเป็นชุด 2027 ใน wp-admin › Products
- ใส่ Omise live key และใช้ HTTPS
- ยืนยันสิทธิ์ขาย merch Rock Alarm 2027 ก่อน deploy สาธารณะ
- ฟอร์มสมัครรับข่าว (−10%) ยังไม่ได้ต่อระบบอีเมล

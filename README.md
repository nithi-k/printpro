# CBG Commerce Platform

ระบบร้านออนไลน์กลางของ CBG: เปิดได้หลายเว็บ (วางไว้ 5 เว็บ) โดยตั้งค่า **บริษัท + payment gateway แค่ที่เดียว**
เว็บแรกคือ **PrintPro** (คอลเลกชัน Rock Alarm 2027 + หน้า B2B รับผลิตเมอร์ช)

```
 หน้าร้าน (Next.js)          Commerce API (layer กลาง)              หลังบ้านของแต่ละร้าน
 apps/shop-printpro  ──►  services/commerce-api  ──►  WooCommerce (สินค้า, เนื้อหา, สต็อก, ใบสั่ง)
 apps/shop-xxx (อนาคต) ─┘   • บริษัท: ชื่อ เลขภาษี ที่อยู่ Omise keys      backoffice/wordpress
                           • ร้าน → ชี้ไปที่บริษัท + WooCommerce ของร้าน
                           • checkout / payment / orders / ERP hook
                           • /admin หน้าจัดการ platform
             Keycloak: บัญชีเดียวทั้งพนักงานและลูกค้า ใช้ได้ทุกร้าน (ยังไม่บังคับ)
```

- **บริษัท (Company)** = นิติบุคคล + payment gateway (Omise) ตั้งครั้งเดียว ร้านกี่ร้านก็ใช้ร่วมกันได้
- **ร้าน (Store)** = 1 เว็บ เลือกว่าขายในนามบริษัทไหน และสินค้าอยู่ที่ WooCommerce ไหน
- 5 เว็บแบบผสม: บางเว็บใช้บริษัทเดียวกัน บางเว็บแยกบริษัท ก็แค่เพิ่ม Store แล้วชี้ไปที่ Company ที่ต้องการ
- หน้าร้านไม่คุยกับ WooCommerce ตรงอีกต่อไป ทุกอย่างผ่าน `@cbg/commerce-sdk`

## เริ่มใช้งานในเครื่อง (ไม่ต้องใช้ Docker)

```bash
npm install
npm run dev
```
คำสั่งเดียวเปิดครบ 3 ส่วน (Ctrl+C ปิดทั้งหมด):

| ส่วน | ที่อยู่ | ล็อกอิน |
|---|---|---|
| หน้าร้าน PrintPro | http://localhost:3000 | – |
| Platform admin (บริษัท, ร้าน, ออเดอร์) | http://localhost:4000/admin | `PLATFORM_ADMIN_PASSWORD` ใน `.env` |
| หลังบ้าน WordPress (สินค้า, สต็อก, ออเดอร์) | http://localhost:8080/wp-admin | `ADMIN_USER` / `ADMIN_PASSWORD` ใน `.env` |

ครั้งแรก `.env` จะถูกสร้างพร้อมรหัสผ่านใหม่ และระบบสร้างบริษัท `cbg` (โหมดทดสอบ) + ร้าน `printpro` ให้เอง
โหมดทดสอบที่ยังไม่ใส่ Omise key: PromptPay/บัตรเป็นการจำลอง กดปุ่ม "จำลองว่าจ่ายแล้ว" ในหน้าออเดอร์ได้

แยกรันทีละส่วน: `npm run backend` · `npm run api` · `npm run shop` · ข้ามบางส่วน: `npm run dev -- --no-backend`

## WordPress = หลังบ้านอย่างเดียว
แอปคุยกับ WooCommerce ผ่าน **REST API v3** เท่านั้น (Commerce API) และรูปสินค้าส่งผ่าน `/v1/stores/<id>/media/…` ลูกค้าไม่เคยเข้า WordPress → ใน PROD ซ่อน WordPress จาก internet ได้
PROD ใช้ WooCommerce API key: wp-admin › WooCommerce › Settings › Advanced › REST API › Add key (Read/Write) แล้วใส่ใน Platform admin › Stores (API user = ck_…, password = cs_…)

## เนื้อหาเว็บ
สไลด์ tile ข้อความ วันนับถอยหลัง และหน้า FAQ/นโยบาย อยู่ในโค้ดที่ `apps/shop-printpro/content/site.ts` (WordPress ใช้แค่สินค้า สต็อก ออเดอร์)

## เพิ่มเว็บใหม่ (ร้านที่ 2–5)
1. หลังบ้าน: เปิด WordPress + WooCommerce ของร้านนั้น (หรือใช้ตัวเดิม) ติดตั้งปลั๊กอิน `backoffice/wordpress/mu-plugins`
2. `/admin` › Companies: เพิ่มบริษัท (ถ้าเป็นบริษัทใหม่) ใส่ข้อมูลภาษีและ Omise keys
3. `/admin` › Stores: เพิ่มร้าน เลือกบริษัท ใส่ URL WordPress + application password แล้วกด Test connection
4. หน้าร้าน: copy `apps/shop-printpro` เป็น `apps/shop-<ชื่อ>` เปลี่ยนธีม แล้วตั้ง `COMMERCE_STORE_ID=<id ร้าน>`

## Omise
`/admin` › Companies › ใส่ public/secret key (secret ถูกเข้ารหัสในฐานข้อมูล ไม่แสดงอีก) เลือก PromptPay/บัตร
Webhook ใน Omise dashboard: `https://<api-domain>/v1/webhooks/omise` (ระบบเช็คสถานะกับ Omise เองทุกครั้ง ไม่เชื่อข้อมูลใน webhook)
ก่อน live: เปลี่ยน Mode เป็น Live, เอา "Test payment" ออก, ใช้ HTTPS

## ERP
`/admin` › Stores › ERP: ตอนนี้ "None" — เมื่อพร้อม เลือก Webhook แล้วใส่ URL ระบบ ERP
ทุกออเดอร์ที่จ่ายแล้วจะถูก POST ไปเป็น JSON (`event: order.paid`) พร้อมลายเซ็น HMAC-SHA256 ใน header `x-cbg-signature`
หรือเขียน connector ตรงใน `services/commerce-api/src/erp/`

## Keycloak (ล็อกอินพนักงาน + ลูกค้า)
ยังไม่เปิด: ช่อง `KEYCLOAK_ISSUER` ว่าง → ลูกค้าสั่งแบบ guest, admin ใช้รหัสผ่าน
ต้องมี Docker (เครื่อง server หรือเครื่องที่ลง Docker ได้):
1. `docker compose --env-file .env -f infra/docker-compose.keycloak.yml up -d` → http://localhost:8180/admin
2. realm `cbg` ถูกสร้างให้แล้ว (role: `customer`, `store-manager`, `platform-admin`; client: `cbg-shop`, `platform-admin`)
3. Clients › `cbg-shop` › Credentials → copy secret ไปที่ `KEYCLOAK_SHOP_CLIENT_SECRET` และ `platform-admin` → `KEYCLOAK_ADMIN_CLIENT_SECRET`
4. ใน `.env`: `KEYCLOAK_ISSUER=http://localhost:8180/realms/cbg`, `KEYCLOAK_SHOP_CLIENT_ID=cbg-shop`, `KEYCLOAK_ADMIN_CLIENT_ID=platform-admin`
5. ให้ role `platform-admin` กับพนักงานที่ดูแล platform แล้วรัน `npm run dev` ใหม่

## โครงสร้าง

| โฟลเดอร์ | คืออะไร |
|---|---|
| `apps/shop-printpro` | หน้าร้าน PrintPro (Next.js 15, React 19, Tailwind v4) — checkout, หน้าออเดอร์, บัญชีลูกค้า |
| `services/commerce-api` | Commerce API (Node 22+, TypeScript, ไม่มี dependency) — `src/modules` บริษัท/ร้าน/ออเดอร์, `src/payments` Omise + ทดสอบ, `src/adapters` WooCommerce, `src/erp`, `src/admin` |
| `packages/commerce-sdk` | type + client ที่ทุกหน้าร้านใช้คุยกับ API |
| `backoffice/wordpress` | ปลั๊กอิน PrintPro (หลังบ้านอย่างเดียว ไม่มีหน้าเว็บ), ข้อมูลตั้งต้น, ตัวรัน WordPress Playground, Docker setup |
| `infra/` | Keycloak realm + docker compose |
| `.commerce-data/` | ฐานข้อมูล API (SQLite) — ไม่ commit |
| `.wp-local/` | WordPress ในเครื่อง — ไม่ commit (ลบเพื่อเริ่มใหม่) |

## Production
- API: `npm start -w @cbg/commerce-api` (ตั้ง `COMMERCE_API_URL` เป็น https), สำรอง `.commerce-data/`
- หน้าร้าน: `npm run build && npm start -w @cbg/shop-printpro`
- ฐานข้อมูล API เป็น SQLite (พอสำหรับเริ่ม) — ย้ายไป Postgres ได้โดยเปลี่ยน `src/core/db.ts` และ repo ใน `src/modules`

## ก่อนเปิดขาย
- รูป/ราคาสินค้าเป็น mockup จากเสื้อปี 2026 — เปลี่ยนเป็นชุด 2027 ใน wp-admin › Products
- ใส่ข้อมูลบริษัทจริง + Omise live key, เปิด HTTPS
- ยืนยันสิทธิ์ขาย merch Rock Alarm 2027 ก่อน deploy สาธารณะ
- ฟอร์มสมัครรับข่าว (−10%) ยังไม่ได้ต่อระบบอีเมล

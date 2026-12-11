# PrintPro Admin Panel (WordPress + WooCommerce)

หลังบ้านของร้าน PrintPro ทีมงานใช้ที่นี่เพิ่ม/แก้ **สินค้า ออเดอร์ และเนื้อหาเว็บ** ทั้งหมด
หน้าร้าน (Next.js) ดึงข้อมูลจากที่นี่ไปแสดง แก้แล้วหน้าเว็บอัปเดตเองทันที ไม่ต้อง build ใหม่

```
  ทีมงาน ──► WordPress /wp-admin  (สินค้า · ออเดอร์ · สไลด์ · tile · หน้าเพจ · ข้อความเว็บ)
                 │  Store API + /printpro/v1/site
                 ▼
  ลูกค้า ──► Next.js shop :3000 ──► Commerce API :4000 (checkout + Omise) ──► สร้างออเดอร์ใน WooCommerce
```
การชำระเงิน (Omise) และข้อมูลบริษัทตั้งที่ **Platform admin** (http://localhost:4000/admin) ไม่ใช่ใน WordPress

## รันในเครื่อง (ไม่ต้องใช้ Docker)

ใช้ WordPress Playground — WordPress + WooCommerce รันใน Node.js, ฐานข้อมูล SQLite เก็บในโฟลเดอร์ `.wp-local/`

```bash
npm install
npm run dev          # เปิดหลังบ้าน + Commerce API + หน้าร้านพร้อมกัน
npm run backend      # หรือเปิดเฉพาะหลังบ้าน http://localhost:8080/wp-admin
```

- ครั้งแรกใช้เวลาหลายนาที (ดาวน์โหลด WordPress, WooCommerce, Omise แล้วใส่ข้อมูลตั้งต้น) ครั้งต่อไปเปิดในไม่กี่วินาที
- user/password ของ admin และทีม (`printpro-team`) แสดงตอนเริ่ม และเก็บในไฟล์ `.env`
- สินค้า ออเดอร์ และการแก้ไขทั้งหมดอยู่ใน `.wp-local/` (ที่ root ของ repo) — ลบโฟลเดอร์นี้ = เริ่มใหม่หมด
- หยุด: `Ctrl+C`

### ทางเลือก: Docker (เหมือนเซิร์ฟเวอร์จริง, ใช้ MySQL)

```bash
./backoffice/wordpress/setup.sh   # ต้องมี Docker Desktop หรือ Colima
```

## ทีมงานแก้อะไรได้ที่ไหน

| อยากแก้ | เมนูใน /wp-admin |
|---|---|
| เพิ่ม/แก้สินค้า ราคา รูป ไซส์ สต็อก | **Products** (ไซส์ = Variations ของ attribute *Size*) |
| ศิลปิน / ทรง (ใช้กรองในหน้าคอลเลกชัน) | Products › Attributes › *Artist*, *Fit* |
| ป้าย NEW / BEST SELLER / LIMITED | Product tags ของสินค้า |
| คอลเลกชัน + รูปแบนเนอร์ + คำอธิบาย | **Products › Categories** |
| สไลด์หน้าแรก | **Hero Slides** (รูป = Featured image, ลำดับ = Order) |
| tile สี่เหลี่ยมหน้าแรก | **Home Tiles** |
| แถบบนสุด, ข้อความวิ่ง, วันนับถอยหลัง, ส่งฟรี, ช่องทางติดต่อ | **PrintPro Site** |
| หน้า FAQ, การจัดส่ง, ตารางไซส์ ฯลฯ (เพิ่มหน้าใหม่ได้) | **Pages** → แสดงที่ `/pages/<slug>/` และลิงก์ในเมนูซ้าย |
| ออเดอร์ | **WooCommerce › Orders** |
| Omise (PromptPay / บัตร) | ไม่ได้ตั้งที่นี่ — ตั้งที่ Platform admin › Companies (ใช้ร่วมกันทุกร้านของบริษัท) |

## Omise

ตั้งที่ Platform admin (`/admin` › Companies) ครั้งเดียวต่อบริษัท — ดู README หลักของ repo
ปลั๊กอิน Omise ใน WordPress ไม่จำเป็นแล้ว (Commerce API เป็นคนเก็บเงิน แล้วส่งออเดอร์ที่จ่ายแล้วมาที่ WooCommerce)

## ขึ้นเซิร์ฟเวอร์จริง (ภายหลัง)

- WordPress: ใช้ `docker-compose.yml` ตัวนี้ได้เลย ตั้งค่า `.env` ใหม่: `FRONTEND_URL=https://shop.<โดเมน>`, `REVALIDATE_URL` = ที่อยู่หน้าร้านที่ WordPress เรียกถึงได้, รหัสผ่านใหม่ทั้งหมด แล้ววาง reverse proxy + HTTPS ไว้หน้า port 8080 (เช่น `admin.<โดเมน>`) และเปลี่ยน siteurl/home ของ WordPress ให้ตรง
- Commerce API + หน้าร้าน: ดู README หลัก ตั้ง `REVALIDATE_SECRET` และ `WP_PLATFORM_SECRET` ให้ตรงกับฝั่ง WordPress
- ถ้า Commerce API ไม่ทำงาน หน้าร้านจะใช้ข้อมูลตัวอย่างในโค้ด (`apps/shop-printpro/lib/demo.ts`)

## ไฟล์

- `mu-plugins/printpro-headless.php` — ปลั๊กอินของ PrintPro: Hero Slides, Home Tiles, PrintPro Site, REST `/wp-json/printpro/v1/site`, ให้ Commerce API ขอ application password (`/printpro/v1/platform-credentials`), สั่งหน้าร้านรีเฟรชเมื่อแก้ข้อมูล, ธีมหลังบ้านดำ/ม่วง, หน้า login, ซ่อนเมนูที่ไม่ใช้
- `seed/seed.php` — ข้อมูลตั้งต้น: คอลเลกชัน Rock Alarm 2027, เสื้อ 10 แบบ (mockup จากปี 2026), สไลด์, tile, หน้าเพจ, บัญชีทีม (รันซ้ำได้ ไม่สร้างซ้ำ)
- `setup.sh` — ติดตั้งแบบ Docker ด้วยคำสั่งเดียว
- `playground/run.mjs` — รันแบบไม่ใช้ Docker (`npm run backend`)

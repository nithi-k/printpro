# PrintPro Admin Panel (WordPress + WooCommerce)

หลังบ้านของร้าน PrintPro ทีมงานใช้ที่นี่เพิ่ม/แก้ **สินค้า ออเดอร์ และเนื้อหาเว็บ** ทั้งหมด
หน้าร้าน (Next.js) ดึงข้อมูลจากที่นี่ไปแสดง แก้แล้วหน้าเว็บอัปเดตเองทันที ไม่ต้อง build ใหม่

```
  ทีมงาน ──► WordPress /wp-admin  (สินค้า · ออเดอร์ · สไลด์ · tile · หน้าเพจ · ข้อความเว็บ)
                 │  Store API + /printpro/v1/site
                 ▼
  ลูกค้า ──► Next.js shop :3000 ──(ตะกร้า → Checkout)──► WooCommerce checkout + Omise :8080
```

## ติดตั้งในเครื่อง (ครั้งแรก)

1. ติดตั้ง Docker — ฟรี: `brew install colima docker docker-compose && colima start`
   (หรือ Docker Desktop — ใช้ฟรีได้เฉพาะบริษัทที่มีพนักงานไม่เกิน 250 คนและรายได้ไม่เกิน $10M)
2. ในโฟลเดอร์โปรเจกต์:
   ```bash
   ./wordpress/setup.sh        # ติดตั้ง WordPress + WooCommerce + Omise + สินค้าตัวอย่าง
   npm install && npm run dev  # หน้าร้าน http://localhost:3000
   ```
   สคริปต์จะพิมพ์ user/password ของ admin และของทีม (`printpro-team`) ให้ — เก็บไว้ (อยู่ในไฟล์ `.env` ด้วย)
3. ครั้งต่อไปแค่ `docker compose up -d` แล้ว `npm run dev`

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
| Omise (PromptPay / บัตร) | WooCommerce › Settings › Payments › Omise — ใส่ Public/Secret key (เริ่มด้วย test key) |

## Omise

1. สมัคร/ล็อกอิน dashboard.omise.co → Keys → คัดลอก **test** Public key + Secret key
2. wp-admin › WooCommerce › Settings › Payments → เปิด *Omise Credit/Debit Card* และ *Omise PromptPay* → ใส่ key
3. ทดลองสั่งซื้อจากหน้าร้าน → ตะกร้า → Checkout
4. ก่อนขายจริงเปลี่ยนเป็น **live** key และใช้ HTTPS

## ขึ้นเซิร์ฟเวอร์จริง (ภายหลัง)

- WordPress: ใช้ `docker-compose.yml` ตัวนี้ได้เลย ตั้งค่า `.env` ใหม่: `FRONTEND_URL=https://shop.<โดเมน>`, `REVALIDATE_URL` = ที่อยู่หน้าร้านที่ WordPress เรียกถึงได้, รหัสผ่านใหม่ทั้งหมด แล้ววาง reverse proxy + HTTPS ไว้หน้า port 8080 (เช่น `admin.<โดเมน>`) และเปลี่ยน siteurl/home ของ WordPress ให้ตรง
- Next.js: `npm run build && npm start` (หรือ pm2) ตั้ง `WP_URL`, `NEXT_PUBLIC_WP_URL` = ที่อยู่ WordPress, `REVALIDATE_SECRET` ให้ตรงกับฝั่ง WordPress
- ถ้า `WP_URL` ว่าง หน้าร้านจะใช้ข้อมูลตัวอย่างในโค้ด (`lib/demo.ts`) — ใช้ดีไซน์/ทดสอบได้โดยไม่ต้องมีหลังบ้าน

## ไฟล์

- `mu-plugins/printpro-headless.php` — ปลั๊กอินของ PrintPro: Hero Slides, Home Tiles, PrintPro Site, REST `/wp-json/printpro/v1/site`, ส่งตะกร้าไป checkout (`/?pp_checkout=`), สั่งหน้าร้านรีเฟรชเมื่อแก้ข้อมูล, ธีมหลังบ้านดำ/ม่วง, หน้า login, ซ่อนเมนูที่ไม่ใช้
- `seed/seed.php` — ข้อมูลตั้งต้น: คอลเลกชัน Rock Alarm 2027, เสื้อ 10 แบบ (mockup จากปี 2026), สไลด์, tile, หน้าเพจ, บัญชีทีม (รันซ้ำได้ ไม่สร้างซ้ำ)
- `setup.sh` — ติดตั้งทุกอย่างด้วยคำสั่งเดียว

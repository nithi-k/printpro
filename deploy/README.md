# PrintPro PROD (AWS Lightsail, Singapore)

เครื่อง `printpro-prod` · Ubuntu 24.04 · 4 GB · Static IP `18.140.152.190`

| โดเมน | ใช้ทำอะไร |
|---|---|
| `printpromerch.com` | หน้าร้าน (Next.js) — `www.` redirect มาที่นี่ |
| `admin.printpromerch.com` | `/wp-admin` = WordPress (สินค้า/ออเดอร์) · `/admin` = Platform admin (บริษัท/Omise) · `/v1` = Commerce API |
| `auth.printpromerch.com` | Keycloak (ล็อกอินลูกค้า + พนักงาน) |

ทุกอย่างรันใน Docker (`docker-compose.yml`): Caddy (HTTPS อัตโนมัติ) · shop · api · WordPress + MySQL · Keycloak + PostgreSQL

## Deploy (จาก Mac)

```bash
FIRST=1 ./deploy/push.sh   # ครั้งแรก: ลง Docker, swap, cron backup แล้วขึ้นระบบ
./deploy/push.sh           # ครั้งต่อไป: ส่งโค้ดที่ commit แล้ว (HEAD) แล้วอัปเดต
```
ต้องมี SSH key ที่ `~/.ssh/printpro-prod.pem` (Lightsail › Account › SSH keys › ดาวน์โหลด default key ของ Singapore, `chmod 600`)

## รหัสผ่าน / secret
อยู่ที่ `/opt/printpro/.env` บนเซิร์ฟเวอร์เท่านั้น (สร้างอัตโนมัติครั้งแรก ไม่ถูกเขียนทับ) ดู: `ssh … sudo cat /opt/printpro/.env`

## หลังขึ้นครั้งแรก
1. Platform admin › Companies › CBG: ใส่ Omise **live keys** แล้วปิด Test mode — ก่อนหน้านั้นหน้าร้านรับชำระเงินไม่ได้ (PROD ปิด test payment ไว้)
2. Omise dashboard › Webhooks: `https://admin.printpromerch.com/v1/webhooks/omise`
3. สมัครบัญชีที่หน้าร้าน แล้วให้สิทธิ์แอดมิน: `sudo /opt/printpro/app/deploy/grant-admin.sh <email>`

## Backup
- ทุกชั่วโมง (cron `:05`): WordPress DB, Keycloak DB, Commerce API DB → `/opt/printpro/backups/` เก็บ 72 ชม.
- Lightsail snapshot ทั้งเครื่องทุกวัน 07:00

## DEV environment (same server, IP only)

`./deploy/push.sh dev` deploys the current branch (any branch) to a separate DEV copy on the same server:

| | URL |
|---|---|
| Shop | `http://18.140.152.190:8080` |
| WordPress | `http://18.140.152.190:8081/wp-admin` (`ADMIN_USER` / `ADMIN_PASSWORD`) |
| Platform admin | `http://18.140.152.190:8081/admin` (`PLATFORM_ADMIN_PASSWORD`) |

- Lives in `/opt/printpro-dev` (settings: `/opt/printpro-dev/.env`), Docker project `printpro-dev`, own volumes and image — PROD is not touched.
- No Keycloak: shop log-in asks for a mock user — `customer`, `partner` or `customer2`. No email is sent. Mock payments are allowed.
- First deploy imports the Rock Alarm 2027 products; the demo seed products are hidden.
- The Lightsail firewall must allow TCP 8080–8081 (best: only from the office IP).
- Remove DEV completely: `sudo docker compose -p printpro-dev down -v && sudo rm -rf /opt/printpro-dev` (deletes all DEV data).

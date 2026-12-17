# ตั้งค่าระบบร้านค้า

## เตรียม Supabase

1. สร้าง Supabase project ที่ [database.new](https://database.new/)
2. เปิด SQL Editor แล้วรัน `schema.sql` ก่อน จากนั้นรัน `commerce_schema.sql`
3. ใน Authentication > URL Configuration ให้เพิ่ม URL ของ Vercel deployment ใน Site URL และ Redirect URLs
4. ใน Project Settings > API คัดลอก Project URL และ publishable/anon key ไปตั้งเป็น environment variables ใน Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_PROMPTPAY_ID` (เบอร์โทร PromptPay หรือ PromptPay ID ของร้าน; ผู้ซื้อจะเห็นค่านี้ใน QR)

ห้ามใช้ `service_role` key ในตัวแปร `NEXT_PUBLIC_*` หรือฝั่ง browser

## เปิดสิทธิ์ผู้ดูแล

1. สมัครบัญชีร้านจากปุ่มบัญชีบนเว็บ แล้วกดยืนยันอีเมล
2. ใน Supabase SQL Editor ใช้คำสั่งนี้แทนอีเมลตัวอย่างด้วยอีเมลบัญชีร้าน:

```sql
update public.profiles
set is_admin = true
where id = (select id from auth.users where email = 'owner@example.com');
```

3. เข้าสู่ระบบบัญชีนั้นแล้วเปิด `/admin` เพื่อจัดการสินค้า/สต็อกและตรวจสลิป

## วิธีทำงานของการชำระเงิน

ร้านสร้าง PromptPay QR ตามยอดคำสั่งซื้อ ผู้ซื้ออัปโหลดภาพสลิปเข้าที่เก็บข้อมูลส่วนตัวของ Supabase แล้วผู้ดูแลตรวจใน `/admin` ก่อนเปลี่ยนสถานะเป็นชำระแล้ว ระบบนี้ไม่ยืนยันการโอนจากธนาคารโดยอัตโนมัติ

## Deploy

เชื่อม GitHub repository กับ Vercel แล้วตั้ง environment variables ข้างต้นใน Production และ Preview จากนั้น deploy ใหม่ Vercel ใช้ Next.js server runtime ซึ่งจำเป็นต่อ API และระบบหลังร้าน

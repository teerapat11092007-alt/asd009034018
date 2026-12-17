# LUMIÈRE Storefront

เว็บร้านค้า Node.js ที่สร้างด้วย Next.js App Router และเชื่อม Supabase ได้ พร้อม deploy บน Vercel

## เริ่มใช้งานในเครื่อง

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

เปิด `http://localhost:3000` เมื่อมีการตั้งค่า `.env.local` แล้ว

## เชื่อม Supabase

1. สร้างโปรเจกต์ Supabase
2. เปิด SQL Editor แล้วรันไฟล์ `supabase/schema.sql`
3. คัดลอก Project URL และ publishable/anon key ไปใส่ใน `.env.local`

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-or-anon-key
```

ห้ามใส่ `service_role` key ในตัวแปรที่ขึ้นต้นด้วย `NEXT_PUBLIC_` หรือในโค้ดฝั่งเบราว์เซอร์ API อ่านสินค้าสาธารณะผ่าน RLS policy ส่วนรายการโปรดและถุงช้อปปิงในรุ่นต้นแบบเก็บไว้ใน localStorage ของเบราว์เซอร์

หากยังไม่ตั้งค่า Supabase หน้าเว็บจะแสดงสินค้าตัวอย่างให้ทดลองได้

## Deploy บน Vercel

1. Push โค้ดขึ้น GitHub แล้วเลือก **Add New Project** ใน Vercel
2. เลือก repository นี้; Vercel ตรวจพบ Next.js ให้อัตโนมัติ
3. เพิ่ม `NEXT_PUBLIC_SUPABASE_URL` และ `NEXT_PUBLIC_SUPABASE_ANON_KEY` ใน Project Settings → Environment Variables
4. กด Deploy

การแก้ไขสินค้าในฐานข้อมูลจะถูกอ่านผ่าน `GET /api/products`

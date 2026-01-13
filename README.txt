# Accident Dashboard (เว็บแดชบอร์ดอุบัติเหตุ)

## วิธีรัน (แนะนำ)
1) เปิดโฟลเดอร์นี้ด้วย VS Code  
2) ติดตั้ง/เปิดส่วนขยาย **Live Server**  
3) คลิกขวาไฟล์ `index.html` > **Open with Live Server**

## การเข้าสู่ระบบ
- บัญชีตัวอย่าง: `admin / 1234` หรือ `user / 1234`
- หรือสมัครสมาชิกใหม่ได้ (เก็บใน localStorage)

## โครงสร้างไฟล์
- `login.html` หน้าล็อกอิน
- `about.html` เกี่ยวกับข้อมูล (หน้าแรกหลังล็อกอิน)
- `process.html` ขั้นตอนและวิธีจัดการข้อมูล
- `dashboard.html` แดชบอร์ดกราฟ + ตัวกรอง + ตารางตัวอย่าง
- `authors.html` ข้อมูลผู้จัดทำ
- `assets/data/crash_reports_datetime_split.csv` ไฟล์ข้อมูล
- `assets/js/app.js` โหลด CSV + ฟังก์ชันช่วย
- `assets/js/auth.js` ระบบล็อกอิน localStorage
- `assets/css/theme.css` ธีมสีสันสดใส

> หมายเหตุ: กราฟใช้ Chart.js และอ่าน CSV ด้วย PapaParse (โหลดผ่าน CDN)


## แผนที่
- หน้า dashboard มีแผนที่จุดเกิดอุบัติเหตุ (ต้องมีอินเทอร์เน็ตเพื่อโหลด Leaflet และแผนที่ OSM)
- แสดงสูงสุด 2,000 จุดเพื่อความเร็ว

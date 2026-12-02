import type { Product } from "./types";

// ข้อมูลจำลองไว้ให้หน้าร้านมีอะไรแสดงก่อนที่จะต่อ API — ชื่อ ราคา จำนวน ตรงกับข้อมูลใน db/lab1.sql
// ต่างกันแค่ imageUrl: ใน database ช่องนี้ยังว่าง เราจะเติมในครั้งที่ 5
// รูปอยู่ใน public/products/ ซึ่ง Next เสิร์ฟให้ที่ /products/... ตรง ๆ
// ครั้งที่ 5 เราจะลบไฟล์นี้ทิ้งแล้วไปดึงจาก /api/products แทน
export const mockProducts: Product[] = [
  { id: 1, name: "แก้วเซรามิก", description: "แก้วกาแฟขนาด 350 ml", price: "190.00", salePrice: "159.00", imageUrl: "/products/mug.webp", stock: 24 },
  { id: 2, name: "เสื้อยืด Hello World", description: "ผ้าคอตตอน 100%", price: "350.00", salePrice: null, imageUrl: "/products/tshirt.webp", stock: 10 },
  { id: 3, name: "สติกเกอร์ชุด Dev", description: "สติกเกอร์ 12 ลาย", price: "99.00", salePrice: null, imageUrl: "/products/stickers.webp", stock: 100 },
  { id: 4, name: "สมุดโน้ตจุด", description: "กระดาษ 120 แกรม 96 แผ่น", price: "159.00", salePrice: null, imageUrl: "/products/notebook.webp", stock: 0 },
  { id: 5, name: "ถุงผ้า MY STORE", description: "ถุงผ้าแคนวาส", price: "220.00", salePrice: null, imageUrl: "/products/tote.webp", stock: 15 },
  { id: 6, name: "แผ่นรองเมาส์", description: "ขนาด 30 × 25 cm", price: "259.00", salePrice: null, imageUrl: "/products/mousepad.webp", stock: 8 },
];

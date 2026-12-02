import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { db } from "@/db";
import { seed } from "@/db/seed";

import { app } from "./app";

// seed ลบสินค้าและคำสั่งซื้อทั้งหมดทิ้งก่อนใส่ใหม่ ถ้าไม่มี .env.test Bun จะไปใช้ .env ซึ่งชี้ Neon ตัวจริง
// จึงยอมรันเฉพาะ database ในเครื่องเท่านั้น
const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

let seeded: { id: number; name: string }[] = [];

beforeAll(async () => {
  const host = new URL(process.env.DATABASE_URL ?? "postgres://missing").hostname;
  if (!LOCAL_HOSTS.includes(host)) {
    throw new Error(
      `bun test ต้องใช้ database ในเครื่องเท่านั้น แต่ DATABASE_URL ชี้ไปที่ ${host} — test จะลบข้อมูลทิ้ง ใส่ database สำหรับทดสอบไว้ใน .env.test ก่อน`,
    );
  }
  seeded = await seed();
});

afterAll(async () => {
  await db.$client.end();
});

function get(path: string) {
  return app.handle(new Request(`http://localhost${path}`));
}

describe("GET /api/products", () => {
  test("คืนสินค้าทุกชิ้นตามที่ seed ไว้ เรียงตาม id", async () => {
    const res = await get("/api/products");
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toHaveLength(seeded.length);
    expect(body.map((p: { id: number }) => p.id)).toEqual(seeded.map((p) => p.id));
  });

  test("แต่ละชิ้นมี key ตรงกับ type Product", async () => {
    const [first] = await (await get("/api/products")).json();

    expect(Object.keys(first).sort()).toEqual([
      "description",
      "id",
      "imageUrl",
      "name",
      "price",
      "salePrice",
      "stock",
    ]);
  });

  // หน้าร้านส่งราคาเข้า formatBaht(string) ตรง ๆ ถ้า API แปลงเป็นตัวเลขเมื่อไหร่ "190.00" จะกลายเป็น 190
  test("ราคาเป็นข้อความทศนิยม 2 ตำแหน่ง ราคาลดว่างได้", async () => {
    const body = await (await get("/api/products")).json();
    const mug = body.find((p: { name: string }) => p.name === "แก้วเซรามิก");
    const shirt = body.find((p: { name: string }) => p.name === "เสื้อยืด Hello World");

    expect(mug.price).toBe("190.00");
    expect(mug.salePrice).toBe("159.00");
    expect(shirt.salePrice).toBeNull();
  });
});

describe("GET /api/products/:id", () => {
  test("คืนสินค้าชิ้นที่ขอ", async () => {
    const res = await get(`/api/products/${seeded[0].id}`);

    expect(res.status).toBe(200);
    expect((await res.json()).name).toBe(seeded[0].name);
  });

  test("id ที่ไม่มีอยู่ตอบ 404 พร้อมข้อความ", async () => {
    const res = await get("/api/products/999999");

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "ไม่พบสินค้า" });
  });

  test("id ที่ไม่ใช่ตัวเลขตอบ 422", async () => {
    const res = await get("/api/products/abc");

    expect(res.status).toBe(422);
  });

  // ตัวเลขที่ไม่ใช่ id ที่เป็นไปได้ต้องถูกตีกลับที่ validation ไม่ใช่ไปพังที่ database เป็น 500
  test.each(["1.5", "0", "-1", "99999999999"])("id %s ตอบ 422", async (id) => {
    const res = await get(`/api/products/${id}`);

    expect(res.status).toBe(422);
  });
});

describe("db/index.ts", () => {
  test("ไม่มี DATABASE_URL แล้วบอกวิธีแก้เป็นภาษาไทย", () => {
    // รันใน process ใหม่ที่ cwd อยู่นอกโปรเจกต์ Bun จะได้ไม่โหลด .env / .env.test ให้เอง
    const entry = join(import.meta.dir, "..", "db", "index.ts");
    const result = Bun.spawnSync(["bun", "-e", `await import(${JSON.stringify(entry)})`], {
      cwd: tmpdir(),
      env: { PATH: process.env.PATH ?? "" },
    });
    const stderr = result.stderr.toString();

    expect(result.exitCode).not.toBe(0);
    expect(stderr).toContain("DATABASE_URL");
    expect(stderr).toContain(".env");
  });
});

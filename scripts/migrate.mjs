// Migrasi skema yang dijalankan otomatis sebelum `next build` (termasuk di Vercel),
// supaya kolom baru sudah ada di database sebelum kode baru live.
// Semua langkah idempoten: aman dijalankan di setiap build.
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // Tidak ada .env.local — biarkan.
  }
}

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.warn("[migrate] DATABASE_URL tidak ada, migrasi dilewati.");
  process.exit(0);
}

const sql = neon(url);

async function hasColumn(table, column) {
  const rows = await sql`
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = ${table} and column_name = ${column}
  `;
  return rows.length > 0;
}

// 0014: keterangan gambar utama artikel
await sql`ALTER TABLE "articles" ADD COLUMN IF NOT EXISTS "thumbnail_caption" text`;

// 0014: penanda notifikasi admin. Data lama dianggap sudah dibaca, hanya
// sekali saat kolom pertama kali dibuat.
for (const table of ["questions", "comments"]) {
  if (!(await hasColumn(table, "is_read"))) {
    await sql.query(
      `ALTER TABLE "${table}" ADD COLUMN "is_read" boolean DEFAULT false NOT NULL`
    );
    await sql.query(`UPDATE "${table}" SET "is_read" = true`);
    console.log(`[migrate] ${table}.is_read ditambahkan`);
  }
}

console.log("[migrate] skema sudah terbaru");

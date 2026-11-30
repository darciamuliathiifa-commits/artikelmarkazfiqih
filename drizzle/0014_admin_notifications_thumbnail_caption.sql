ALTER TABLE "articles" ADD COLUMN "thumbnail_caption" text;--> statement-breakpoint
ALTER TABLE "comments" ADD COLUMN "is_read" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "is_read" boolean DEFAULT false NOT NULL;--> statement-breakpoint
-- Data lama dianggap sudah dibaca supaya notifikasi hanya menghitung yang masuk setelah fitur ini aktif.
UPDATE "comments" SET "is_read" = true;--> statement-breakpoint
UPDATE "questions" SET "is_read" = true;

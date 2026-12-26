import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'
import { randomBytes } from 'crypto'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_testimonials_review_status" AS ENUM('pending', 'approved', 'rejected');
  CREATE TYPE "public"."enum_media_review_photo" AS ENUM('hidden', 'shown');
  CREATE TABLE "review_links" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"project_id" integer NOT NULL,
  	"token" varchar NOT NULL,
  	"enabled" boolean DEFAULT true NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  DROP INDEX "testimonials__status_idx";
  DROP INDEX "_testimonials_v_version_version__status_idx";
  DROP INDEX "_testimonials_v_latest_idx";
  -- Unfinished drafts could have blanks. They stay unpublished below.
  UPDATE "testimonials" SET "quote" = coalesce("quote", ''), "name" = coalesce("name", 'Unnamed') WHERE "quote" IS NULL OR "name" IS NULL;
  UPDATE "_testimonials_v" SET "version_quote" = coalesce("version_quote", ''), "version_name" = coalesce("version_name", 'Unnamed') WHERE "version_quote" IS NULL OR "version_name" IS NULL;
  ALTER TABLE "testimonials" ALTER COLUMN "quote" SET NOT NULL;
  ALTER TABLE "testimonials" ALTER COLUMN "name" SET NOT NULL;
  ALTER TABLE "_testimonials_v" ALTER COLUMN "version_quote" SET NOT NULL;
  ALTER TABLE "_testimonials_v" ALTER COLUMN "version_name" SET NOT NULL;
  ALTER TABLE "testimonials" ADD COLUMN "status" "enum_testimonials_review_status" DEFAULT 'pending' NOT NULL;
  ALTER TABLE "testimonials" ADD COLUMN "consent_at" timestamp(3) with time zone;
  ALTER TABLE "_testimonials_v" ADD COLUMN "version_status" "enum_testimonials_review_status" DEFAULT 'pending' NOT NULL;
  ALTER TABLE "_testimonials_v" ADD COLUMN "version_consent_at" timestamp(3) with time zone;
  ALTER TABLE "media" ADD COLUMN "review_photo" "enum_media_review_photo";
  ALTER TABLE "review_links" ADD CONSTRAINT "review_links_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "review_links_project_idx" ON "review_links" USING btree ("project_id");
  CREATE UNIQUE INDEX "review_links_token_idx" ON "review_links" USING btree ("token");
  CREATE INDEX "review_links_updated_at_idx" ON "review_links" USING btree ("updated_at");
  CREATE INDEX "review_links_created_at_idx" ON "review_links" USING btree ("created_at");
  CREATE INDEX "testimonials_status_idx" ON "testimonials" USING btree ("status");
  CREATE INDEX "_testimonials_v_version_version_status_idx" ON "_testimonials_v" USING btree ("version_status");
  -- What was published stays public, and drafts wait for approval.
  UPDATE "testimonials" SET "status" = 'approved' WHERE "_status" = 'published';
  UPDATE "_testimonials_v" SET "version_status" = 'approved' WHERE "version__status" = 'published';
  ALTER TABLE "testimonials" DROP COLUMN "_status";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version__status";
  ALTER TABLE "_testimonials_v" DROP COLUMN "latest";
  DROP TYPE "public"."enum_testimonials_status";
  DROP TYPE "public"."enum__testimonials_v_version_status";`)

  // Every project that already exists gets its review link.
  const { rows } = await db.execute(sql`SELECT "id" FROM "projects"`)
  for (const { id } of rows) {
    const token = randomBytes(24).toString('base64url')
    await db.execute(sql`INSERT INTO "review_links" ("project_id", "token", "enabled") VALUES (${id}, ${token}, true)`)
  }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_testimonials_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__testimonials_v_version_status" AS ENUM('draft', 'published');
  ALTER TABLE "review_links" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "review_links" CASCADE;
  DROP INDEX "testimonials_status_idx";
  DROP INDEX "_testimonials_v_version_version_status_idx";
  ALTER TABLE "testimonials" ALTER COLUMN "quote" DROP NOT NULL;
  ALTER TABLE "testimonials" ALTER COLUMN "name" DROP NOT NULL;
  ALTER TABLE "_testimonials_v" ALTER COLUMN "version_quote" DROP NOT NULL;
  ALTER TABLE "_testimonials_v" ALTER COLUMN "version_name" DROP NOT NULL;
  ALTER TABLE "testimonials" ADD COLUMN "_status" "enum_testimonials_status" DEFAULT 'draft';
  ALTER TABLE "_testimonials_v" ADD COLUMN "version__status" "enum__testimonials_v_version_status" DEFAULT 'draft';
  ALTER TABLE "_testimonials_v" ADD COLUMN "latest" boolean;
  CREATE INDEX "testimonials__status_idx" ON "testimonials" USING btree ("_status");
  CREATE INDEX "_testimonials_v_version_version__status_idx" ON "_testimonials_v" USING btree ("version__status");
  CREATE INDEX "_testimonials_v_latest_idx" ON "_testimonials_v" USING btree ("latest");
  UPDATE "testimonials" SET "_status" = 'published' WHERE "status" = 'approved';
  UPDATE "_testimonials_v" SET "version__status" = 'published' WHERE "version_status" = 'approved';
  UPDATE "_testimonials_v" v SET "latest" = (v."id" = (SELECT max(l."id") FROM "_testimonials_v" l WHERE l."parent_id" = v."parent_id"));
  ALTER TABLE "testimonials" DROP COLUMN "status";
  ALTER TABLE "testimonials" DROP COLUMN "consent_at";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version_status";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version_consent_at";
  ALTER TABLE "media" DROP COLUMN "review_photo";
  DROP TYPE "public"."enum_testimonials_review_status";
  DROP TYPE "public"."enum_media_review_photo";`)
}

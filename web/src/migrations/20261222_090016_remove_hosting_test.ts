import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "test_posts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_test_posts_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "test_posts" CASCADE;
  DROP TABLE "_test_posts_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_test_posts_fk";
  
  DROP INDEX "payload_locked_documents_rels_test_posts_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "test_posts_id";
  DROP TYPE "public"."enum_test_posts_status";
  DROP TYPE "public"."enum__test_posts_v_version_status";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_test_posts_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__test_posts_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "test_posts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"body" varchar,
  	"image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_test_posts_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_test_posts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_body" varchar,
  	"version_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__test_posts_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "test_posts_id" integer;
  ALTER TABLE "test_posts" ADD CONSTRAINT "test_posts_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_test_posts_v" ADD CONSTRAINT "_test_posts_v_parent_id_test_posts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."test_posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_test_posts_v" ADD CONSTRAINT "_test_posts_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "test_posts_slug_idx" ON "test_posts" USING btree ("slug");
  CREATE INDEX "test_posts_image_idx" ON "test_posts" USING btree ("image_id");
  CREATE INDEX "test_posts_updated_at_idx" ON "test_posts" USING btree ("updated_at");
  CREATE INDEX "test_posts_created_at_idx" ON "test_posts" USING btree ("created_at");
  CREATE INDEX "test_posts__status_idx" ON "test_posts" USING btree ("_status");
  CREATE INDEX "_test_posts_v_parent_idx" ON "_test_posts_v" USING btree ("parent_id");
  CREATE INDEX "_test_posts_v_version_version_slug_idx" ON "_test_posts_v" USING btree ("version_slug");
  CREATE INDEX "_test_posts_v_version_version_image_idx" ON "_test_posts_v" USING btree ("version_image_id");
  CREATE INDEX "_test_posts_v_version_version_updated_at_idx" ON "_test_posts_v" USING btree ("version_updated_at");
  CREATE INDEX "_test_posts_v_version_version_created_at_idx" ON "_test_posts_v" USING btree ("version_created_at");
  CREATE INDEX "_test_posts_v_version_version__status_idx" ON "_test_posts_v" USING btree ("version__status");
  CREATE INDEX "_test_posts_v_created_at_idx" ON "_test_posts_v" USING btree ("created_at");
  CREATE INDEX "_test_posts_v_updated_at_idx" ON "_test_posts_v" USING btree ("updated_at");
  CREATE INDEX "_test_posts_v_latest_idx" ON "_test_posts_v" USING btree ("latest");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_test_posts_fk" FOREIGN KEY ("test_posts_id") REFERENCES "public"."test_posts"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_test_posts_id_idx" ON "payload_locked_documents_rels" USING btree ("test_posts_id");`)
}

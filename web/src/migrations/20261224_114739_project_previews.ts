import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "previews" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"seconds" numeric,
  	"vertical" boolean DEFAULT false,
  	"prefix" varchar DEFAULT '',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  ALTER TABLE "projects" ADD COLUMN "preview_video_id" integer;
  ALTER TABLE "_projects_v" ADD COLUMN "version_preview_video_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "previews_id" integer;
  CREATE INDEX "previews_updated_at_idx" ON "previews" USING btree ("updated_at");
  CREATE INDEX "previews_created_at_idx" ON "previews" USING btree ("created_at");
  CREATE UNIQUE INDEX "previews_filename_idx" ON "previews" USING btree ("filename");
  ALTER TABLE "projects" ADD CONSTRAINT "projects_preview_video_id_previews_id_fk" FOREIGN KEY ("preview_video_id") REFERENCES "public"."previews"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_preview_video_id_previews_id_fk" FOREIGN KEY ("version_preview_video_id") REFERENCES "public"."previews"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_previews_fk" FOREIGN KEY ("previews_id") REFERENCES "public"."previews"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_preview_video_idx" ON "projects" USING btree ("preview_video_id");
  CREATE INDEX "_projects_v_version_version_preview_video_idx" ON "_projects_v" USING btree ("version_preview_video_id");
  CREATE INDEX "payload_locked_documents_rels_previews_id_idx" ON "payload_locked_documents_rels" USING btree ("previews_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "previews" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "previews" CASCADE;
  ALTER TABLE "projects" DROP CONSTRAINT "projects_preview_video_id_previews_id_fk";
  
  ALTER TABLE "_projects_v" DROP CONSTRAINT "_projects_v_version_preview_video_id_previews_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_previews_fk";
  
  DROP INDEX "projects_preview_video_idx";
  DROP INDEX "_projects_v_version_version_preview_video_idx";
  DROP INDEX "payload_locked_documents_rels_previews_id_idx";
  ALTER TABLE "projects" DROP COLUMN "preview_video_id";
  ALTER TABLE "_projects_v" DROP COLUMN "version_preview_video_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "previews_id";`)
}

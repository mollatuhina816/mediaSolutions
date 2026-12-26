import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_samples_service" AS ENUM('web-development', 'app-development', 'meta-ads', 'video-editing', 'studio');
  CREATE TABLE "samples" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"title" varchar NOT NULL,
  	"detail" varchar,
  	"whole" boolean DEFAULT false,
  	"service" "enum_samples_service" NOT NULL,
  	"shown" boolean DEFAULT true,
  	"seconds" numeric,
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
  	"focal_y" numeric,
  	"sizes_large_url" varchar,
  	"sizes_large_width" numeric,
  	"sizes_large_height" numeric,
  	"sizes_large_mime_type" varchar,
  	"sizes_large_filesize" numeric,
  	"sizes_large_filename" varchar
  );
  
  CREATE TABLE "samples_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "samples_id" integer;
  ALTER TABLE "samples_rels" ADD CONSTRAINT "samples_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."samples"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "samples_rels" ADD CONSTRAINT "samples_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "samples__order_idx" ON "samples" USING btree ("_order");
  CREATE INDEX "samples_service_idx" ON "samples" USING btree ("service");
  CREATE INDEX "samples_updated_at_idx" ON "samples" USING btree ("updated_at");
  CREATE INDEX "samples_created_at_idx" ON "samples" USING btree ("created_at");
  CREATE UNIQUE INDEX "samples_filename_idx" ON "samples" USING btree ("filename");
  CREATE INDEX "samples_sizes_large_sizes_large_filename_idx" ON "samples" USING btree ("sizes_large_filename");
  CREATE INDEX "samples_rels_order_idx" ON "samples_rels" USING btree ("order");
  CREATE INDEX "samples_rels_parent_idx" ON "samples_rels" USING btree ("parent_id");
  CREATE INDEX "samples_rels_path_idx" ON "samples_rels" USING btree ("path");
  CREATE INDEX "samples_rels_media_id_idx" ON "samples_rels" USING btree ("media_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_samples_fk" FOREIGN KEY ("samples_id") REFERENCES "public"."samples"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_samples_id_idx" ON "payload_locked_documents_rels" USING btree ("samples_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "samples" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "samples_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "samples" CASCADE;
  DROP TABLE "samples_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_samples_fk";
  
  DROP INDEX "payload_locked_documents_rels_samples_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "samples_id";
  DROP TYPE "public"."enum_samples_service";`)
}

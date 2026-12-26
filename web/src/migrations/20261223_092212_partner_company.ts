import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "settings" ADD COLUMN "partner_name" varchar;
  ALTER TABLE "settings" ADD COLUMN "partner_logo_id" integer;
  ALTER TABLE "settings" ADD CONSTRAINT "settings_partner_logo_id_media_id_fk" FOREIGN KEY ("partner_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "settings_partner_logo_idx" ON "settings" USING btree ("partner_logo_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "settings" DROP CONSTRAINT "settings_partner_logo_id_media_id_fk";
  
  DROP INDEX "settings_partner_logo_idx";
  ALTER TABLE "settings" DROP COLUMN "partner_name";
  ALTER TABLE "settings" DROP COLUMN "partner_logo_id";`)
}

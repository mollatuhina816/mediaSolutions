import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "testimonials" ADD COLUMN "featured" boolean DEFAULT false;
  ALTER TABLE "_testimonials_v" ADD COLUMN "version_featured" boolean DEFAULT false;
  -- Approved reviews were all on the homepage until now, so they stay there.
  UPDATE "testimonials" SET "featured" = true WHERE "status" = 'approved';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "testimonials" DROP COLUMN "featured";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version_featured";`)
}

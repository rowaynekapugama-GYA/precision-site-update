import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Enquiries: how the price list email to the visitor went; the website emails the price list
// by default (17 December 2026). Safe to run again.

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   DO $$ BEGIN
     CREATE TYPE "public"."enum_enquiries_patient_email_status" AS ENUM('sent', 'failed', 'not-sent', 'not-configured');
   EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "site_settings" ALTER COLUMN "price_list_delivery" SET DEFAULT 'website';
  ALTER TABLE "enquiries" ADD COLUMN IF NOT EXISTS "patient_email_status" "enum_enquiries_patient_email_status";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ALTER COLUMN "price_list_delivery" SET DEFAULT 'smileox';
  ALTER TABLE "enquiries" DROP COLUMN IF EXISTS "patient_email_status";
  DROP TYPE IF EXISTS "public"."enum_enquiries_patient_email_status";`)
}

-- AlterTable
ALTER TABLE "pets" ADD COLUMN "health_background" JSONB NOT NULL DEFAULT '{"conditions":[],"allergies":[],"currentMedications":[]}'::jsonb;

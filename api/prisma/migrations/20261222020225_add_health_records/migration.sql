-- CreateEnum
CREATE TYPE "HealthRecordType" AS ENUM ('VACCINE', 'DEWORMING', 'VET_VISIT');

-- CreateEnum
CREATE TYPE "VisitReason" AS ENUM ('GENERAL', 'FOLLOW_UP', 'SURGERY', 'URGENCY');

-- CreateTable
CREATE TABLE "health_records" (
    "id" TEXT NOT NULL,
    "pet_id" TEXT NOT NULL,
    "type" "HealthRecordType" NOT NULL,
    "title" TEXT NOT NULL,
    "visit_reason" "VisitReason",
    "dosage" TEXT,
    "applied_date" DATE NOT NULL,
    "next_due_date" DATE,
    "notes" TEXT,
    "attachment_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "health_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "health_records_pet_id_idx" ON "health_records"("pet_id");

-- CreateIndex
CREATE INDEX "health_records_pet_id_type_idx" ON "health_records"("pet_id", "type");

-- AddForeignKey
ALTER TABLE "health_records" ADD CONSTRAINT "health_records_pet_id_fkey" FOREIGN KEY ("pet_id") REFERENCES "pets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

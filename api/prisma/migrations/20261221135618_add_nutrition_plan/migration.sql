-- CreateEnum
CREATE TYPE "DietType" AS ENUM ('BALANCED', 'SOFT', 'LOW_CARB', 'SUPPLEMENT', 'OTHER');

-- CreateTable
CREATE TABLE "nutrition_plans" (
    "id" TEXT NOT NULL,
    "pet_id" TEXT NOT NULL,
    "diet_type" "DietType" NOT NULL,
    "food_description" TEXT NOT NULL,
    "portion_grams" INTEGER,
    "feeding_times" TEXT[],
    "reminder_active" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "nutrition_plans_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "nutrition_plans_pet_id_idx" ON "nutrition_plans"("pet_id");

-- AddForeignKey
ALTER TABLE "nutrition_plans" ADD CONSTRAINT "nutrition_plans_pet_id_fkey" FOREIGN KEY ("pet_id") REFERENCES "pets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

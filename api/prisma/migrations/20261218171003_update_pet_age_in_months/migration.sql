/*
  Warnings:

  - You are about to drop the column `age` on the `pets` table. All the data in the column will be lost.
  - You are about to drop the column `birth_date` on the `pets` table. All the data in the column will be lost.
  - Added the required column `age_in_months` to the `pets` table without a default value. This is not possible if the table is not empty.
  - Made the column `breed` on table `pets` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "pets" DROP COLUMN "age",
DROP COLUMN "birth_date",
ADD COLUMN     "age_in_months" INTEGER NOT NULL,
ALTER COLUMN "breed" SET NOT NULL;

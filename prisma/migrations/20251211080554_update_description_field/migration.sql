/*
  Warnings:

  - You are about to drop the column `competition_description` on the `proposals` table. All the data in the column will be lost.
  - You are about to drop the column `tech_talk_description` on the `proposals` table. All the data in the column will be lost.
  - You are about to drop the column `workshop_description` on the `proposals` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "proposals" DROP COLUMN "competition_description",
DROP COLUMN "tech_talk_description",
DROP COLUMN "workshop_description",
ADD COLUMN     "description" TEXT;

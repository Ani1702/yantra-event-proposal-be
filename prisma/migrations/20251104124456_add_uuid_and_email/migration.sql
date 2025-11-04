/*
  Warnings:

  - The primary key for the `proposals` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - Added the required column `submitted_by` to the `proposals` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "proposals" DROP CONSTRAINT "proposals_pkey",
ADD COLUMN     "submitted_by" TEXT NOT NULL,
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "id" SET DATA TYPE TEXT,
ALTER COLUMN "duration" SET DATA TYPE TEXT,
ADD CONSTRAINT "proposals_pkey" PRIMARY KEY ("id");
DROP SEQUENCE "proposals_id_seq";

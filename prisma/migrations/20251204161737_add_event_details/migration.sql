/*
  Warnings:

  - Added the required column `event_end_date` to the `proposals` table without a default value. This is not possible if the table is not empty.
  - Added the required column `event_end_time` to the `proposals` table without a default value. This is not possible if the table is not empty.
  - Added the required column `event_start_date` to the `proposals` table without a default value. This is not possible if the table is not empty.
  - Added the required column `event_start_time` to the `proposals` table without a default value. This is not possible if the table is not empty.
  - Added the required column `expected_sponsorship` to the `proposals` table without a default value. This is not possible if the table is not empty.
  - Added the required column `poc_contact` to the `proposals` table without a default value. This is not possible if the table is not empty.
  - Added the required column `poc_name` to the `proposals` table without a default value. This is not possible if the table is not empty.
  - Added the required column `poc_registration_number` to the `proposals` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "proposals" ADD COLUMN     "collaborating_cc" TEXT,
ADD COLUMN     "event_end_date" TEXT NOT NULL,
ADD COLUMN     "event_end_time" TEXT NOT NULL,
ADD COLUMN     "event_start_date" TEXT NOT NULL,
ADD COLUMN     "event_start_time" TEXT NOT NULL,
ADD COLUMN     "expected_prize_money" INTEGER,
ADD COLUMN     "expected_sponsorship" INTEGER NOT NULL,
ADD COLUMN     "is_overnight" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "poc_contact" TEXT NOT NULL,
ADD COLUMN     "poc_name" TEXT NOT NULL,
ADD COLUMN     "poc_registration_number" TEXT NOT NULL;

/*
  Warnings:

  - The values [competition,ted_talk] on the enum `EventType` will be removed. If these variants are still used in the database, this will fail.
  - Added the required column `preferred_venue` to the `proposals` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "EventType_new" AS ENUM ('tech_competition', 'hackathon', 'workshop', 'tech_talk');
ALTER TABLE "proposals" ALTER COLUMN "type" TYPE "EventType_new" USING ("type"::text::"EventType_new");
ALTER TYPE "EventType" RENAME TO "EventType_old";
ALTER TYPE "EventType_new" RENAME TO "EventType";
DROP TYPE "EventType_old";
COMMIT;

-- AlterTable
ALTER TABLE "proposals" ADD COLUMN     "competition_description" TEXT,
ADD COLUMN     "competition_rules" TEXT,
ADD COLUMN     "competition_structure" TEXT,
ADD COLUMN     "eligibility_first_year" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "eligibility_fourth_year" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "eligibility_second_year" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "eligibility_third_year" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "faqs" TEXT,
ADD COLUMN     "judgement_criteria" TEXT,
ADD COLUMN     "preferred_venue" TEXT NOT NULL,
ADD COLUMN     "speaker_name" TEXT,
ADD COLUMN     "team_size" TEXT,
ADD COLUMN     "tech_talk_description" TEXT,
ADD COLUMN     "workshop_description" TEXT,
ADD COLUMN     "workshop_outcome" TEXT,
ADD COLUMN     "workshop_type" TEXT;

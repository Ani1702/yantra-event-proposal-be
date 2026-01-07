-- CreateEnum
CREATE TYPE "ProposalStatus" AS ENUM ('pending', 'approved', 'rejected', 'under_consideration');

-- AlterTable
ALTER TABLE "proposals" ADD COLUMN     "status" "ProposalStatus" NOT NULL DEFAULT 'pending';

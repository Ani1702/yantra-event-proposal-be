-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('competition', 'hackathon', 'workshop', 'ted_talk');

-- CreateTable
CREATE TABLE "proposals" (
    "id" SERIAL NOT NULL,
    "cc_name" TEXT NOT NULL,
    "type" "EventType" NOT NULL,
    "event_title" TEXT NOT NULL,
    "event_proposal" TEXT NOT NULL,
    "expected_capacity" INTEGER NOT NULL,
    "duration" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "proposals_pkey" PRIMARY KEY ("id")
);

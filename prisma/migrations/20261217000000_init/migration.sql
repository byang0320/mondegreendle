-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "questions" (
    "id" TEXT NOT NULL,
    "song_title" TEXT NOT NULL,
    "artist" TEXT NOT NULL,
    "youtube_video_id" TEXT,
    "start_seconds" DOUBLE PRECISION NOT NULL,
    "end_seconds" DOUBLE PRECISION,
    "correct_lyric" TEXT NOT NULL,
    "misheard_lyric" TEXT NOT NULL,
    "fair_use_argument" TEXT NOT NULL,
    "fun_fact" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "questions_pkey" PRIMARY KEY ("id")
);

import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { shuffleQuestions } from "@/lib/game/run";
import { listPlayerQuestions } from "@/lib/questions/repository";
import { Game } from "./components/game";

async function LoadGame() {
  await connection();
  const questions = await listPlayerQuestions().catch(() => null);

  if (questions === null) {
    return (
      <section className="question-card">
        <h2>Question bank unavailable</h2>
        <p>Refresh to try again.</p>
      </section>
    );
  }

  if (questions.length === 0) {
    return (
      <section className="question-card">
        <h2>No questions available</h2>
        <p>Check back when a question has been added.</p>
      </section>
    );
  }

  return <Game initialQuestions={shuffleQuestions(questions)} />;
}

export default function Home() {
  return (
    <>
      <Link href="/admin" className="corner-button">
        Admin
      </Link>
      <main className="page game-page">
        <header className="page-header">
          <h1>Mondegreendle</h1>
          <p>
            Listen to a song clip and guess what the singer actually said.
          </p>
        </header>

        <Suspense fallback={<p role="status">Loading the question bank…</p>}>
          <LoadGame />
        </Suspense>
      </main>
    </>
  );
}

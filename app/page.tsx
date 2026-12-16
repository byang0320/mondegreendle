import { connection } from "next/server";
import { Suspense } from "react";
import { shuffleQuestions } from "@/lib/game/run";
import { listPublishedQuestions } from "@/lib/questions/repository";
import { Game } from "./components/game";

async function LoadGame() {
  await connection();
  const questions = await listPublishedQuestions();

  if (questions.length === 0) {
    return (
      <section className="question-card">
        <h2>No questions available</h2>
        <p>Check back when a question has been published.</p>
      </section>
    );
  }

  return <Game initialQuestions={shuffleQuestions(questions)} />;
}

export default function Home() {
  return (
    <main className="page">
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
  );
}

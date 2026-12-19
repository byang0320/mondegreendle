import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { shuffleQuestions } from "@/lib/game/run";
import { listPlayerQuestions } from "@/lib/questions/repository";
import { Game } from "./components/game";
import { HowToPlay } from "./components/how-to-play";

async function LoadGame() {
  await connection();
  const questions = await listPlayerQuestions().catch(() => null);

  if (questions === null) {
    return (
      <section className="question-card game-end">
        <span className="record-mark" aria-hidden="true" />
        <h2>Question Bank Unavailable</h2>
        <p>Refresh to try again.</p>
      </section>
    );
  }

  if (questions.length === 0) {
    return (
      <section className="question-card game-end">
        <span className="record-mark" aria-hidden="true" />
        <h2>No Questions Available</h2>
        <p>Check back when a question has been added.</p>
      </section>
    );
  }

  return <Game initialQuestions={shuffleQuestions(questions)} />;
}

export default function Home() {
  return (
    <>
      <HowToPlay />
      <Link href="/admin" className="page-shortcut admin-shortcut">
        Admin <span aria-hidden="true">↗</span>
      </Link>
      <div className="site-shell home-shell">
        <div className="game-scroll">
          <main className="page game-page" tabIndex={0}>
            <header className="game-masthead">
              <h1>Monde<em>green</em>dle</h1>
              <p className="game-intro">Listen to the clip. Guess the real lyric.</p>
            </header>

            <Suspense fallback={
              <div className="question-card game-end">
                <span className="record-mark" aria-hidden="true" />
                <p role="status">Loading the question bank…</p>
              </div>
            }>
              <LoadGame />
            </Suspense>
          </main>
          <footer className="site-footer">A final project for Law, Technology, and Culture at Yale University, made by Brandon Yang and Robert DeForest</footer>
        </div>
      </div>
    </>
  );
}

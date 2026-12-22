"use client";

import { useRef } from "react";
import { startingLives } from "@/lib/game/run";

export function HowToPlay() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  async function closeInstructions() {
    const dialog = dialogRef.current;
    if (!dialog?.open || dialog.hasAttribute("data-closing")) return;

    dialog.dataset.closing = "";
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length) await Promise.allSettled(animations.map((animation) => animation.finished));

    dialog.close();
    delete dialog.dataset.closing;
  }

  return (
    <>
      <button
        type="button"
        className="page-shortcut help-shortcut"
        onClick={() => dialogRef.current?.showModal()}
      >
        <span className="help-mark" aria-hidden="true">?</span> How to Play
      </button>
      <dialog
        ref={dialogRef}
        className="question-card help-dialog"
        aria-labelledby="help-heading"
        onCancel={(event) => {
          event.preventDefault();
          void closeInstructions();
        }}
      >
        <button type="button" className="help-close" aria-label="Close instructions" onClick={closeInstructions}>×</button>
        <h2 id="help-heading">How to Play</h2>
        <p>A <strong>mondegreen</strong> is a misheard lyric. Can you hear what the singer really said?</p>
        <ol>
          <li><strong>Listen</strong> to the clip.</li>
          <li><strong>Guess</strong> the actual lyric you think is being sung (not the mondegreen).</li>
          <li><strong>Read</strong> interesting legal history and a fun fact about the song you just listened to.</li>
          <li><strong>Keep going.</strong> A wrong guess costs a life. You start with {startingLives}.</li>
          <li><strong>Finish</strong> when you run out of lives, or when you exhaust all questions in the bank.</li>
        </ol>
        <button type="button" className="game-button" onClick={closeInstructions}>Got it</button>
      </dialog>
    </>
  );
}

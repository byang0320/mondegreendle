"use client";

import { useEffect, useRef, useState } from "react";
import { loadYouTubeApi, youtubeEmbedUrl, type YouTubePlayer } from "@/lib/video/youtube";

type YouTubeClipProps = {
  videoId: string;
  title: string;
  startSeconds: number;
  endSeconds?: number;
};

type Playback = "loading" | "ready" | "playing" | "paused" | "buffering" | "ended" | "error";

// State codes emitted by the YouTube IFrame Player API.
const playerStates: Partial<Record<number, Playback>> = {
  0: "ended",
  1: "playing",
  2: "paused",
  3: "buffering",
};

export function YouTubeClip({ videoId, title, startSeconds, endSeconds }: YouTubeClipProps) {
  const [playback, setPlayback] = useState<Playback>("loading");
  const [playbackBlocked, setPlaybackBlocked] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const playerRef = useRef<YouTubePlayer>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let player: YouTubePlayer | undefined;
    let timeout: number | undefined;
    let endCheck: number | undefined;
    let clipEnded = false;
    const clip = { videoId, startSeconds, endSeconds };

    function showError() {
      window.clearTimeout(timeout);
      window.clearInterval(endCheck);
      if (!disposed) setPlayback("error");
    }

    function finishClip(target: YouTubePlayer, pause: boolean) {
      if (clipEnded) return;
      clipEnded = true;
      window.clearInterval(endCheck);
      setPlayback("ended");
      if (pause) target.pauseVideo();
      target.cueVideoById(clip);
    }

    loadYouTubeApi().then((api) => {
      if (disposed) return;

      // YouTube owns this frame and removes it when its player is destroyed.
      const iframe = document.createElement("iframe");
      iframe.title = `${title} — YouTube Clip`;
      iframe.src = youtubeEmbedUrl(clip, window.location.origin);
      iframe.allow = "autoplay; encrypted-media; picture-in-picture";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      container.append(iframe);

      timeout = window.setTimeout(showError, 12_000);
      player = new api.Player(iframe, {
        events: {
          onReady({ target }) {
            if (disposed) return;
            window.clearTimeout(timeout);
            playerRef.current = target;
            target.cueVideoById(clip);
            setPlayback("ready");
          },
          onStateChange({ data, target }) {
            const state = playerStates[data];
            if (disposed || !state) return;
            if (state === "ended") {
              finishClip(target, false);
              return;
            }
            window.clearInterval(endCheck);
            if (state === "playing") {
              clipEnded = false;
              setPlaybackBlocked(false);
              if (endSeconds !== undefined) {
                // Keep the clip bounded even if YouTube drops its end time after a replay.
                endCheck = window.setInterval(() => {
                  if (target.getCurrentTime() >= endSeconds) finishClip(target, true);
                }, 100);
              }
            }
            if (!clipEnded) setPlayback(state);
          },
          onError: showError,
          onAutoplayBlocked() {
            if (disposed) return;
            setPlaybackBlocked(true);
            setPlayback("ready");
          },
        },
      });
    }).catch(showError);

    return () => {
      disposed = true;
      window.clearTimeout(timeout);
      window.clearInterval(endCheck);
      playerRef.current = null;
      player?.destroy();
      container.replaceChildren();
    };
  }, [attempt, videoId, title, startSeconds, endSeconds]);

  const active = playback === "playing" || playback === "buffering";
  const canTogglePlayback = playback === "ready" || active || playback === "paused";
  const canReplay = active || playback === "paused" || playback === "ended";

  function replay() {
    playerRef.current?.loadVideoById({ videoId, startSeconds, endSeconds });
  }

  function togglePlayback() {
    if (active) playerRef.current?.pauseVideo();
    else playerRef.current?.playVideo();
  }

  function retry() {
    setPlayback("loading");
    setPlaybackBlocked(false);
    setAttempt((previous) => previous + 1);
  }

  return (
    <div className="youtube-clip" data-playback={playback}>
      <div className="clip-stage">
        <div className="youtube-frame" ref={containerRef} />
        {(playback === "loading" || playback === "error") && (
          <div className="clip-sleeve">
            <span className="clip-record" aria-hidden="true" />
            <p role="status">
              {playback === "loading" ? "Loading the YouTube clip…" : (
                <>
                  The embedded clip is unavailable.
                  <br />
                  Click the button below to open the video in a new tab.
                </>
              )}
            </p>
          </div>
        )}
      </div>
      <div className="clip-controls">
        <button
          type="button"
          className="game-button"
          onClick={togglePlayback}
          disabled={!canTogglePlayback}
        >
          <span className={active ? "pause-icon" : "play-icon"} aria-hidden="true" />
          {active ? "Pause Clip" : "Play Clip"}
        </button>
        <button
          type="button"
          className="game-button button-secondary"
          onClick={replay}
          disabled={!canReplay}
        >
          <span className="replay-icon" aria-hidden="true">↻</span> Replay Clip
        </button>
      </div>
      {playbackBlocked && <p role="status">Press play inside the video to start the clip.</p>}
      {playback === "error" && (
        <div className="clip-recovery">
          <button type="button" className="game-button button-secondary" onClick={retry}>Retry Clip</button>
          <a
            className="game-button"
            href={`https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&t=${Math.floor(startSeconds)}s`}
            target="_blank"
            rel="noopener"
          >
            Open on YouTube <span aria-hidden="true">↗</span>
          </a>
        </div>
      )}
    </div>
  );
}

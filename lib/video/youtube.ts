type VideoClip = {
  videoId: string;
  startSeconds: number;
  endSeconds?: number;
};

export type YouTubePlayer = {
  playVideo(): void;
  pauseVideo(): void;
  getCurrentTime(): number;
  loadVideoById(clip: VideoClip): void;
  cueVideoById(clip: VideoClip): void;
  destroy(): void;
};

type PlayerEvent = { target: YouTubePlayer };

type YouTubeApi = {
  Player: new (iframe: HTMLIFrameElement, options: {
    events: {
      onReady(event: PlayerEvent): void;
      onStateChange(event: PlayerEvent & { data: number }): void;
      onError(): void;
      onAutoplayBlocked(): void;
    };
  }) => YouTubePlayer;
};

declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let loadingApi: Promise<YouTubeApi> | undefined;

export function loadYouTubeApi(): Promise<YouTubeApi> {
  if (window.YT?.Player) return Promise.resolve(window.YT);

  loadingApi ??= new Promise<YouTubeApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    const previousReady = window.onYouTubeIframeAPIReady;
    const timeout = window.setTimeout(fail, 12_000);

    function cleanUp() {
      window.clearTimeout(timeout);
      script.onerror = null;
      window.onYouTubeIframeAPIReady = previousReady;
    }

    function fail() {
      cleanUp();
      script.remove();
      reject(new Error("YouTube's player API did not load."));
    }

    window.onYouTubeIframeAPIReady = () => {
      if (window.YT?.Player) {
        cleanUp();
        resolve(window.YT);
      }
      previousReady?.();
    };

    script.onerror = fail;
    document.head.append(script);
  }).catch((error: unknown) => {
    loadingApi = undefined;
    throw error;
  });

  return loadingApi;
}

export function youtubeEmbedUrl(clip: VideoClip, origin: string): string {
  const url = new URL(`https://www.youtube-nocookie.com/embed/${encodeURIComponent(clip.videoId)}`);
  url.search = new URLSearchParams({
    enablejsapi: "1",
    origin,
    autoplay: "0",
    playsinline: "1",
    controls: "0",
    // Best-effort captions-off value for YouTube embeds.
    cc_load_policy: "3",
    disablekb: "1",
    rel: "0",
    start: String(Math.floor(clip.startSeconds)),
  }).toString();
  if (clip.endSeconds !== undefined) {
    url.searchParams.set("end", String(Math.ceil(clip.endSeconds)));
  }
  return url.toString();
}

export type Question = {
  id: string;
  songTitle: string;
  artist: string;
  youtubeVideoId: string | null;
  startSeconds: number;
  endSeconds?: number;
  correctLyric: string;
  misheardLyric: string;
  explanation: string;
  trivia: string;
  difficulty?: "easy" | "medium" | "hard";
  status: "draft" | "published";
};

export type PlayerQuestion = Pick<
  Question,
  "id" | "songTitle" | "artist" | "youtubeVideoId" | "startSeconds" | "endSeconds"
>;

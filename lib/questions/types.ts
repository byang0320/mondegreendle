export type Question = {
  id: string;
  songTitle: string;
  artist: string;
  youtubeVideoId: string | null;
  startSeconds: number;
  endSeconds?: number;
  correctLyric: string;
  misheardLyric: string;
  fairUseArgument: string;
  funFact: string;
};

export type QuestionReveal = Pick<Question, "correctLyric" | "misheardLyric" | "fairUseArgument" | "funFact">;

export type PlayerQuestion = Pick<
  Question,
  "id" | "songTitle" | "artist" | "youtubeVideoId" | "startSeconds" | "endSeconds"
>;

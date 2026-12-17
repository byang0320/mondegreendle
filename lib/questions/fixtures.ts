import "server-only";

import type { Question } from "./types";

// Demo clips. The IDs and timestamps refer to the linked recordings, not other versions of each song.
export const placeholderQuestions: readonly Question[] = [
  {
    id: "purple-haze",
    songTitle: "Purple Haze",
    artist: "Vulpine (Jimi Hendrix cover)",
    youtubeVideoId: "YEwuZqhO7ro",
    startSeconds: 30,
    endSeconds: 72,
    correctLyric: "’Scuse me while I kiss the sky",
    misheardLyric: "’Scuse me while I kiss this guy",
    fairUseArgument: "For class discussion, consider what the guessing exercise adds to this cover performance. The reveal gives listeners two ways to divide the sounds at the end of the line.\n\nCompare the selected clip with a shorter excerpt containing only the ambiguous phrase. What would students lose if they heard less of the performance?",
    funFact: "The song opened the original U.S. release of the band’s debut album, Are You Experienced.",
  },
  {
    id: "star-spangled-banner",
    songTitle: "The Star-Spangled Banner",
    artist: "The U.S. Army Chorus",
    youtubeVideoId: "wQkTmoPuEXA",
    startSeconds: 10,
    endSeconds: 14,
    correctLyric: "By the dawn’s early light",
    misheardLyric: "By the donzerly light",
    fairUseArgument: "For class discussion, consider why the activity uses this recorded performance to illustrate how ‘dawn’s early’ can sound like a single word. What can students hear in the clip that a transcript alone would leave out?",
    funFact: "In Ramona the Pest, Ramona imagines that a ‘dawnzer’ is a kind of lamp.",
  },
  {
    id: "silent-night",
    songTitle: "Silent Night",
    artist: "Choir of King’s College, Cambridge",
    youtubeVideoId: "POcDlbYiF9c",
    startSeconds: 16,
    endSeconds: 43,
    correctLyric: "Round yon virgin, mother and child",
    misheardLyric: "Round John Virgin, mother and child",
    fairUseArgument: "For class discussion, focus on the choice to use a choir recording to demonstrate the ‘yon’ and ‘John’ mishearing. How does hearing this particular performance contribute to the comparison, and how much of it does the exercise need?",
    funFact: "The carol was first performed on Christmas Eve in 1818 in Oberndorf, Austria.",
  },
  {
    id: "auld-lang-syne",
    songTitle: "Auld Lang Syne",
    artist: "Choral Scholars of University College Dublin",
    youtubeVideoId: "W_6Vs8pADrQ",
    startSeconds: 0,
    endSeconds: 22,
    correctLyric: "Should old acquaintance be forgot",
    misheardLyric: "Should all acquaintance be forgot",
    fairUseArgument: "For class discussion, compare watching the performance on its own with hearing the excerpt as part of a guessing exercise. What does the reveal about ‘old’ and ‘all’ add, and could a shorter clip serve the same purpose?",
    funFact: "The Scots title refers to times long past. The song is a New Year’s tradition in Scotland and beyond.",
  },
];

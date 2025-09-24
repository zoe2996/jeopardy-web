export type Clue = {
  value: number;
  question: string;
  answer: string;
  revealed?: boolean;
  isDailyDouble?: boolean;
};

export type Category = {
  title: string;
  clues: Clue[];
};

export type GameData = {
  round: "Jeopardy" | "Double Jeopardy" | "Final Jeopardy";
  categories: Category[];
};

export type Team = {
  id: string;
  name: string;
  score: number;
};

export type GameState = {
  data: GameData;
  teams: Team[];
  selected?: { categoryIndex: number; clueIndex: number } | null;
  showQuestion: boolean;
  showAnswer: boolean;
};


Jeopardy-style game built with Next.js (App Router), TypeScript, and Mantine.

## Getting Started

1) Install dependencies
```bash
cd webapp
npm install
```

2) Run the dev server
```bash
npm run dev
```

3) Open `http://localhost:3000` and click "Enter Jeopardy Game".

## Editing Questions

All categories and clues live in `src/data/questions.json` in this format:

```json
{
  "round": "Jeopardy",
  "categories": [
    {
      "title": "Science",
      "clues": [
        { "value": 200, "question": "...", "answer": "..." }
      ]
    }
  ]
}
```

- Exactly 6 categories are displayed by default; you can add or rename them.
- Each category supports 5 clues with values like 200, 400, 600, 800, 1000.

## Gameplay Controls

- Board tiles open a modal showing the clue value and question.
- Control panel (right side) lets you:
  - Add teams
  - Adjust scores by a delta amount
  - Show Answer, then Close Clue to mark it used
- State persists in session storage until the tab is closed.

## Styling

Mantine is initialized in `src/app/layout.tsx` with a dark color scheme and Jeopardy-like colors on the board.

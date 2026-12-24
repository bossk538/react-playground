# react-playground

A collection of interactive React and TypeScript projects, built with Vite and served from a single app. It includes games, simulations, audio and music tools, and a small component library.

> **Work in progress.** Everything here is an ongoing experiment, so expect unfinished features and rough edges.

## Projects

| Project | Route | What it does |
|---|---|---|
| MusicXML Player | `/music-xml-player` | Displays and plays MusicXML scores. Includes tools for building 12-tone rows, transforming them (transpose, invert, reverse, M5/M7), and turning them into scores. |
| Cellular Automata | `/cellular-automata` | Runs Conway's Game of Life and other automata, with configurable grids, neighborhoods, and colors. Can use an image as the starting state. |
| Sound Generator | `/sound-generator` | Generates sine tones with adjustable frequency, volume, and stereo pan. |
| 2048 | `/2048` | The sliding-tile game, with a saved game and best score. Saving needs the backend described below. |
| Tic-tac-toe II | `/tic-tac-toe2` | Tic-tac-toe for four players on a 5×4 board. |
| Asteroids | `/asteroids` | An animation of randomly shaped, drifting asteroids. |
| Liquid Glass | `/liquid-glass` | A glass-style interface experiment with a tree view. |
| Canvas | `/canvas` | A canvas animation and video experiment. |
| Button Demo | `/button-demo` | Shows the button component across brands, sizes, and light and dark modes. |
| Simulate Purchase | `/banking-cc-app-purchase` | A simulated purchase form for [banking-cc-app](https://github.com/bossk538/banking-cc-app). |

## Getting started

You'll need Node.js 22 or later.

```bash
git clone https://github.com/bossk538/react-playground.git
cd react-playground
npm install
npm run dev
```

Then open http://localhost:5173.

### Backend for 2048

2048 saves its game state and best score through [flask-project](https://github.com/bossk538/flask-project), a Flask API backed by MongoDB. The game expects it at `http://localhost:5000`.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm start` | Start the development server and make it available on your network |
| `npm run build` | Type-check and build for production |
| `npm test` | Run the unit tests |
| `npm run storybook` | Browse the components in Storybook on port 6006 |
| `npm run lint` | Run ESLint |

## Project structure

```
src/
├── 2048/         # React version of 2048
├── components/   # Shared components and their Storybook stories
├── pages/        # One folder per project
├── theme/        # Theme provider
└── tokens/       # Design tokens for brands and light/dark modes
```

## Credits

2048 is based on the [original game](https://github.com/gabrielecirulli/2048) by Gabriele Cirulli, used under the [MIT License](src/pages/2048/LICENSE.txt).

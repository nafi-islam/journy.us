# 🗺️ journy.us

journy is an interactive geography game built with [Svelte](https://svelte.dev/) and [Skeleton](https://www.skeleton.dev/). The inspiration came from when I realized, I'm terrible at playing [travle](https://www.travle.earth/usa). The game challenges players to journey from a start state to a target state by guessing neighboring states within a limited number of guesses.

Try the game [here](https://www.journy.us/)!

![journy's hand-drawn map of the United States with a route between two states](static/link-preview.png)

## ⭐️ Features

- **Daily Challenge**: A new puzzle every day at your local midnight, the same one for everyone
- **The Twist**: Finish the daily to unlock a harder second puzzle, with a closed state or a stop to make
- **Practice Mode**: Unlimited puzzles on the whole map or one region (northeast, midwest, south, or west)
- **Notebook Map**: A hand-drawn US map that only reveals the start, the target, and the states you guess in the daily and the twist
- **Postcards**: Every game ends with your route drawn on the map and a postcard with a sourced fact about a state
- **Hints**: One 💡 a day sketches two unnamed states on the map, but only one of them helps. Unlimited in practice
- **Guess Guide**: Visual cues (🟩🟧🟥) to show if a guess is on a shortest path
- **Auto-Complete Guessing**: Suggests valid US states as you type
- **Statistics**: Games played, win rate, streaks, and guess distribution, kept separately for the daily and the twist
- **Animated Win Effect**: Celebrate a win with confetti
- **Share**: Share your daily or twist result with friends for friendly competition
- **Dark & Light Mode**: Switch between dark and light themes
- **Responsive Design**: Fully optimized for desktop and mobile

## 🧭 How It Works

The map is a graph: each of the lower 48 states is a node, and two states are connected when they share a border line (corners don't count). A breadth-first search finds the shortest route between the start and target states. The shortest route sets the par, and you get par + 3 guesses. Daily puzzles are generated from the date with a seeded shuffle, so they never run out and every player gets the same one.

The twist is picked from the date too, and takes turns between two rules:

- **Detour**: one state on every shortest route is closed, so you have to find a longer way around
- **Scenic Route**: your route also has to reach a stop that is out of the way

There are no accounts and no backend. Your progress and statistics are saved in your browser.

## 🛠 Tech Stack

- **Frontend**: Svelte 5, SvelteKit 3, Skeleton 5, Tailwind CSS 4
- **Game Engine**: plain TypeScript in `src/lib/engine` (graph, BFS, rules, daily and twist generators, hints, regions, stats)
- **Map**: pre-built, hand-drawn SVG paths (projected once with d3-geo from us-atlas)
- **State Management**: Svelte runes
- **Testing**: Vitest (unit) and Playwright (browser)
- **Build & Hosting**: Vite, prerendered static site on Vercel

## 🏗 Installation & Setup

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v22.17 or later)
- [npm](https://www.npmjs.com/)
- [Google Chrome](https://www.google.com/chrome/), plus `npx playwright install webkit firefox` (for the browser tests)

### Clone the Repository

```sh
git clone https://github.com/nafi-islam/journy.us.git
cd journy.us
```

### Install Dependencies

```sh
npm install
```

### Run the Development Server

```sh
npm run dev
```

Then open `http://localhost:5173/` in your browser.

### Run the Tests

```sh
npm test               # unit tests, then browser tests
npm run test:unit      # unit tests only
```

### Preview Upcoming Puzzles (Spoilers!)

```sh
npm run puzzles -- --from 2027-01-01 --days 7
```

### Build for Production

```sh
npm run build
```

## 🔥 Contributing

I'm all for contributions! Feel free to fork the repo, create a new branch, and submit a pull request. Read [`CONTRIBUTING.md`](CONTRIBUTING.md) first (it includes the rules for AI-assisted work), then [`CLAUDE.md`](CLAUDE.md): it explains how the game works, the project structure, and the conventions. The plan and the spec of every v3 feature are in [`specs/v3`](specs/v3/README.md). The game logic lives in `src/lib/engine` and the user interface in `src/lib/components`.

1. Fork the repo
2. Create a new branch (`git checkout -b feature-branch`)
3. Commit your changes (`git commit -m 'feat: add new feature'`)
4. Push to the branch (`git push origin feature-branch`)
5. Create a pull request

---

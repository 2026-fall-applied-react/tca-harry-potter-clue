import "./App.css";
import { HashRouter, Routes, Route } from "react-router";
import { APP_TITLE, Home } from "./Home.tsx";
import { Setup } from "./Setup.tsx";
import { Play } from "./Play.tsx";
import {
  getDurationsByPlayerCount,
  getGeneralFacts,
  getLeaderboard,
  getPreviousPlayers,
  getWinStreaks,
  type GamePlayer,
  type GameResult,
} from "./GameResults.ts";
import { useState, useEffect } from "react";
import localforage from "localforage";
import logo from "./assets/logo.png";

const dummyGameResults: GameResult[] = [
  {
    winner: "Leona",
    players: [
      {
        player: "Leona",
        character: "Harry Potter",
      },
      {
        player: "Zac",
        character: "Ron Weasley",
      },
      {
        player: "Annali",
        character: "Luna Lovegood",
      },
    ],
    start: "2026-10-03T22:57:36.195Z",
    end: "2026-10-03T23:07:36.195Z",
    mystery: [
      {
        who: ["Draco Malfoy"],
        what: ["Petrificus Totalus"],
        where: ["Defense Against the Dark Arts"],
      },
    ],
  },
  {
    winner: "Zac",
    players: [
      {
        player: "Leona",
        character: "Harry Potter",
      },
      {
        player: "Zac",
        character: "Hermione Granger",
      },
      {
        player: "Annali",
        character: "Luna Lovegood",
      },
    ],
    start: "2026-10-03T22:57:36.195Z",
    end: "2026-10-03T23:07:36.195Z",
    mystery: [
      {
        who: ["Dolores Umbridge"],
        what: ["Mandrake"],
        where: ["Owlery"],
      },
    ],
  },
  {
    winner: "Leona",
    players: [
      {
        player: "Leona",
        character: "Harry Potter",
      },
      {
        player: "Zac",
        character: "Neville Longbottom",
      },
      {
        player: "Annali",
        character: "Luna Lovegood",
      },
    ],
    start: "2026-10-03T22:57:36.195Z",
    end: "2026-10-03T23:07:36.195Z",
    mystery: [
      {
        who: ["Lucius Malfoy"],
        what: ["Vanishing Cabinet"],
        where: ["Great Hall"],
      },
    ],
  },
];

const DEFAULT_THEME = "gryffindor-light";
const OTHER_THEME = "slytherin-dark";

// Shared SVG props; currentColor lets the circle styles control icon color
const iconProps = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

const SunIcon = ({ className }: { className: string }) => (
  <svg {...iconProps} className={className}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
  </svg>
);

const MoonIcon = ({ className }: { className: string }) => (
  <svg {...iconProps} className={className}>
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
  </svg>
);

const App = () => {
  //
  // react hooks, e.g. useState, useEffect, use*
  //

  // const [gameResults, setGameResults] = useState<GameResult[]>([]);
  const [gameResults, setGameResults] =
    useState<GameResult[]>(dummyGameResults);

  const [theme, setTheme] = useState(DEFAULT_THEME);

  useEffect(() => {
    const loadTheme = async () => {
      const savedTheme =
        (await localforage.getItem<string>("theme")) ?? DEFAULT_THEME;
      const validTheme =
        savedTheme === OTHER_THEME ? OTHER_THEME : DEFAULT_THEME;

      if (!ignore) {
        setTheme(validTheme);
      }
    };
    let ignore = false;
    loadTheme();

    return () => {
      ignore = true;
    };
  }, []);

  //
  // derived or calculated state and helper functions
  //

  const addNewGameResult = (newGameResult: GameResult) =>
    setGameResults([...gameResults, newGameResult]);

  const [title, setTitle] = useState(APP_TITLE);

  const [currentPlayers, setCurrentPlayers] = useState<GamePlayer[]>([]);

  //
  // returns jsx
  //

  return (
    <div className="min-h-screen" data-theme={theme}>
      <div className="navbar bg-base-100 shadow-sm">
        {/* Logo drawing used as a mask over bg-base-content, so it follows the theme */}
        <div
          role="img"
          aria-label="Logo"
          className="mr-3 h-10 w-10 bg-base-content [mask-size:contain] [mask-position:center] [mask-repeat:no-repeat] [-webkit-mask-size:contain] [-webkit-mask-position:center] [-webkit-mask-repeat:no-repeat]"
          style={{ maskImage: `url(${logo})`, WebkitMaskImage: `url(${logo})` }}
        />

        <p className="font-bold text-xl">{title}</p>

        {/* Pill toggle: both symbols always visible, active one gets a themed circle */}
        <button
          type="button"
          role="switch"
          aria-checked={theme === OTHER_THEME}
          aria-label="Toggle dark mode"
          // White outline in dark theme so the pill stays visible
          className={`ml-auto flex items-center gap-1 rounded-full border bg-base-200 p-1 ${
            theme === OTHER_THEME ? "border-white" : "border-base-300"
          }`}
          onClick={async () => {
            const savedTheme = await localforage.setItem<string>(
              "theme",
              theme === DEFAULT_THEME ? OTHER_THEME : DEFAULT_THEME,
            );

            setTheme(savedTheme);
          }}
        >
          {/* Sun circle: filled with primary when light theme is active */}
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              theme === DEFAULT_THEME
                ? "bg-primary text-primary-content"
                : "text-base-content/50"
            }`}
          >
          {/* Rotates between swap-on/off whenever this circle's active state changes */}
          <span
            className={`swap swap-rotate ${
              theme === DEFAULT_THEME ? "swap-active" : ""
            }`}
          >
            <SunIcon className="swap-on h-6 w-6" />
            <SunIcon className="swap-off h-6 w-6" />
          </span>
          </span>

          {/* Moon circle: filled with primary when dark theme is active */}
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              theme === OTHER_THEME
                ? "bg-success text-success-content"
                : "text-base-content/50"
            }`}
          >
          <span
            className={`swap swap-rotate ${
              theme === OTHER_THEME ? "swap-active" : ""
            }`}
          >
            <MoonIcon className="swap-on h-6 w-6" />
            <MoonIcon className="swap-off h-6 w-6" />
          </span>
          </span>
        </button>
      </div>
      <div className="p-3">
        <HashRouter>
          <Routes>
            <Route
              path="/"
              element={
                <Home
                  leaderboard={getLeaderboard(gameResults)}
                  setTitle={setTitle}
                  generalFacts={getGeneralFacts(gameResults)}
                  durationsByPlayerCount={getDurationsByPlayerCount(
                    gameResults,
                  )}
                  winStreaks={getWinStreaks(gameResults)}
                />
              }
            />
            <Route
              path="/setup"
              element={
                <Setup
                  setTitle={setTitle}
                  previousPlayers={getPreviousPlayers(gameResults)}
                  setCurrentPlayers={setCurrentPlayers}
                />
              }
            />
            <Route
              path="/play"
              element={
                <Play
                  addNewGameResult={addNewGameResult}
                  setTitle={setTitle}
                  currentPlayers={currentPlayers}
                />
              }
            />
          </Routes>
        </HashRouter>
      </div>
    </div>
  );
};

export default App;

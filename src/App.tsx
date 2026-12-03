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
import { useState, useEffect, useRef } from "react";
import localforage from "localforage";
import logo from "./assets/logo.png";
import { saveGameToCloud, loadGamesFromCloud } from "./tca-cloud-api.ts";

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

  // email dialog box initialization
  const emailDialog = useRef<HTMLDialogElement | null>(null);

  // const [gameResults, setGameResults] = useState<GameResult[]>([]);
  const [gameResults, setGameResults] =
    useState<GameResult[]>(dummyGameResults);

  const [theme, setTheme] = useState(DEFAULT_THEME);

  const [emailInDialog, setEmailInDialog] = useState("");

  const [emailForCloudApi, setEmailForCloudApi] = useState("");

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

  useEffect(() => {
    const loadEmail = async () => {
      const savedEmail = (await localforage.getItem<string>("email")) ?? "";

      if (!ignore) {
        setEmailInDialog(savedEmail);
        setEmailForCloudApi(savedEmail);
      }
    };
    let ignore = false;
    loadEmail();

    return () => {
      ignore = true;
    };
  }, []);

  //
  // derived or calculated state and helper functions
  //

  const addNewGameResult = async (newGameResult: GameResult) => {
    try {

      // Save the new game result to the cloud
      if (emailForCloudApi.length > 0) {
        await saveGameToCloud(
          emailForCloudApi,
          "tca-harry-potter-clue-26f",
          newGameResult.end,
          newGameResult
        )
      }

      // Optimistically, update the lifted state
      setGameResults([...gameResults, newGameResult]);
    } catch (error) {
      console.error(error);
    }
  };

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
        <div className="flex flex-row ml-auto gap-1 mr-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="size-7"
            onClick={() => emailDialog.current?.showModal()}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
            />
          </svg>
        </div>

        {/* Pill toggle: both symbols always visible, active one gets a themed circle */}
        <button
          type="button"
          role="switch"
          aria-checked={theme === OTHER_THEME}
          aria-label="Toggle dark mode"
          // White outline in dark theme so the pill stays visible
          className={`flex items-center gap-1 rounded-full border bg-base-200 p-1 ${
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
        <dialog
          ref={emailDialog}
          id="emailDialog"
          className="modal modal-bottom sm:modal-middle"
        >
          <div className="modal-box">
            <h3 className="font-bold text-lg">Enter Email...</h3>
            <p className="py-4">
              For saving and loading game results, they will be public, but
              nobody will email you...
            </p>
            <input
              type="text"
              className="input input-bordered w-full mt-3"
              placeholder="email address"
              value={emailInDialog}
              onChange={(e) => setEmailInDialog(e.target.value)}
            />
            <div className="modal-action">
              <form method="dialog">
                {/* if there is a button in form, it will close the modal */}
                <button
                  className="btn"
                  onClick={async () => {
                    const emailThatWasSaved = await localforage.setItem(
                      "email",
                      emailInDialog,
                    );

                    if (emailThatWasSaved.length > 0) {
                      setEmailForCloudApi(emailThatWasSaved);
                    }
                  }}
                >
                  Save
                </button>
              </form>
            </div>
          </div>
        </dialog>
      </div>
    </div>
  );
};

export default App;

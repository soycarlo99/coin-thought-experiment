import { useCallback, useEffect, useRef, useState } from "react";
import Stamp from "./Stamp.jsx";
import TitleCoin from "./TitleCoin.jsx";
import "./App.css";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const CoinStatus = {
  ACTIVE: "active",
  FLIPPING: "flipping",
  HEADS: "heads",
  TAILS: "tails",
  OUT: "out",
};

const LABELS = { [CoinStatus.HEADS]: "H", [CoinStatus.TAILS]: "T" };
const plural = (n, word) => `${n.toLocaleString("en")} ${word}${n === 1 ? "" : "s"}`;
const newCoins = (count) =>
  Array.from({ length: count }, (_, id) => ({ id, status: CoinStatus.ACTIVE }));

function App() {
  const [initialCoinCount, setInitialCoinCount] = useState(500);
  const [coins, setCoins] = useState(() => newCoins(500));
  const [roundNumber, setRoundNumber] = useState(0);
  const [activeCoinCount, setActiveCoinCount] = useState(500);
  const [isSimulating, setIsSimulating] = useState(false);
  const [message, setMessage] = useState("Every coin is still in.");
  const [roundHistory, setRoundHistory] = useState([]);
  const [record, setRecord] = useState(null);

  // Identifies the current run, so a run that was reset stops by itself.
  const runRef = useRef(null);
  useEffect(() => () => void (runRef.current = null), []);

  const layOut = (count) => {
    setCoins(newCoins(count));
    setActiveCoinCount(count);
    setRoundNumber(0);
    setRoundHistory([]);
    setRecord(null);
    setMessage("Every coin is still in.");
  };

  const handleNumberChange = (event) => {
    const value = parseInt(event.target.value, 10);
    const count = isNaN(value) || value < 1 ? 1 : Math.min(value, 10000);
    setInitialCoinCount(count);
    layOut(count);
  };

  const runSimulation = useCallback(async () => {
    const run = {};
    runRef.current = run;
    const stopped = () => runRef.current !== run;

    layOut(initialCoinCount);
    setIsSimulating(true);
    let current = newCoins(initialCoinCount);
    let round = 0;
    await delay(500);

    while (!stopped()) {
      const flipped = current.filter((c) => c.status === CoinStatus.ACTIVE);
      round++;
      setRoundNumber(round);
      setMessage(`Round ${round}: flipping ${plural(flipped.length, "coin")}.`);
      setCoins(
        current.map((c) =>
          c.status === CoinStatus.ACTIVE
            ? { ...c, status: CoinStatus.FLIPPING }
            : c,
        ),
      );
      await delay(400);
      if (stopped()) return;

      let heads = 0;
      current = current.map((c) => {
        if (c.status !== CoinStatus.ACTIVE) return c;
        const isHeads = Math.random() < 0.5;
        if (isHeads) heads++;
        return { ...c, status: isHeads ? CoinStatus.HEADS : CoinStatus.TAILS };
      });
      const tails = flipped.length - heads;
      setCoins(current);
      setMessage(`Round ${round}: ${heads} heads, ${tails} tails.`);
      setRoundHistory((rows) => [
        ...rows,
        { round, flipped: flipped.length, heads, tails },
      ]);
      await delay(1200);
      if (stopped()) return;

      current = current.map((c) => {
        if (c.status === CoinStatus.HEADS)
          return { ...c, status: CoinStatus.ACTIVE };
        if (c.status === CoinStatus.TAILS)
          return { ...c, status: CoinStatus.OUT };
        return c;
      });
      setCoins(current);
      setActiveCoinCount(heads);

      if (heads === 0) {
        setRecord({ ids: flipped.map((c) => c.id), streak: round - 1 });
        setMessage(`Finished. Nobody flipped heads in round ${round}.`);
        break;
      }
      setMessage(`${plural(heads, "coin")} still in.`);
      await delay(800);
    }
    if (!stopped()) setIsSimulating(false);
  }, [initialCoinCount]);

  const handleReset = () => {
    runRef.current = null;
    setIsSimulating(false);
    layOut(initialCoinCount);
  };

  const size =
    initialCoinCount > 1000 ? "small" : initialCoinCount > 200 ? "medium" : "large";
  const last = new Set(record?.ids);

  return (
    <main className="page">
      <header className="intro">
        <h1>Sequential Coin Flip</h1>
        <TitleCoin />
        <p className="subtitle">Neil deGrasse Tyson&rsquo;s thought experiment</p>
        <div className="video-embed">
          <iframe
            src="https://www.youtube.com/embed/djv46ZfiVA0"
            title="Neil deGrasse Tyson - Coin Flip Thought Experiment"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>
        <p className="explanation">
          Give everyone in a crowd a fair coin. Each round they all flip: tails
          sits down, heads plays on. A crowd of 500 usually has someone who
          reaches eight heads in a row, although any one person has only a 1 in
          256 chance of doing it. You can&rsquo;t say who it will be. You can be
          fairly sure there will be someone.
        </p>
      </header>

      <section className="desk" aria-label="Experiment">
        <div className="controls">
          <label htmlFor="numberOfCoinsInput">Number of coins</label>
          <input
            type="number"
            id="numberOfCoinsInput"
            value={initialCoinCount}
            onChange={handleNumberChange}
            min="1"
            max="10000"
            disabled={isSimulating}
          />
          <button
            className="button-start"
            onClick={runSimulation}
            disabled={isSimulating}
          >
            {isSimulating ? "Flipping" : "Start flipping"}
          </button>
          <button
            className="button-reset"
            onClick={handleReset}
            disabled={!isSimulating && roundNumber === 0}
          >
            Reset
          </button>
        </div>
        <dl className="tally">
          <div>
            <dt>Round</dt>
            <dd>{roundNumber}</dd>
          </div>
          <div>
            <dt>Still in</dt>
            <dd>{activeCoinCount.toLocaleString("en")}</dd>
          </div>
        </dl>
        <p className="message" role="status">
          {message}
        </p>
      </section>

      <section>
        <h2>Coins</h2>
        <div className={`tray ${size}`}>
          {coins.map((coin) => (
            <div
              key={coin.id}
              className={`coin ${coin.status}${last.has(coin.id) ? " last" : ""}`}
              title={`Coin ${coin.id + 1}`}
            >
              <span>{LABELS[coin.status]}</span>
            </div>
          ))}
        </div>
        {record && <Stamp {...record} />}
        {initialCoinCount > 2000 && (
          <p className="hint">
            Drawing {initialCoinCount.toLocaleString("en")} coins can be slow.
          </p>
        )}
      </section>

      {roundHistory.length > 0 && (
        <section className="history">
          <h2>Round history</h2>
          <table>
            <thead>
              <tr>
                <th scope="col">Round</th>
                <th scope="col">Flipped</th>
                <th scope="col">Heads</th>
                <th scope="col">Tails</th>
              </tr>
            </thead>
            <tbody>
              {roundHistory.map((row) => (
                <tr key={row.round}>
                  <td>{row.round}</td>
                  <td>{row.flipped.toLocaleString("en")}</td>
                  <td>{row.heads.toLocaleString("en")}</td>
                  <td>{row.tails.toLocaleString("en")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </main>
  );
}

export default App;

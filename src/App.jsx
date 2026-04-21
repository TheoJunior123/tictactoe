import { useState, useEffect, useCallback } from "react";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

const WINNING_LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function calculateWinner(squares) {
  for (let [a,b,c] of WINNING_LINES) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c])
      return { winner: squares[a], line: [a,b,c] };
  }
  return null;
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500&display=swap');

  :root {
    --bg:      #0a0a0f;
    --surface: #13131a;
    --border:  #1e1e2e;
    --x:       #ff4d6d;
    --o:       #4cc9f0;
    --gold:    #ffd166;
    --text:    #e8e8f0;
    --muted:   #5a5a7a;
  }

  *, *::before, *::after { box-sizing: border-box; margin:0; padding:0; }
  body { background: var(--bg); color: var(--text); font-family: 'DM Sans', sans-serif; min-height: 100vh; }
  body::before {
    content: ''; position: fixed; inset: 0;
    background-image: linear-gradient(rgba(255,255,255,.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.02) 1px, transparent 1px);
    background-size: 40px 40px; pointer-events: none;
  }

  .app { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2rem 1rem; position: relative; gap: 1.5rem; }
  .orb { position: fixed; border-radius: 50%; filter: blur(80px); pointer-events: none; opacity: .35; }
  .orb-1 { width:400px; height:400px; background:var(--x); top:-100px; left:-100px; }
  .orb-2 { width:350px; height:350px; background:var(--o); bottom:-80px; right:-80px; }

  .header { text-align: center; }
  .title {
    font-family: 'Bebas Neue', sans-serif; font-size: clamp(3rem, 10vw, 6rem); letter-spacing: .08em; line-height: 1;
    background: linear-gradient(135deg, var(--x), var(--gold), var(--o));
    -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
  }
  .subtitle { font-size: .8rem; letter-spacing: .3em; text-transform: uppercase; color: var(--muted); margin-top: .4rem; }

  /* Setup */
  .setup-card {
    background: var(--surface); border: 1px solid var(--border); border-radius: 1.5rem;
    padding: 2.5rem; width: 100%; max-width: 600px; box-shadow: 0 20px 60px rgba(0,0,0,.5);
  }
  .setup-card h2 { font-family: 'Bebas Neue', sans-serif; font-size: 1.6rem; letter-spacing: .1em; color: var(--gold); margin-bottom: 1.5rem; text-align: center; }
  .player-input { margin-bottom: 1.2rem; }
  .player-input label { display: flex; align-items: center; gap: .4rem; font-size: .75rem; letter-spacing: .2em; text-transform: uppercase; margin-bottom: .5rem; color: var(--muted); }
  .sym-x { color: var(--x); font-family: 'Bebas Neue', sans-serif; font-size: 1.1rem; }
  .sym-o { color: var(--o); font-family: 'Bebas Neue', sans-serif; font-size: 1.1rem; }
  .player-input input {
    width: 100%; background: var(--bg); border: 1px solid var(--border); border-radius: .6rem;
    padding: .75rem 1rem; color: var(--text); font-family: 'DM Sans', sans-serif; font-size: 1rem; outline: none;
    transition: border-color .2s, box-shadow .2s;
  }
  .player-input input:focus { border-color: var(--gold); box-shadow: 0 0 0 3px rgba(255,209,102,.1); }
  .btn-start {
    width: 100%; margin-top: .8rem;
    background: linear-gradient(135deg, var(--x), #c9184a); color: #fff; border: none; border-radius: .8rem; padding: .9rem;
    font-family: 'Bebas Neue', sans-serif; font-size: 1.3rem; letter-spacing: .1em; cursor: pointer;
    box-shadow: 0 4px 20px rgba(255,77,109,.3); transition: transform .15s, box-shadow .15s;
  }
  .btn-start:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(255,77,109,.4); }
  .btn-start:disabled { opacity: .4; cursor: not-allowed; transform: none; }

  /* Joueurs enregistrés */
  .registered-section { margin-top: 1.8rem; padding-top: 1.5rem; border-top: 1px solid var(--border); }
  .registered-title { font-size: .7rem; letter-spacing: .25em; text-transform: uppercase; color: var(--muted); margin-bottom: 1rem; text-align: center; }
  .players-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: .6rem; }
  .player-chip {
    display: flex; align-items: center; gap: .6rem;
    background: var(--bg); border: 1px solid var(--border); border-radius: .6rem;
    padding: .5rem .8rem; cursor: pointer; transition: all .15s;
  }
  .player-chip:hover { border-color: var(--gold); background: rgba(255,209,102,.05); }
  .player-chip.sel-x { border-color: var(--x); background: rgba(255,77,109,.08); }
  .player-chip.sel-o { border-color: var(--o); background: rgba(76,201,240,.08); }
  .chip-avatar {
    width: 30px; height: 30px; border-radius: 50%; flex-shrink: 0;
    background: linear-gradient(135deg, var(--x), var(--o));
    display: flex; align-items: center; justify-content: center;
    font-family: 'Bebas Neue', sans-serif; font-size: .9rem; color: var(--bg);
  }
  .chip-info { flex: 1; min-width: 0; }
  .chip-name { font-size: .85rem; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .chip-wins { font-size: .68rem; color: var(--muted); }
  .chip-wins b { color: var(--gold); font-family: 'Bebas Neue', sans-serif; font-size: .9rem; }
  .chip-badge { font-family: 'Bebas Neue', sans-serif; font-size: .7rem; padding: .15rem .4rem; border-radius: .3rem; }
  .chip-badge.bx { background: rgba(255,77,109,.2); color: var(--x); }
  .chip-badge.bo { background: rgba(76,201,240,.2); color: var(--o); }
  .hint { font-size: .72rem; color: var(--muted); text-align: center; margin-top: .8rem; font-style: italic; }
  .loading { color: var(--muted); font-size: .85rem; font-style: italic; text-align: center; padding: .8rem 0; }

  /* Game */
  .game-container { width: 100%; max-width: 480px; }
  .scorebar { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 1rem; background: var(--surface); border: 1px solid var(--border); border-radius: 1rem; padding: 1rem 1.5rem; margin-bottom: 1.5rem; }
  .score-player { text-align: center; }
  .score-player.active .score-name { color: var(--gold); }
  .score-name { font-size: .7rem; letter-spacing: .2em; text-transform: uppercase; color: var(--muted); margin-bottom: .2rem; transition: color .3s; }
  .score-val { font-family: 'Bebas Neue', sans-serif; font-size: 2.5rem; line-height: 1; }
  .score-val.x { color: var(--x); } .score-val.o { color: var(--o); }
  .score-sep { font-family: 'Bebas Neue', sans-serif; font-size: 1.5rem; color: var(--muted); }
  .status { text-align: center; margin-bottom: 1.2rem; font-size: .85rem; letter-spacing: .15em; text-transform: uppercase; color: var(--muted); min-height: 1.4em; }
  .status.win { color: var(--gold); } .status.draw { color: var(--o); }

  .board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 1.5rem; }
  .cell { aspect-ratio: 1; background: var(--surface); border: 1px solid var(--border); border-radius: .8rem; display: flex; align-items: center; justify-content: center; font-family: 'Bebas Neue', sans-serif; font-size: clamp(2.5rem, 10vw, 4rem); cursor: pointer; transition: background .15s, border-color .15s, transform .1s; }
  .cell:hover:not(.taken) { background: rgba(255,255,255,.04); border-color: rgba(255,255,255,.1); transform: scale(1.03); }
  .cell.taken { cursor: default; }
  .cell.x-cell { color: var(--x); } .cell.o-cell { color: var(--o); }
  .cell.winning { background: rgba(255,209,102,0.15); border-color: var(--gold); animation: win-pulse 1s ease-in-out infinite; }
  @keyframes win-pulse { 0%,100% { box-shadow: 0 0 20px rgba(255,209,102,.2); } 50% { box-shadow: 0 0 35px rgba(255,209,102,.4); } }
  @keyframes pop { from { transform: scale(0.5); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  .cell-enter { animation: pop .2s cubic-bezier(.175,.885,.32,1.275); }

  .actions { display: flex; gap: .8rem; }
  .btn { flex: 1; padding: .75rem; border-radius: .7rem; border: 1px solid var(--border); font-family: 'Bebas Neue', sans-serif; font-size: 1rem; letter-spacing: .08em; cursor: pointer; transition: all .15s; }
  .btn-next { background: linear-gradient(135deg, var(--gold), #f4a261); color: var(--bg); border-color: transparent; }
  .btn-next:hover { transform: translateY(-1px); }
  .btn-reset { background: transparent; color: var(--muted); }
  .btn-reset:hover { color: var(--text); border-color: var(--muted); }

  /* Leaderboard */
  .leaderboard { background: var(--surface); border: 1px solid var(--border); border-radius: 1rem; padding: 1.2rem 1.5rem; width: 100%; max-width: 480px; }
  .lb-title { font-family: 'Bebas Neue', sans-serif; font-size: 1.1rem; letter-spacing: .15em; color: var(--gold); margin-bottom: .8rem; }
  .lb-row { display: flex; align-items: center; padding: .5rem 0; border-bottom: 1px solid var(--border); font-size: .9rem; }
  .lb-row:last-child { border-bottom: none; }
  .lb-rank { color: var(--muted); width: 1.8rem; font-size: .8rem; }
  .lb-name { flex: 1; }
  .lb-wins { font-family: 'Bebas Neue', sans-serif; font-size: 1.2rem; color: var(--gold); }
  .lb-label { font-size: .7rem; color: var(--muted); margin-left: .3rem; }
`;

function Cell({ value, onClick, isWinning }) {
  return (
    <div className={`cell ${value ? 'taken' : ''} ${value === 'X' ? 'x-cell' : value === 'O' ? 'o-cell' : ''} ${isWinning ? 'winning' : ''}`} onClick={onClick}>
      {value && <span className="cell-enter">{value}</span>}
    </div>
  );
}

export default function App() {
  const [screen, setScreen]               = useState('setup');
  const [players, setPlayers]             = useState({ X: '', O: '' });
  const [inputX, setInputX]               = useState('');
  const [inputO, setInputO]               = useState('');
  const [squares, setSquares]             = useState(Array(9).fill(null));
  const [xIsNext, setXIsNext]             = useState(true);
  const [scores, setScores]               = useState({ X: 0, O: 0 });
  const [leaderboard, setLeaderboard]     = useState([]);
  const [allPlayers, setAllPlayers]       = useState([]);
  const [loadingPlayers, setLoadingPlayers] = useState(true);

  const fetchPlayers = useCallback(async () => {
    setLoadingPlayers(true);
    try {
      const res = await fetch(`${API_URL}/api.php?action=players`);
      const data = await res.json();
      setAllPlayers(Array.isArray(data) ? data : []);
    } catch { setAllPlayers([]); }
    finally { setLoadingPlayers(false); }
  }, []);

  const fetchLeaderboard = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api.php?action=leaderboard`);
      const data = await res.json();
      setLeaderboard(Array.isArray(data) ? data : []);
    } catch { }
  }, []);

  useEffect(() => { fetchPlayers(); fetchLeaderboard(); }, [fetchPlayers, fetchLeaderboard]);

  const registerPlayer = useCallback(async (name) => {
    try {
      await fetch(`${API_URL}/api.php`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'register', name })
      });
    } catch { }
  }, []);

  const saveWinner = useCallback(async (winnerName) => {
    try {
      await fetch(`${API_URL}/api.php`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save_win', name: winnerName })
      });
      fetchLeaderboard(); fetchPlayers();
    } catch { }
  }, [fetchLeaderboard, fetchPlayers]);

  // Clic sur un chip → sélectionne X ou O
  const handleChipClick = (name) => {
    if (!inputX || name === inputO) { setInputX(name); return; }
    if (!inputO || name === inputX) { setInputO(name); return; }
    setInputX(name);
  };

  const chipClass = (name) => {
    if (inputX === name) return 'player-chip sel-x';
    if (inputO === name) return 'player-chip sel-o';
    return 'player-chip';
  };

  const handleStart = async () => {
    const nx = inputX.trim(), no = inputO.trim();
    if (!nx || !no || nx === no) return;
    await registerPlayer(nx);
    await registerPlayer(no);
    setPlayers({ X: nx, O: no });
    setScreen('game');
    setSquares(Array(9).fill(null));
    setScores({ X: 0, O: 0 });
    setXIsNext(true);
  };

  const result      = calculateWinner(squares);
  const winningLine = result?.line || [];
  const isDraw      = !result && squares.every(Boolean);

  const handleClick = (i) => {
    if (squares[i] || result || isDraw) return;
    const next = squares.slice();
    next[i] = xIsNext ? 'X' : 'O';
    setSquares(next);
    const nr = calculateWinner(next);
    if (nr) { setScores(s => ({ ...s, [nr.winner]: s[nr.winner] + 1 })); saveWinner(players[nr.winner]); }
    setXIsNext(x => !x);
  };

  let statusText = '', statusClass = '';
  if (result) { statusText = `🏆 ${players[result.winner]} a gagné !`; statusClass = 'win'; }
  else if (isDraw) { statusText = `🤝 Match nul !`; statusClass = 'draw'; }
  else { statusText = `Tour de ${xIsNext ? players.X : players.O} (${xIsNext ? 'X' : 'O'})`; }

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <div className="orb orb-1" /><div className="orb orb-2" />

        <header className="header">
          <h1 className="title">Tic Tac Toe</h1>
          <p className="subtitle">Le duel ultime</p>
        </header>

        {screen === 'setup' && (
          <div className="setup-card">
            <h2>Choisissez vos joueurs</h2>
            <div className="player-input">
              <label><span className="sym-x">X</span> Joueur 1</label>
              <input value={inputX} onChange={e => setInputX(e.target.value)}
                placeholder="Pseudo du joueur X" maxLength={20}
                onKeyDown={e => e.key === 'Enter' && handleStart()} />
            </div>
            <div className="player-input">
              <label><span className="sym-o">O</span> Joueur 2</label>
              <input value={inputO} onChange={e => setInputO(e.target.value)}
                placeholder="Pseudo du joueur O" maxLength={20}
                onKeyDown={e => e.key === 'Enter' && handleStart()} />
            </div>
            <button className="btn-start" onClick={handleStart}
              disabled={!inputX.trim() || !inputO.trim() || inputX.trim() === inputO.trim()}>
              Lancer la partie
            </button>

            {/* Joueurs enregistrés */}
            <div className="registered-section">
              <p className="registered-title">— Joueurs enregistrés —</p>
              {loadingPlayers ? (
                <p className="loading">Chargement…</p>
              ) : allPlayers.length === 0 ? (
                <p className="loading">Aucun joueur enregistré pour l'instant</p>
              ) : (
                <>
                  <div className="players-grid">
                    {allPlayers.map(p => (
                      <div key={p.id} className={chipClass(p.name)} onClick={() => handleChipClick(p.name)}>
                        <div className="chip-avatar">{p.name[0].toUpperCase()}</div>
                        <div className="chip-info">
                          <div className="chip-name">{p.name}</div>
                          <div className="chip-wins"><b>{p.wins}</b> victoire{p.wins !== '1' ? 's' : ''}</div>
                        </div>
                        {inputX === p.name && <span className="chip-badge bx">X</span>}
                        {inputO === p.name && <span className="chip-badge bo">O</span>}
                      </div>
                    ))}
                  </div>
                  <p className="hint"> Clique sur un joueur pour le sélectionner</p>
                </>
              )}
            </div>
          </div>
        )}

        {screen === 'game' && (
          <div className="game-container">
            <div className="scorebar">
              <div className={`score-player ${xIsNext && !result && !isDraw ? 'active' : ''}`}>
                <div className="score-name"><span className="sym-x">X</span> {players.X}</div>
                <div className="score-val x">{scores.X}</div>
              </div>
              <div className="score-sep">VS</div>
              <div className={`score-player ${!xIsNext && !result && !isDraw ? 'active' : ''}`}>
                <div className="score-name"><span className="sym-o">O</span> {players.O}</div>
                <div className="score-val o">{scores.O}</div>
              </div>
            </div>
            <div className={`status ${statusClass}`}>{statusText}</div>
            <div className="board">
              {squares.map((sq, i) => (
                <Cell key={i} value={sq} onClick={() => handleClick(i)} isWinning={winningLine.includes(i)} />
              ))}
            </div>
            <div className="actions">
              {(result || isDraw) && (
                <button className="btn btn-next" onClick={() => { setSquares(Array(9).fill(null)); setXIsNext(true); }}>
                  Partie suivante
                </button>
              )}
              <button className="btn btn-reset" onClick={() => { setScreen('setup'); setInputX(''); setInputO(''); fetchPlayers(); }}>
                Nouveau jeu
              </button>
            </div>
          </div>
        )}

        {leaderboard.length > 0 && (
          <div className="leaderboard">
            <div className="lb-title">🏆 Classement général</div>
            {leaderboard.map((row, i) => (
              <div className="lb-row" key={i}>
                <span className="lb-rank">#{i+1}</span>
                <span className="lb-name">{row.name}</span>
                <span className="lb-wins">{row.wins}<span className="lb-label"> victoires</span></span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

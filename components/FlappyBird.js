import React, { useRef, useEffect, useState } from "react";

const GAME_WIDTH = 400;
const GAME_HEIGHT = 600;
const BIRD_SIZE = 30;
const GRAVITY = 0.6;
const FLAP = -8;
const PIPE_WIDTH = 60;
const PIPE_GAP = 160;
const PIPE_INTERVAL = 1500; // ms

function getRandomPipeY() {
  return Math.floor(Math.random() * (GAME_HEIGHT - PIPE_GAP - 40)) + 20;
}

function drawBird(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y + BIRD_SIZE / 2);

  ctx.beginPath();
  ctx.arc(0, 0, BIRD_SIZE / 2, 0, 2 * Math.PI);
  ctx.fillStyle = "#43a047";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(4, 4, BIRD_SIZE / 2.7, 0, 2 * Math.PI);
  ctx.fillStyle = "#fff176";
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(-7, 6, BIRD_SIZE / 4, BIRD_SIZE / 8, Math.PI / 8, 0, 2 * Math.PI);
  ctx.fillStyle = "#388e3c";
  ctx.globalAlpha = 0.85;
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.beginPath();
  ctx.arc(8, -7, BIRD_SIZE / 9, 0, 2 * Math.PI);
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(9, -7, BIRD_SIZE / 18, 0, 2 * Math.PI);
  ctx.fillStyle = "#222";
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(15, -2);
  ctx.lineTo(22, 0);
  ctx.lineTo(15, 2);
  ctx.closePath();
  ctx.fillStyle = "#ffb300";
  ctx.fill();

  ctx.restore();
}

export default function FlappyBird() {
  const [birdY, setBirdY] = useState(GAME_HEIGHT / 2);
  const [birdVelocity, setBirdVelocity] = useState(0);
  const [pipes, setPipes] = useState([]);
  const [score, setScore] = useState(0);
  const [gameActive, setGameActive] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [gameStarted, setGameStarted] = useState(false);
  const [rank, setRank] = useState([]);

  const gameRef = useRef(null);
  const animationRef = useRef();
  const lastPipeTimeRef = useRef(Date.now());

  // Carregar ranking do localStorage
  useEffect(() => {
    const raw = localStorage.getItem("flappyRanking");
    if (raw) {
      try {
        setRank(JSON.parse(raw));
      } catch {
        setRank([]);
      }
    }
  }, []);

  // Salvar pontuação do jogador no ranking ao perder
  useEffect(() => {
    if (!gameActive && gameStarted && playerName && score > 0) {
      const prevRank = localStorage.getItem("flappyRanking");
      let ranking = [];
      if (prevRank) {
        try {
          ranking = JSON.parse(prevRank);
        } catch {
          ranking = [];
        }
      }
      // Adiciona ou atualiza pontuação do jogador (se já jogou antes, só atualiza se for maior)
      const idx = ranking.findIndex(r => r.name === playerName);
      if (idx >= 0) {
        if (score > ranking[idx].score) ranking[idx].score = score;
      } else {
        ranking.push({ name: playerName, score });
      }
      // Ordena ranking do maior para menor
      ranking.sort((a, b) => b.score - a.score);
      localStorage.setItem("flappyRanking", JSON.stringify(ranking));
      setRank(ranking);
    }
    // eslint-disable-next-line
  }, [gameActive, gameStarted, score, playerName]);

  function startGame() {
    setBirdY(GAME_HEIGHT / 2);
    setBirdVelocity(0);
    setPipes([]);
    setScore(0);
    setGameActive(true);
    setGameStarted(true);
    lastPipeTimeRef.current = Date.now();
  }

  // Game Loop
  useEffect(() => {
    if (!gameActive) return;
    function gameLoop() {
      setBirdVelocity((v) => v + GRAVITY);
      setBirdY((y) => Math.max(0, y + birdVelocity));

      setPipes((oldPipes) =>
        oldPipes
          .map((pipe) => ({ ...pipe, x: pipe.x - 2 }))
          .filter((pipe) => pipe.x + PIPE_WIDTH > 0)
      );

      if (Date.now() - lastPipeTimeRef.current > PIPE_INTERVAL) {
        setPipes((oldPipes) => [
          ...oldPipes,
          {
            x: GAME_WIDTH,
            y: getRandomPipeY(),
            passed: false,
          },
        ]);
        lastPipeTimeRef.current = Date.now();
      }

      pipes.forEach((pipe) => {
        if (
          pipe.x < 60 &&
          pipe.x + PIPE_WIDTH > 30 &&
          (
            birdY < pipe.y ||
            birdY + BIRD_SIZE > pipe.y + PIPE_GAP
          )
        ) {
          setGameActive(false);
        }
        if (!pipe.passed && pipe.x + PIPE_WIDTH < 30) {
          pipe.passed = true;
          setScore((s) => s + 1);
        }
      });

      if (birdY + BIRD_SIZE > GAME_HEIGHT) {
        setGameActive(false);
      }

      animationRef.current = requestAnimationFrame(gameLoop);
    }
    animationRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationRef.current);
  }, [gameActive, birdY, birdVelocity, pipes]);

  useEffect(() => {
    function handleFlap(e) {
      if (!gameActive || !gameStarted) return;
      setBirdVelocity(FLAP);
    }
    window.addEventListener("keydown", handleFlap);
    window.addEventListener("mousedown", handleFlap);
    window.addEventListener("touchstart", handleFlap);
    return () => {
      window.removeEventListener("keydown", handleFlap);
      window.removeEventListener("mousedown", handleFlap);
      window.removeEventListener("touchstart", handleFlap);
    };
  }, [gameActive, gameStarted]);

  useEffect(() => {
    const ctx = gameRef.current.getContext("2d");
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.fillStyle = "#70c5ce";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    pipes.forEach((pipe) => {
      ctx.fillStyle = "#43a047";
      ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.y);
      ctx.fillRect(pipe.x, pipe.y + PIPE_GAP, PIPE_WIDTH, GAME_HEIGHT - pipe.y - PIPE_GAP);
    });

    drawBird(ctx, 30, birdY);

    ctx.fillStyle = "#fff";
    ctx.font = "32px Arial";
    ctx.fillText(score, GAME_WIDTH / 2 - 10, 50);

    if (!gameActive && gameStarted) {
      ctx.fillStyle = "#fff";
      ctx.font = "48px Arial";
      ctx.fillText("Game Over", GAME_WIDTH / 2 - 120, GAME_HEIGHT / 2);
      ctx.font = "24px Arial";
      ctx.fillText("Clique no botão para recomeçar", GAME_WIDTH / 2 - 130, GAME_HEIGHT / 2 + 40);
    }
  }, [birdY, pipes, score, gameActive, gameStarted]);

  return (
    <div style={{ textAlign: "center" }}>
      <h2>Ezeqs Piriquito</h2>
      <canvas
        ref={gameRef}
        width={GAME_WIDTH}
        height={GAME_HEIGHT}
        style={{
          border: "2px solid #222",
          background: "#70c5ce",
          margin: "24px auto",
          display: "block",
        }}
      />
      <div style={{ marginBottom: "10px" }}>
        {!gameStarted ? (
          <>
            <input
              type="text"
              placeholder="Seu nome"
              value={playerName}
              onChange={e => setPlayerName(e.target.value)}
              style={{
                padding: "6px",
                fontSize: "18px",
                marginRight: "12px"
              }}
            />
            <button
              onClick={startGame}
              disabled={!playerName.trim()}
              style={{
                padding: "8px 16px",
                fontSize: "18px",
                background: "#43a047",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: playerName.trim() ? "pointer" : "not-allowed"
              }}
            >
              Começar
            </button>
          </>
        ) : !gameActive ? (
          <button
            onClick={startGame}
            style={{
              padding: "8px 16px",
              fontSize: "18px",
              background: "#43a047",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer"
            }}
          >
            Recomeçar
          </button>
        ) : (
          <span style={{ fontSize: "18px" }}>Jogador: {playerName}</span>
        )}
      </div>
      <div>
        <span>Pontuação atual: {score}</span>
      </div>
      <div style={{ marginTop: "20px", color: "#555", fontSize: "16px" }}>
        <b>Ranking dos Jogadores:</b>
        <ol style={{ paddingLeft: "30px", textAlign: "left", display: "inline-block" }}>
          {rank.length === 0
            ? <li>Ninguém jogou ainda</li>
            : rank.map((r, i) => (
                <li key={r.name + i}>
                  {r.name} — <b>{r.score}</b>
                </li>
              ))
          }
        </ol>
      </div>
      <div style={{ fontSize: "14px", marginTop: "12px", color: "#888" }}>
        Toque ou pressione qualquer tecla para voar!
      </div>
    </div>
  );
}
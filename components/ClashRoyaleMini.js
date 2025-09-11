import React, { useState, useEffect, useRef } from "react";

// Exemplo de sprites de bonequinhos (pode trocar URLs por suas próprias imagens)
const playerSprites = [
  "https://1.bp.blogspot.com/-ResTuvRxpcw/VrP2xTtOHJI/AAAAAAAAlxI/Vri2oHJRDRA/s1600/mini_PEKKA-clash-royale.png", // Mini PEKKA
  "https://cdn.royaleapi.com/static/img/cards/magic-archer.png?t=846cb5e6c", // Arqueiro
  "https://static.wikia.nocookie.net/clashroyale/images/d/d4/GolemCard.png/revision/latest/thumbnail/width/360/height/450?cb=20171212204759", // Golem
  "https://upload.wikimedia.org/wikipedia/pt/b/bb/Clash_Royale_iOS_%C3%ADcone.jpg", // Rei (para cura/escudo)
  "https://4.bp.blogspot.com/-xHolrBltvGg/V0MUNzqgXBI/AAAAAAAApTc/v4SZ0G9fUDQ81UVi4uLoVzklERbBxeupACLcB/s1600/bola-de-fogo-clash-royale-fireball.png"
];

const cards = [
  {
    name: "Mini PEKKA",
    type: "attack",
    value: 120,
    color: "#1565c0",
    sprite: 0,
  },
  { name: "Arqueiro", type: "attack", value: 60, color: "#43a047", sprite: 1 },
  { name: "Cura", type: "heal", value: 80, color: "#ffd600", sprite: 3 },
  { name: "Golem", type: "attack", value: 150, color: "#6d4c41", sprite: 2 },
  { name: "Escudo", type: "defense", value: 50, color: "#00bcd4", sprite: 3 },
  { name: "Flechas", type: "attack", value: 40, color: "#d32f2f", sprite: 1 },
  {
    name: "Bola de Fogo",
    type: "attack",
    value: 100,
    color: "#f57c00",
    sprite: 4,
  },
];
const TOWER_MAX = 1000;

function getRandomCard() {
  return cards[Math.floor(Math.random() * cards.length)];
}

export default function ClashRoyaleMini() {
  const [player1, setPlayer1] = useState("");
  const [player2, setPlayer2] = useState("");
  const [gameStarted, setGameStarted] = useState(false);
  const [turn, setTurn] = useState(1); // 1: jogador1, 2: jogador2
  const [towers, setTowers] = useState({ 1: TOWER_MAX, 2: TOWER_MAX });
  const [cardDrawn, setCardDrawn] = useState(null);
  const [showCard, setShowCard] = useState(false);
  const [history, setHistory] = useState([]);
  const [winner, setWinner] = useState(null);
  const [rank, setRank] = useState([]);
  const [anim, setAnim] = useState({ 1: null, 2: null }); // animação do boneco

  const historyRef = useRef(null);

  // Load ranking from localStorage
  useEffect(() => {
    const raw = localStorage.getItem("crMiniRanking");
    if (raw) {
      try {
        setRank(JSON.parse(raw));
      } catch {
        setRank([]);
      }
    }
  }, []);

  // Save to ranking
  useEffect(() => {
    if (winner) {
      const prevRank = localStorage.getItem("crMiniRanking");
      let ranking = [];
      if (prevRank) {
        try {
          ranking = JSON.parse(prevRank);
        } catch {
          ranking = [];
        }
      }
      ranking.push({ name: winner, date: new Date().toLocaleString() });
      localStorage.setItem("crMiniRanking", JSON.stringify(ranking));
      setRank(ranking);
    }
  }, [winner]);

  // Scroll automático do histórico
  useEffect(() => {
    if (historyRef.current) {
      historyRef.current.scrollTop = historyRef.current.scrollHeight;
    }
  }, [history]);

  function startGame() {
    setGameStarted(true);
    setTurn(1);
    setTowers({ 1: TOWER_MAX, 2: TOWER_MAX });
    setCardDrawn(null);
    setShowCard(false);
    setHistory([]);
    setWinner(null);
    setAnim({ 1: null, 2: null });
  }

  function drawCard() {
    if (winner) return;
    const card = getRandomCard();
    setCardDrawn(card);
    setShowCard(true);

    // animação do bonequinho: move para frente e usa sprite da carta (ataque/cura etc)
    let animObj = { 1: null, 2: null };
    if (card.type === "attack") {
      animObj[turn] = {
        sprite: card.sprite,
        action: "attack",
      };
    } else if (card.type === "heal") {
      animObj[turn] = {
        sprite: card.sprite,
        action: "heal",
      };
    } else if (card.type === "defense") {
      animObj[turn] = {
        sprite: card.sprite,
        action: "defense",
      };
    }
    setAnim(animObj);

    setTimeout(() => {
      setShowCard(false);
      setAnim({ 1: null, 2: null });
    }, 3000);

    let newTowers = { ...towers };
    let log = "";

    if (card.type === "attack") {
      const enemy = turn === 1 ? 2 : 1;
      newTowers[enemy] -= card.value;
      log = `${turn === 1 ? player1 : player2} atacou a torre ${enemy} com ${
        card.name
      } causando ${card.value} de dano.`;
      if (newTowers[enemy] <= 0) {
        setWinner(turn === 1 ? player1 : player2);
        log += ` ${turn === 1 ? player1 : player2} venceu!`;
      }
    } else if (card.type === "heal") {
      newTowers[turn] += card.value;
      if (newTowers[turn] > TOWER_MAX) newTowers[turn] = TOWER_MAX;
      log = `${turn === 1 ? player1 : player2} usou Cura e recuperou ${
        card.value
      } de vida na sua torre.`;
    } else if (card.type === "defense") {
      newTowers[turn] += card.value;
      if (newTowers[turn] > TOWER_MAX) newTowers[turn] = TOWER_MAX;
      log = `${turn === 1 ? player1 : player2} usou Escudo e ganhou ${
        card.value
      } de defesa na torre.`;
    }

    setTowers(newTowers);
    setHistory((prev) => [...prev, log]);
    setTurn(turn === 1 ? 2 : 1);
  }

  // bonecos "andam" para atacar ou usar habilidade
  function renderAvatar(playerNum) {
    const action = anim[playerNum]?.action;
    const spriteIdx = anim[playerNum]?.sprite ?? 3; // Rei por padrão
    const imgUrl = playerSprites[spriteIdx];

    // animação: ataque avança, cura/defesa vibra, padrão parado
    let avatarStyle = {
      transition: "transform .5s",
      width: 75,
      height: 75,
      margin: "0 auto",
      display: "block",
      filter:
        action === "heal"
          ? "drop-shadow(0 0 12px #ffd600aa)"
          : action === "defense"
          ? "drop-shadow(0 0 10px #00bcd4aa)"
          : "",
    };
    if (action === "attack") {
      avatarStyle.transform =
        playerNum === 1
          ? "translateX(35px) scale(1.12)"
          : "translateX(-35px) scale(1.12)";
      avatarStyle.filter = "drop-shadow(0 0 10px #e53935aa)";
    }
    if (action === "heal") {
      avatarStyle.animation = "healAnim 0.7s infinite alternate";
    }
    if (action === "defense") {
      avatarStyle.animation = "defAnim 0.7s infinite alternate";
    }

    return <img src={imgUrl} alt="avatar" style={avatarStyle} />;
  }

  return (
    <div
      style={{
        maxWidth: 900,
        margin: "0 auto",
        display: "flex",
        flexDirection: "row",
        gap: 24,
        fontFamily: "sans-serif",
      }}
    >
      {/* Campo de batalha */}
      <div
        style={{
          flex: "1 1 0",
          padding: 20,
          background: "#e3eafc",
          borderRadius: 12,
          minWidth: 350,
          position: "relative",
        }}
      >
        <h2 style={{ textAlign: "center" }}>Clash Royale Mini</h2>
        {!gameStarted ? (
          <div style={{ marginBottom: "20px", textAlign: "center" }}>
            <input
              type="text"
              placeholder="Jogador 1"
              value={player1}
              onChange={(e) => setPlayer1(e.target.value)}
              style={{
                padding: "6px",
                fontSize: "18px",
                width: "120px",
                marginRight: "12px",
              }}
            />
            <input
              type="text"
              placeholder="Jogador 2"
              value={player2}
              onChange={(e) => setPlayer2(e.target.value)}
              style={{
                padding: "6px",
                fontSize: "18px",
                width: "120px",
                marginRight: "12px",
              }}
            />
            <button
              onClick={startGame}
              disabled={!player1.trim() || !player2.trim()}
              style={{
                padding: "8px 16px",
                fontSize: "18px",
                background: "#1976d2",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
              }}
            >
              Começar
            </button>
          </div>
        ) : (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 28,
                gap: 18,
              }}
            >
              {/* Torre do jogador 1 */}
              <div
                style={{
                  flex: "1 1 0",
                  background: "#fff",
                  borderRadius: "8px",
                  padding: "12px 8px",
                  boxShadow: "0 3px 12px #bbb3",
                  textAlign: "center",
                }}
              >
                {renderAvatar(1)}
                <b style={{ fontSize: "18px" }}>{player1}</b>
                <div style={{ fontSize: "15px", marginTop: 4 }}>Torre:</div>
                <div
                  style={{
                    fontWeight: "bold",
                    fontSize: "22px",
                    color: "#388e3c",
                  }}
                >
                  {towers[1]}
                </div>
                <div
                  style={{
                    height: 18,
                    background: "#e0f2f1",
                    borderRadius: 6,
                    marginTop: 6,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${Math.max(0, (towers[1] / TOWER_MAX) * 100)}%`,
                      height: "100%",
                      background: "#43a047",
                    }}
                  />
                </div>
              </div>
              {/* Campo central */}
              <div
                style={{
                  flex: "0 0 110px",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: "18px", marginBottom: 8 }}>Vs</div>
                {showCard && cardDrawn && (
                  <div
                    style={{
                      border: "2px solid #222",
                      borderRadius: "10px",
                      background: cardDrawn.color,
                      color: "#fff",
                      boxShadow: "0 2px 12px #0002",
                      padding: "12px 12px",
                      fontSize: "17px",
                      fontWeight: "bold",
                      minWidth: "110px",
                      margin: "0 auto",
                      animation: "fadeIn .5s",
                    }}
                  >
                    <img
                      src={playerSprites[cardDrawn.sprite]}
                      alt={cardDrawn.name}
                      style={{
                        width: 55,
                        height: 55,
                        marginBottom: 3,
                        borderRadius: "8px",
                        background: "#fff",
                      }}
                    />
                    <div>{cardDrawn.name}</div>
                    <div style={{ fontSize: "14px", marginTop: 2 }}>
                      {cardDrawn.type === "attack"
                        ? "Ataque"
                        : cardDrawn.type === "heal"
                        ? "Cura"
                        : "Defesa"}
                      <br />
                      <span style={{ fontSize: "16px" }}>
                        {cardDrawn.value}
                      </span>
                    </div>
                  </div>
                )}
              </div>
              {/* Torre do jogador 2 */}
              <div
                style={{
                  flex: "1 1 0",
                  background: "#fff",
                  borderRadius: "8px",
                  padding: "12px 8px",
                  boxShadow: "0 3px 12px #bbb3",
                  textAlign: "center",
                }}
              >
                {renderAvatar(2)}
                <b style={{ fontSize: "18px" }}>{player2}</b>
                <div style={{ fontSize: "15px", marginTop: 4 }}>Torre:</div>
                <div
                  style={{
                    fontWeight: "bold",
                    fontSize: "22px",
                    color: "#c62828",
                  }}
                >
                  {towers[2]}
                </div>
                <div
                  style={{
                    height: 18,
                    background: "#ffebee",
                    borderRadius: 6,
                    marginTop: 6,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${Math.max(0, (towers[2] / TOWER_MAX) * 100)}%`,
                      height: "100%",
                      background: "#d32f2f",
                    }}
                  />
                </div>
              </div>
            </div>
            {/* Controle */}
            {winner ? (
              <div style={{ textAlign: "center", marginBottom: 18 }}>
                <h3 style={{ color: "#1976d2" }}>🏆 {winner} Venceu!</h3>
                <button
                  onClick={startGame}
                  style={{
                    padding: "8px 16px",
                    fontSize: "18px",
                    background: "#1976d2",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                  }}
                >
                  Recomeçar
                </button>
              </div>
            ) : (
              <div style={{ textAlign: "center", marginBottom: 18 }}>
                <div style={{ marginBottom: 8, fontSize: "17px" }}>
                  Vez de: <b>{turn === 1 ? player1 : player2}</b>
                </div>
                <button
                  onClick={drawCard}
                  style={{
                    padding: "8px 16px",
                    fontSize: "18px",
                    background: "#43a047",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                  }}
                >
                  Puxar carta
                </button>
              </div>
            )}
            {/* Ranking */}
            <div
              style={{
                marginTop: "20px",
                color: "#555",
                fontSize: "16px",
                textAlign: "center",
              }}
            >
              <b>Ranking de Vitórias:</b>
              <ol
                style={{
                  paddingLeft: "30px",
                  textAlign: "left",
                  display: "inline-block",
                  maxHeight: 90,
                  overflowY: "auto",
                }}
              >
                {rank.length === 0 ? (
                  <li>Ninguém venceu ainda</li>
                ) : (
                  rank.map((r, i) => (
                    <li key={r.name + i}>
                      {r.name} —{" "}
                      <span style={{ color: "#1976d2" }}>{r.date}</span>
                    </li>
                  ))
                )}
              </ol>
            </div>
          </>
        )}
        <div
          style={{
            fontSize: "14px",
            marginTop: "12px",
            color: "#888",
            textAlign: "center",
          }}
        >
          Cada rodada: clique para puxar uma carta!
        </div>
      </div>
      {/* Histórico lateral */}
      <div
        style={{
          flex: "0 0 280px",
          maxWidth: 320,
          minWidth: 220,
          padding: "20px 12px",
          background: "#f2f2f2",
          borderRadius: 12,
          height: "520px",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ fontWeight: "bold", fontSize: "17px", marginBottom: 8 }}>
          Histórico
        </div>
        <div
          ref={historyRef}
          style={{
            flex: 1,
            overflowY: "auto",
            background: "#fff",
            borderRadius: 7,
            padding: "8px 10px",
            boxShadow: "0 2px 8px #bbb3",
            fontSize: "15px",
            minHeight: "290px",
            maxHeight: "420px",
          }}
        >
          <ul style={{ paddingLeft: 16, margin: 0 }}>
            {history.length === 0 ? (
              <li>Comece a partida!</li>
            ) : (
              history.map((h, i) => <li key={i}>{h}</li>)
            )}
          </ul>
        </div>
      </div>
      {/* Animacao de fadeIn, heal, defense */}
      <style>{`
        @keyframes fadeIn {0%{opacity:0;transform:scale(.9);}100%{opacity:1;transform:scale(1);}}
        @keyframes healAnim {from{filter:drop-shadow(0 0 8px #ffd60077);}to{filter:drop-shadow(0 0 30px #ffd600ee);}}
        @keyframes defAnim {from{filter:drop-shadow(0 0 8px #00bcd477);}to{filter:drop-shadow(0 0 30px #00bcd4ee);}}
      `}</style>
    </div>
  );
}

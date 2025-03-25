const timer = require("./src/utils/timer.js");
const Player = require("./src/models/player.js");
const WebSocket = require("ws");
const port = process.env.PORT || 8080;
const server = new WebSocket.Server({ port });
const GAME_TIME = 180; // number
let players = {};
let singlePlayers = {}; // TODO : Implement this for the single player mode might no be needed.
let gameRunning = false; // not used at the moment
let playerCounter = 0;
let time = 0;
let singlePlayer = false;
/**
 * @type {Player[]}
 */
let activePlayers = [];
let runningTimer = false;
let pausedTimer = false;

// Sets a tick sending the time to the front end every 500ms also sends the player data
setInterval(() => {
  time = timer.getElapseTime(pausedTimer);
  if (time > -1) {
    remainingTime = GAME_TIME - time;
    if (remainingTime == 0) {
      timer.resetTimer();
    }
    // console.log("Time Remaining", remainingTime);
    broadcast({ type: "time", remainingTime, activePlayers }); // send the time to the front end if -1 meaning the timer is not running, this sends also the active player data we are interested in the health and score
  }
}, 1000);

server.on("connection", (ws) => {
  if (singlePlayer && Object.keys(players).length > 0) {
    ws.send(
      JSON.stringify({
        type: "error",
        message: "Single Player Mode: Only one player allowed",
      })
    );
    setTimeout(() => ws.close(), 100);
    return;
  }

  if (!singlePlayer && Object.keys(players).length >= 4) {
    ws.send(JSON.stringify({ type: "error", message: "Game is full" }));
    setTimeout(() => ws.close(), 100);
    console.log("Game is full"); // should send a message to the front end
    return;
  }

  playerCounter++;

  const playerId = `player${playerCounter}`;

  let spawnPoints = [
    { x: 1314, y: 30 },
    { x: 30, y: 30 },
    { x: 30, y: 708 },
    { x: 1314, y: 708 },
  ];

  if (!singlePlayer) {
    players[playerId] = {
      playerId: playerId,
      name: null,
      x: spawnPoints[(playerCounter - 1) % spawnPoints.length].x,
      y: spawnPoints[(playerCounter - 1) % spawnPoints.length].y,
      hp: 100,
      direction:
        spawnPoints[(playerCounter - 1) % spawnPoints.length].y < 100
          ? "down"
          : "up",
      ws,
    };
  } else {
    const playerIndex = Object.keys(players).length; // Get the current number of players
    const spawnPoint = spawnPoints[playerIndex % spawnPoints.length]; // Assign spawn point based on player index
    console.log("Spawn Point", spawnPoint, "for player:", playerId);
    players[playerId] = {
      playerId: playerId,
      name: null,
      x: spawnPoint.x,
      y: spawnPoint.y,
      hp: 100,
      direction: spawnPoint.y < 100 ? "down" : "up",
      ws,
    };
  }

  ws.send(JSON.stringify({ type: "assignPlayerId", playerId }));

  // It will broadcast the player data but only the real player
  broadcastLobby();

  ws.on("message", (message) => {
    const data = JSON.parse(message);
    if (data.type === "gameMode") {
      if (data.mode === "single") {
        console.log("Single Player Mode selected ");
        singlePlayer = true;
      }
      if (data.mode === "multi") {
        console.log("Multi Player Mode selected ");
        singlePlayer = false;
      }
    }
    // SINGLE PLAYER MODE
    if (data.type === "startSinglePlayer") {
      console.log("Single Player Game started");
      singlePlayers = data.players; // Get the single player data from the front end
      gameRunning = true;
      singlePlayers.forEach((player, i) => {
        addNewNpcPlayer(player, i);
        console.log("Tank has been spawned", player.name);
      });
      setTimeout(() => {
        console.log("broadcasting single player lobby");
        broadcastLobby();
      }, 100);
      broadcast({
        type: "singlePlayersToDraw",
        players: getPlayersWithoutWs(),
      });
    }

    if (data.type === "singlePlayersCreated") {
    }

    if (data.type === "singlePlayerLoadedFE") {
      gameRunning = true;
      console.log("Single Player Game Started with ", data.players);
      broadcast({ type: "singlePlayerLoaded" });
    }

    if (data.type === "timer") {
      timerOperations(data.status);
    }

    if (data.type === "selectName") {
      players[playerId].name = data.name;
      activePlayers.forEach((player) => {
        if (player.playerId === playerId) {
          player.name = data.name;
        }
      });
      broadcastLobby();
    }

    if (data.type === "sendUpdateHud") {
      broadcast({
        type: "updateHud",
        playerId: data.playerId,
        healthLost: data.healthLost,
      });
    }

    // TODO:  Handle this for the single player mode
    if (data.type === "startNextRound") {
      console.log("Next Round");
      // activePlayers = []; // clear the active players

      if(!singlePlayer){
      let playersWithoutWs = getPlayersWithoutWs();
      } else {
        let playersWithoutWs = singlePlayers;
      }
      console.log(  "Players without ws from restart ", playersWithoutWs);
      broadcast({
        type: "nextRound",
        players: playersWithoutWs,
        fullReset: data.fullReset,
        resetBy: data.resetBy,
      });

      //TODO: start the next round
    }

    if (data.type === "sendPauseGame") {
      broadcast({ type: "pauseGame", whoPaused: data.whoPaused });
      // console.log("Game Paused");
    }

    if (data.type === "sendResumeGame") {
      broadcast({ type: "resumeGame" });
      // console.log("Game Resumed");
    }

    if (data.type === "sendQuitNotifier") {
      broadcast({
        type: "quitNotifier",
        quittingPlayer: data.quittingPlayer,
        quittingPlayerId: data.quittingPlayerId,
      });
      // console.log("Player Quit");
    }

    if (data.type === "sendWinNotifier") {
      broadcast({
        type: "winNotifier",
        winner: data.winner,
        winnerScore: data.winnerScore,
      });
      // console.log("Game Over");
    }

    if (data.type === "updateScoreboard") {
      // TODO: Implement this for the single player mode
      broadcast({
        type: "globalUpdateScoreboard",
        playerName: data.playerName,
        playerScore: data.score,
        playerHealth: data.health,
      });
    }

    if (data.type === "move") {
      if (!players[data.playerId]) return; // Ensure player exists
      players[data.playerId].x += data.x;
      players[data.playerId].y += data.y;
      players[data.playerId].direction = data.direction;
      //  Add updated player position to the player object
      broadcast({
        type: "move",
        playerId: data.playerId,
        direction: data.direction,
        rotation: data.rotation,
        x: data.x,
        y: data.y,
        players: getPlayersWithoutWs(),
      });
    }

    if (data.type === "shoot") {
      broadcast({
        type: "shoot",
        playerId: data.playerId,
        direction: data.direction,
      });
    }

    if (data.type === "startGame") {
      gameRunning = true;
      console.log("Game Started");
      broadcast({ type: "gameStart", players: getPlayersWithoutWs() });
    }
  });

  ws.on("close", () => {
    console.log("Player Disconnected");
    delete players[playerId];
    console.log("Player Disconnected", playerId);
    if (singlePlayer) {
      playerCounter--;
    }
    players = {};
    players = {};
    activePlayers = [];
    singlePlayers = {};
    singlePlayer = false; // Reset single-player mode
    singlePlayer = false; // reset the single player mode
    broadcastLobby();
  });
});

// FUNCTIONS
function broadcast(data) {
  if (!data.type === "time") {
    console.log("data sent to the front", data);
  }
  server.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(data));
    }
  });
}

function broadcastLobby() {
  console.log("Broadcasting Lobby players in lobby", players.length); // It gets undefined.
  broadcast({ type: "gameState", players: getPlayersWithoutWs() });
}

function getPlayersWithoutWs() {
  if (Object.keys(players).length === 0) {
    console.log("No players in players object");
    return {};
  }
  const playersWithoutWs = {};
  for (const playerId in players) {
    const { ws, ...playerData } = players[playerId];
    playersWithoutWs[playerId] = playerData;
  }
  return playersWithoutWs;
}

function timerOperations(timerSwitch) {
  // console.log("Timer Switch", timerSwitch);
  if (timerSwitch === "start" && !runningTimer && !pausedTimer) {
    runningTimer = true;
    pausedTimer = false;
    timer.startTimer();
  }
  if (timerSwitch === "pause" && runningTimer && !pausedTimer) {
    runningTimer = true;
    pausedTimer = true;
    timer.pauseTimer();
  }
  if (timerSwitch === "resume" && runningTimer && pausedTimer) {
    runningTimer = true;
    pausedTimer = false;
    timer.resumeTimer();
  }
  if (timerSwitch === "reset") {
    // regardless of the state of the timer it will reset
    runningTimer = true;
    pausedTimer = false;
    timer.resetTimer();
  }
  if (timerSwitch === "stop" && runningTimer) {
    runningTimer = false;
    pausedTimer = false;
    timer.stopTimer();
  }
}

// SINGLE PLAYER MODE PLAYER CREATION
function addNewNpcPlayer(singlePlayer, i) {
  // TODO : Implement the spawn points for the single player mode, hard code them
  const playerId = `player${playerCounter}`;
  const spawnPoints = [
    { x: 1314, y: 30 }, // always player 1
    { x: 30, y: 30 }, // always player 2
    { x: 30, y: 708 }, // always player 3
    { x: 1314, y: 708 }, // always player 4
  ];

  const playerIndex = i; // Get the current number of players
  console.log("Player Index, as from the singPlayer", i);

  const spawnPoint = spawnPoints[playerIndex % spawnPoints.length]; // Assign spawn point based on player index
  console.log("Spawn Point", spawnPoint, "for player:", playerId);

  players[playerId] = {
    playerId: playerId,
    name: singlePlayer.name,
    x: spawnPoint.x,
    y: spawnPoint.y,
    hp: 100,
    direction: spawnPoint.y < 100 ? "down" : "up",
  };
  playerCounter++;
  console.log("Player object ", players[playerId]);
}
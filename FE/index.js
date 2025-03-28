const ws = new WebSocket("ws://localhost:8080");
import { C } from "./src/constants.js";
import { displayMenu, hideMenu } from "./elements/menu.js";
import {
  displayGame,
  gameOver,
  gamePaused,
  gameRunning,
  setGameStatus,
} from "./elements/game.js";
import { displayHUD, updateHUD, updateHUDTimer } from "./elements/hud.js";
import {
  setScoreboard,
  displayScoreboard,
  updateScoreboard,
  hideScoreboard,
  setSinglePlayerScoreboard,
  updateSinglePlayerScoreboard,
} from "./elements/scoreboard.js";
import {
  initializePlayers,
  resetSinglePlayers,
  setSinglePlayerPlayerId,
  resetSinglePlayersRound,
  resetSinglePlayerPositions,
} from "./src/npc.js";
import { displayPause, removePause } from "./elements/pause.js";
import {
  displayGameModeMenu,
  removeGameModeMenu,
} from "./elements/gameMode.js";
import { gameModeSelect, isSinglePlayer } from "./src/utils/buttons.js";
import { displaySingleMenu, removeSingleMenu } from "./elements/singleMenu.js";
import { moveNpc, restartCounter } from "./src/utils/npcAi.js";
import { on, emit } from "./src/utils/eventSystem.js";
// Triggers the shootBullet(pId, direction) function.
on("shootNpcBullet", shootBullet);
const bulletShot = new Audio("./audio/shell_shot.wav");
bulletShot.volume = 0.1;
const bulletExplosion = new Audio("./audio/shell_exp.wav");
bulletExplosion.volume = 1;
const tankExplosion = new Audio("./audio/tank_exp.wav");
tankExplosion.volume = 0.1;

// x, y are the top left corner of the object
// width, height are the dimensions of the object width + x = right side of the object, height + y = bottom of the object
const obstacles = [
  { x: 700, y: 230, width: 71.2, height: 100, image: "./images/rock_1.png" },
  { x: 220, y: 70, width: 96.6, height: 121.65, image: "./images/rock_2.png" },
  { x: 320, y: 480, width: 223.5, height: 235.5, image: "./images/rock_3.png" },
  { x: 1000, y: 40, width: 150, height: 150, image: "./images/rock_4.png" },
  { x: 1095, y: 250, width: 65, height: 85, image: "" },
  { x: 854, y: 477, width: 50, height: 70, image: "" },
  { x: 695, y: 633, width: 100, height: 35, image: "" },
  { x: 940, y: 712, width: 135, height: 40, image: "" },
  { x: 1048, y: 585, width: 115, height: 30, image: "" },
  { x: 370, y: 306, width: 40, height: 35, image: "" },
];

//TODO move y down by about 15 px after redo the image height.
const obstacleHitBoxes = [
  { x: 705, y: 235, width: 60.2, height: 60, image: "./images/rock_1.png" },
  { x: 225, y: 75, width: 85, height: 80, image: "./images/rock_2.png" },
  { x: 325, y: 485, width: 210.5, height: 190, image: "./images/rock_3.png" },
  { x: 1005, y: 45, width: 140, height: 110, image: "./images/rock_4.png" },
  { x: 1100, y: 255, width: 55, height: 50, image: "" },
  { x: 859, y: 482, width: 40, height: 35, image: "" },
  { x: 700, y: 638, width: 90, height: 15, image: "" },
  { x: 945, y: 717, width: 125, height: 15, image: "" },
  { x: 1053, y: 590, width: 105, height: 10, image: "" },
  { x: 375, y: 311, width: 25, height: 15, image: "" },
];

function displayObstacles() {
  const arena = document.getElementById("arena");
  obstacles.forEach((obstacle) => {
    const image = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "image"
    );
    image.setAttribute("x", obstacle.x);
    image.setAttribute("y", obstacle.y);
    image.setAttribute("width", obstacle.width);
    image.setAttribute("height", obstacle.height);
    image.setAttribute("href", obstacle.image);
    image.setAttribute("fill", "gray"); // Change color as needed
    image.setAttribute("boarder", "1px solid black");
    image.classList.add("obstacle"); // Assign class for easy access later

    arena.appendChild(image);
  });
}

const ambientSound = new Audio("./audio/menu_beat_2_27.mp3");
ambientSound.loop = true;
ambientSound.volume = 0.03; // Adjust volume (0.0 to 1.0)

// Disabled background music for now
window.addEventListener("load", () => {
  // ambientSound.play().catch((error) => console.log("Audio playback error:", error));
});
// Play background music on user interaction
document.addEventListener("click", () => {
  // if (ambientSound.paused) {
  //     ambientSound.play().catch((error) => console.log("Audio playback error:", error));
  // }
});

window.onbeforeunload = (event) => {
  hideScoreboard();
  ws.send(
    JSON.stringify({
      type: "sendQuitNotifier",
      quittingPlayer: playerName,
      quittingPlayerId: playerId,
    })
  );
  ws.send(JSON.stringify({ type: "timer", status: "stop" }));
  // setTimeout(() => {}, 100);
  // ws.send(
  //   JSON.stringify({
  //     type: "sendQuitNotifier",
  //     quittingPlayer: playerName,
  //     quittingPlayerId: playerId,
  //   })
  // );
  // ws.send(JSON.stringify({ type: "timer", status: "stop" }));
  // setTimeout(() => {}, 100);
};

let bullets = []; // Array to store active bullets
let lastShotTime = 0;
let bulletDirection = "up";
let bulletImg = "";
const FIRE_RATE = 2000; // 2 seconds between shots
let playerIdList = [];
let playerNameList = [];
let playerId = null;
let isLeader = false;
let playerName = null; // The local players name set by the user
let players = [];
let playerElements = [];
let startButton = document.getElementById("startGame");
let arena = document.getElementById("arena");
let score = 0;
let health = 100;
let time = 0;
let playersAlive = null;
let isRoundOver = false;
let activePlayers = [];
export let singlePlayers = [];
let inGame = false;
let singlePlayerPaused = false;
// let hitSomething = false;
// let hitObstacle = false;

document.addEventListener("DOMContentLoaded", () => {
  displayMenu();
  displayGameModeMenu();

  const nameForm = document.getElementById("nameForm");
  const nameInput = document.getElementById("nameInput");
  const waitingMessage = document.getElementById("waitingMessage");
  const playerNameContainer = document.getElementById("playerNameContainer");
  const gameModeMenu = document.getElementById("gameModeMenu");
  arena = document.getElementById("arena");
  startButton = document.getElementById("startGame");
  const singlePlayerButton = document.getElementById("singlePlayer");
  const multiPlayerButton = document.getElementById("multiPlayer");

  // Selects the game mode for single player.
  gameModeSelect((selectedMode) => {
    if (selectedMode === C.SINGLE_PLAYER) {
      ws.send(JSON.stringify({ type: "gameMode", mode: "single" }));
      removeGameModeMenu();
      displaySingleMenu((npcForm) => {
        removeSingleMenu();
        singlePlayers = initializePlayers(npcForm);
        console.log("Single Players after initialization In the index file", singlePlayers);
        playerName = singlePlayers[0].name;
        ws.send(
          JSON.stringify({ type: "startSinglePlayer", players: singlePlayers })
        );
        playerIdList = []; // Restarts the player list
      });
    } else if (selectedMode === C.MULTI_PLAYER) {
      ws.send(JSON.stringify({ type: "gameMode", mode: "multi" }));
      removeGameModeMenu();
      menu.setAttribute("style", "display: block");
      // updateHUD.getElementById; // Why is this here
    }
  });

  // SEND PLAYER NAME TO THE BACKEND FOR MULTIPLAYER
  nameForm.onclick = (e) => {
    e.preventDefault();
    playerName = nameInput.value.trim();
    for (let i = 6; i < playerId.length; i++) {
      playerName += playerId[i];
    }
    ws.send(JSON.stringify({ type: "selectName", name: playerName }));
  };

  // Multiplayer start button
  startButton.addEventListener("click", () => {
    setGameStatus("game");
    if (
      playerIdList.length >= 2 &&
      playerIdList.length < 5 &&
      playerNameList.length === playerIdList.length
    ) {
      ws.send(JSON.stringify({ type: "startGame" }));
      ws.send(JSON.stringify({ type: "timer", status: "start" }));
    } else {
      alert("Not all players are ready!");
    }
  });
});

// WS LOGIC
ws.onopen = () => {
  console.log("WebSocket connection established");
};

ws.onmessage = (event) => {
  const playersInLobby = document.getElementById("playersInLobby");
  const data = JSON.parse(event.data);

  if (data.type === "error") {
    console.log("Error from the backend: ", data.message);
    alert(data.message);
    ws.close();
    displayGameModeMenu();
  }

  if (data.type === "singlePlayersToDraw") {
    playerNameList = Object.keys(data.players) // populates this list OK
      .map((playerId) => data.players[playerId]?.name)
      .filter((name) => name !== null && name !== undefined);
    playerIdList = Object.keys(data.players); // Populates the list OK
    console.log("Player To the setSinglePlayerId function ", singlePlayers);
    setSinglePlayerPlayerId(singlePlayers, playerIdList);
    ws.send(
      JSON.stringify({ type: "singlePlayerLoadedFE", players: playerNameList })
    );
  }

  if (data.type === "singlePlayerLoaded") {
    //TODO implement a check
    ws.send(JSON.stringify({ type: "timer", status: "start" }));
    ws.send(JSON.stringify({ type: "startGame" }));
  }

  // Handle time input from the backend.
  if (data.type === "time") {
    time = data.remainingTime;
    if (time === 0) {
      console.log("Game Over");
      hideScoreboard();
      setGameStatus("over");
      displayGame();
      restartCounter(); // Resets the multiplayer counter.
      singlePlayers = {}; // Resets the single player object.
      ws.send(JSON.stringify({ type: "timer", status: "stop" }));
      setTimeout(() => {
        window.location.reload();
      }, 3000); // 10,000 milliseconds = 10 seconds TODO change to 10 000 before deployment
    }
  }

  // multiplayer
  if (data.type === "assignPlayerId") {
    playerId = data.playerId;
  }

  // moves the player
  if (data.type === "move") {
    movePlayer(data.playerId, data.direction, data.rotation, data.x, data.y);
  }

  // multiplayer score
  if (data.type === "globalUpdateScoreboard") {
    if (!isSinglePlayer) {
      updateScoreboard(data.playerName, data.playerScore);
    }
  }

  if (data.type === "updateHud") {
    console.log("Updating  HUD from BE data", data);
    if (playerId === data.playerId) {
      health -= data.healthLost;
      updateHUD(score, health, time, playerName);
      let player = document.getElementById(playerId);
      player.style.filter = "brightness(2)";
      setTimeout(() => {
        player.style.filter = "none";
      }, 500);
      const explosionX = player.x.baseVal.value;
      const explosionY = player.y.baseVal.value;
      const explosion = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "image"
      );
      explosion.setAttribute("href", "./images/Explosion52.gif");
      explosion.setAttribute("width", "52");
      explosion.setAttribute("height", "52");
      explosion.setAttribute("x", explosionX);
      explosion.setAttribute("y", explosionY);
      document.getElementById("arena").appendChild(explosion);
      // Remove explosion after 500ms
      setTimeout(() => {
        explosion.remove();
      }, 500);
    }
  }

  if (data.type === "pauseGame") {
    singlePlayerPaused = true;
    for (let bullet of bullets) {
      bullet.element.remove();
    }
    bullets.length = 0;
    setGameStatus("pause");
    console.log("pause timer");
    ws.send(JSON.stringify({ type: "timer", status: "pause" }));
    Object.keys(keys).forEach((key) => {
      keys[key] = false;
    });
    displayPause(gamePaused, data.whoPaused, handlePauseAction);
  }

  if (data.type === "resumeGame") {
    singlePlayerPaused = false;
    setGameStatus("game");
    console.log("resume timer");
    ws.send(JSON.stringify({ type: "timer", status: "resume" }));
    removePause(gamePaused);
  }

  if (data.type === "quitNotifier") {
    setGameStatus("game");
    hideScoreboard();
    removePause(gamePaused);
    if (inGame) {
      if (!isSinglePlayer) {
        alert(
          `Player ${data.quittingPlayer} has quit the game so the game will end now.`
        );
        let quitPlayer = document.getElementById(data.quittingPlayerId);
        quitPlayer.remove();
      }
      //TODO is this required ?
      delete players[playerId];
      playersAlive--;
      setGameStatus("over");
      displayGame();
      ws.send(JSON.stringify({ type: "timer", status: "stop" }));
      setTimeout(() => {
        window.location.reload();
      }, 3000); // 10,000 milliseconds = 10 seconds
      inGame = false;
    }
  }

  if (data.type === "winNotifier") {
    alert(
      `Player ${data.winner} has won the game with a score of ${data.winnerScore}!`
    );
    console.log("stop timer");
    ws.send(JSON.stringify({ type: "timer", status: "stop" }));
    window.location.reload();
  }

  if (data.type === "shoot" && data.playerId !== playerId) {
    shootBullet(data.playerId, data.direction);
  }

  if (data.type === "gameState" && data.players) {
    playerNameList = Object.keys(data.players)
      .map((playerId) => data.players[playerId]?.name)
      .filter((name) => name !== null && name !== undefined);
    playerIdList = Object.keys(data.players);
    if (playerIdList[0] === playerId) {
      isLeader = true;
    }
    if (isLeader) {
      startButton.style.display = "block";
    } else {
      startButton.style.display = "none";
    }
    if (!isSinglePlayer) {
      if (isLeader) {
        if (playerName) {
          playerNameContainer.textContent = `Your name is ${playerName} .`;
          waitingMessage.textContent = `You are the lobby leader.`;
          updateHUD(null, 100, null, playerName);
        } else {
          waitingMessage.textContent = `You are the lobby leader. Please set your name!`;
        }
      } else {
        if (playerName) {
          playerNameContainer.textContent = `Your name is ${playerName} .`;
          waitingMessage.textContent = `Waiting for the lobby leader to start the game.`;
          updateHUD(null, 100, null, playerName);
        } else {
          waitingMessage.textContent = `Please set your name!`;
        }
      }
      playersInLobby.textContent = `Connected players: ${playerIdList.length}`;
    }
  }

  if (data.type === "gameStart") {
    singlePlayerPaused = false;
    inGame = true;
    setGameStatus("game");
    if (gameRunning) {
      if (!isSinglePlayer) {
        setScoreboard(playerNameList);
      } else {
        setSinglePlayerScoreboard(singlePlayers);
      }
      hideMenu();
      displayGame();
      displayHUD();
      if (!isSinglePlayer) {
        updateHUD(score, 100, time, playerName);
      } else {
        updateHUD(
          singlePlayers[0].score,
          singlePlayers[0].hp,
          time,
          singlePlayers[0].name
        );
      }
    }
    displayObstacles();
    let players = Object.values(data.players);
    const playerData = [
      { href: "./images/player1tank.png", x: 1314, y: 30, rotation: 0 },
      { href: "./images/player2tank.png", x: 30, y: 30, rotation: 0 },
      { href: "./images/player3tank.png", x: 30, y: 708, rotation: 180 },
      { href: "./images/player4tank.png", x: 1314, y: 708, rotation: 180 },
    ];
    playersAlive = 0;
    players.forEach((player, index) => {
      if (isSinglePlayer) {
        singlePlayers[index].x = player.x;
        singlePlayers[index].y = player.y;
        singlePlayers[index].direction = player.direction;
      }

      playersAlive++;
      console.log("Adding players alive gameStart", playersAlive);
      if (index < playerData.length) {
        const img = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "image"
        );
        img.setAttribute("href", playerData[index].href);
        img.setAttribute("width", "26");
        img.setAttribute("height", "52");
        img.setAttribute("x", player.x);
        img.setAttribute("y", player.y);
        img.setAttribute("id", player.playerId);
        img.setAttribute(
          "transform",
          `rotate(${playerData[index].rotation} ${playerData[index].x + 13} ${
            playerData[index].y + 26
          })`
        );
        img.classList.add("player");
        if (playerId === player.playerId) {
          if (playerData[index].href === "./images/player1tank.png") {
            bulletImg = "./images/bullet1.png";
          }
          if (playerData[index].href === "./images/player2tank.png") {
            bulletImg = "./images/bullet2.png";
          }
          if (playerData[index].href === "./images/player3tank.png") {
            bulletImg = "./images/bullet3.png";
          }
          if (playerData[index].href === "./images/player4tank.png") {
            bulletImg = "./images/bullet4.png";
          }
        }
        arena = document.getElementById("arena");
        if (arena) {
          arena.appendChild(img);
        } else {
          console.log("Arena does not exist");
        }
        arena.appendChild(img);
      }
    });
    playerIdList.forEach((player) => {
      playerElements.push(document.getElementById(player));
    });
    playerElements.forEach((player) => {
      player.dataset.health = 100;
    });
    requestAnimationFrame(gameLoop);
  }

  // ROUND OVER --RELOAD OK FOR SP kill, not for restart
  if (data.type === "nextRound") {
    console.log(
      "Next Round input from BE",
      data.players,
      data.fullReset,
      data.resetBy
    );

    console.log;
    for (let bullet of bullets) {
      bullet.element.remove();
    }
    bullets.length = 0;
    players = [];
    players = Object.values(data.players);
    console.log("Players in next round", players);

    if (data.fullReset) {
      if (!isSinglePlayer) {
        setGameStatus("game");
        removePause(gamePaused);
        score = 0;
        // restartCounter();
        ws.send(
          JSON.stringify({ type: "updateScoreboard", playerName, score })
        );
        alert(`Game was restarted by player: ${data.resetBy}`);
      }
      console.log("Button restart Game");
    }

    console.log("Kill restart Game");
    isRoundOver = true;

    if (isSinglePlayer) {
      setGameStatus("game");
      removePause(gamePaused);
      singlePlayerPaused = false;
      singlePlayers = resetSinglePlayersRound(singlePlayers);
      console.log("Single Player Round Reset", singlePlayers);
      setSinglePlayerScoreboard(singlePlayers);
    }
  }
};

ws.onerror = (error) => {
  console.error("WebSocket error:", error);
  console.log("stop timer");
  ws.send(JSON.stringify({ type: "timer", status: "stop" }));
};

// GAME LOOP
let lastTime = performance.now();
const targetFPS = 60; // TEMP FPS slow down
const interval = 1000 / targetFPS;
let frameCount = 0;
let fps = 0;
let fpsLastUpdate = performance.now();

function gameLoop(currentTime) {
  let deltaTime = currentTime - lastTime;

  if (deltaTime >= interval) {
    lastTime = currentTime - (deltaTime % interval); // Prevents drift
    // console.log("IS round over", isRoundOver);
    if (isRoundOver) {
      startNextRound();
      restartCounter();
      singlePlayers = resetSinglePlayerPositions(singlePlayers);
    } else {
      displayScoreboard();
      updateHUDTimer(time);
      updateBullets(deltaTime);
      updateLocalPlayer(deltaTime);
      if (isSinglePlayer && !singlePlayerPaused) {
        moveNpc(singlePlayers, deltaTime);
      }
    }
    frameCount++;
    if (currentTime - fpsLastUpdate >= 1000) {
      fps = frameCount;
      frameCount = 0;
      fpsLastUpdate = currentTime;
      console.log(`FPS: ${fps}`); //TODO: reactivate log.
    }
  }
  requestAnimationFrame(gameLoop);
}

function startNextRound() {
  document
    .querySelectorAll("#arena image.player")
    .forEach((player) => player.remove());
  health = 100;

  updateHUD(score, health, time, playerName);

  console.log("Next Round players", players);

  const playerData = [
    { href: "./images/player1tank.png", x: 1314, y: 30, rotation: 0 },
    { href: "./images/player2tank.png", x: 30, y: 30, rotation: 0 },
    { href: "./images/player3tank.png", x: 30, y: 708, rotation: 180 },
    { href: "./images/player4tank.png", x: 1314, y: 708, rotation: 180 },
  ];
  console.log("Players, being generated", players);
  playersAlive = 0;
  console.log("Players alive after reset ", playersAlive);
  players.forEach((player, index) => {
    console.log("Player in next round", player);
    console.log("Players adding to allive list", playersAlive);
    playersAlive++; // TDO check homany are allive
    if (index < playerData.length) {
      const img = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "image"
      );
      img.setAttribute("href", playerData[index].href);
      img.setAttribute("width", "26");
      img.setAttribute("height", "52");
      img.setAttribute("x", playerData[index].x);
      img.setAttribute("y", playerData[index].y);
      img.setAttribute("id", player.playerId); //TODO: the backend is not sending the correct playerId here
      img.classList.add("player");
      if (playerId === player.playerId) {
        if (playerData[index].href === "./images/player1tank.png") {
          bulletImg = "./images/bullet1.png";
        }
        if (playerData[index].href === "./images/player2tank.png") {
          bulletImg = "./images/bullet2.png";
        }
        if (playerData[index].href === "./images/player3tank.png") {
          bulletImg = "./images/bullet3.png";
        }
        if (playerData[index].href === "./images/player4tank.png") {
          bulletImg = "./images/bullet4.png";
        }
      }
      arena = document.getElementById("arena");
      if (arena) {
        arena.appendChild(img);
      }
      arena.appendChild(img);
    }
  });

  console.log("playerIdList after restart", playerIdList);
  console.log("playerNameList after restart", playerIdList.length);

  playerIdList.forEach((player) => {
    console.log("Player in for each IDList log ", player);
    console.log(
      "Player elements before next round",
      document.getElementById(player)
    );
    playerElements.push(document.getElementById(player));
  });

  console.log("Player elements after next round", playerElements);

  playerElements.forEach((player) => {
    if (player) {
      console.log("Player before data set", player);
      player.dataset.health = 100;
    } else {
      console.warn("Null player element found in playerElements");
    }
  });

  isRoundOver = false;
}

const keys = {
  ArrowUp: false,
  ArrowDown: false,
  ArrowLeft: false,
  ArrowRight: false,
  w: false,
  a: false,
  s: false,
  d: false,
};

document.addEventListener("keydown", (e) => {
  if (keys[e.key]) return; // Prevent repeated keydown events
  if (gameRunning && !gamePaused) {
    keys[e.key] = true;
  }
  // Esc to pause game
  if (e.key === "Escape") {
    if (gameRunning && !gamePaused) {
      hideScoreboard();
      ws.send(JSON.stringify({ type: "sendPauseGame", whoPaused: playerName }));
    }
  }
  if (e.key === "Tab") {
    e.preventDefault(); // Prevents default tab behavior (switching focus)
    displayScoreboard();
  }
  if (e.key === " ") {
    if (gameRunning && !gamePaused) {
      const now = Date.now();
      if (now - lastShotTime > FIRE_RATE) {
        if (bulletDirection) {
          // Ensure a valid direction before shooting
          lastShotTime = now; // Update before shooting
          shootBullet(playerId, bulletDirection);
        } else {
        }
      }
    }
  }
});

document.addEventListener("keyup", (e) => {
  keys[e.key] = false;
});

function isColliding(x, y, width, height) {
  for (const obstacle of obstacleHitBoxes) {
    if (checkRectCollision(x, y, width, height, obstacle)) {
      return true;
    }
  }
  return false;
}

function checkRectCollision(x1, y1, width1, height1, obstacle) {
  const obstacleX = parseFloat(obstacle.x);
  const obstacleY = parseFloat(obstacle.y);
  const obstacleWidth = parseFloat(obstacle.width);
  const obstacleHeight = parseFloat(obstacle.height);

  const obstacleLeft = obstacleX;
  const obstacleRight = obstacleX + obstacleWidth;
  const obstacleTop = obstacleY;
  const obstacleBottom = obstacleY + obstacleHeight;

  const objectLeft = x1;
  const objectRight = x1 + width1;
  const objectTop = y1;
  const objectBottom = y1 + height1;

  const isColliding = !(
    objectRight < obstacleLeft ||
    objectLeft > obstacleRight ||
    objectBottom < obstacleTop ||
    objectTop > obstacleBottom
  );
  return isColliding;
}

// Send player movement to the BE
function sendPlayerMove(x, y, direction, rotation) {
  let player = document.getElementById(playerId);
  if (player !== null) {
    ws.send(
      JSON.stringify({
        type: "move",
        playerId: playerId,
        x,
        y,
        direction: direction,
        rotation: rotation,
      })
    );
    if (isSinglePlayer) {
      // Update the singlePlayer array of NPCs
      singlePlayers[0].x += x;
      singlePlayers[0].y += y;
      singlePlayers[0].direction = direction;
      singlePlayers[0].rotation = rotation;
    }
  }
}

// Get player movement type to be sent to the BE.
function updateLocalPlayer(deltaTime) {
  const moveSpeed = (C.MOVE_SPEED * deltaTime) / (1000 / 60);
  const diagonalMoveSpeed = (C.DIAGONAL_MOVE_SPEED * deltaTime) / (1000 / 60);
  // Handle diagonal movement first (since it's the higher-priority check)
  if ((keys.ArrowUp && keys.ArrowLeft) || (keys.w && keys.a)) {
    sendPlayerMove(-diagonalMoveSpeed, -diagonalMoveSpeed, "upleft", -45);
  } else if ((keys.ArrowUp && keys.ArrowRight) || (keys.w && keys.d)) {
    sendPlayerMove(diagonalMoveSpeed, -diagonalMoveSpeed, "upright", 45);
  } else if ((keys.ArrowDown && keys.ArrowLeft) || (keys.s && keys.a)) {
    sendPlayerMove(-diagonalMoveSpeed, diagonalMoveSpeed, "downleft", -135);
  } else if ((keys.ArrowDown && keys.ArrowRight) || (keys.s && keys.d)) {
    sendPlayerMove(diagonalMoveSpeed, diagonalMoveSpeed, "downright", 135);
  }
  // Now handle the regular movement (up, down, left, right, angle)
  else if (keys.ArrowUp || keys.w) {
    sendPlayerMove(0, -moveSpeed, "up", 0);
  } else if (keys.ArrowDown || keys.s) {
    sendPlayerMove(0, moveSpeed, "down", 180);
  } else if (keys.ArrowLeft || keys.a) {
    sendPlayerMove(-moveSpeed, 0, "left", -90);
  } else if (keys.ArrowRight || keys.d) {
    sendPlayerMove(moveSpeed, 0, "right", 90);
  }
  // If we leave it here it will update on player movement
  if (isSinglePlayer && !singlePlayerPaused) {
    moveNpc(singlePlayers, deltaTime);
  }
}

// Moves the player locally
function movePlayer(id, direction, rotation, addX, addY) {
  let player = document.getElementById(id);
  if (id === playerId) {
    bulletDirection = direction;
  }
  if (player === null) {
    return;
  }
  let currentX = parseFloat(player.getAttribute("x"));
  let currentY = parseFloat(player.getAttribute("y"));
  let newX = Math.max(
    0,
    Math.min(C.ARENA_SIZE_X - C.PLAYER_SIZE_X, currentX + addX)
  );
  let newY = Math.max(
    0,
    Math.min(C.ARENA_SIZE_Y - C.PLAYER_SIZE_Y, currentY + addY)
  );
  // **Check if the new position collides with an obstacle**
  if (!isColliding(newX, newY, C.PLAYER_SIZE_X, C.PLAYER_SIZE_Y)) {
    player.setAttribute("x", newX);
    player.setAttribute("y", newY);
  }
  player.setAttribute(
    "transform",
    `rotate(${rotation} ${newX + C.PLAYER_SIZE_X / 2} ${
      newY + C.PLAYER_SIZE_Y / 2
    })`
  );
}
// Bullets are created OK.
function shootBullet(pId, direction) {
  if (!direction) return;
  if (!isSinglePlayer) {
    if (pId === playerId) {
      ws.send(JSON.stringify({ type: "shoot", playerId, direction }));
    }
  }
  bulletShot.currentTime = 0;
  bulletShot
    .play()
    .catch((error) => console.log("Audio playback error:", error));
  const player = document.getElementById(pId);
  const bullet = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "image"
  );
  let bulletX = parseFloat(player.getAttribute("x")) + 8;
  let bulletY = parseFloat(player.getAttribute("y")) - 15;
  let velocityX = 0,
    velocityY = 0,
    angle = 0;

  switch (direction) {
    case "left":
      bulletX -= 34;
      bulletY += 34;
      angle = -90;
      velocityX = -C.BULLET_SPEED;
      break;
    case "right":
      bulletX += 34;
      bulletY += 34;
      angle = 90;
      velocityX = C.BULLET_SPEED;
      break;
    case "down":
      bulletX += 0;
      bulletY += 68;
      angle = 180;
      velocityY = C.BULLET_SPEED;
      break;
    case "upleft":
      bulletX += -20;
      bulletY += 15;
      angle = -45;
      velocityX = -C.BULLET_SPEED;
      velocityY = -C.BULLET_SPEED;
      break;
    case "upright":
      bulletX += 20;
      bulletY += 15;
      angle = 45;
      velocityX = C.BULLET_SPEED;
      velocityY = -C.BULLET_SPEED;
      break;
    case "downleft":
      bulletX -= 18;
      bulletY += 52;
      angle = -135;
      velocityX = -C.BULLET_SPEED;
      velocityY = C.BULLET_SPEED;
      break;
    case "downright":
      bulletX += 18;
      bulletY += 52;
      angle = 135;
      velocityX = C.BULLET_SPEED;
      velocityY = C.BULLET_SPEED;
      break;
    case "up":
    default:
      velocityY = -C.BULLET_SPEED;
      break;
  }

  let bulletImage = bulletImg;

  if (playerId === pId) {
    bulletImage = bulletImg;
  } else {
    let tankImage = player.getAttribute("href"); // CHECK THIS IS OK
    switch (tankImage) {
      case "./images/player1tank.png":
        bulletImage = "./images/bullet1.png";
        break;
      case "./images/player2tank.png":
        bulletImage = "./images/bullet2.png";
        break;
      case "./images/player3tank.png":
        bulletImage = "./images/bullet3.png";
        break;
      case "./images/player4tank.png":
        bulletImage = "./images/bullet4.png";
        break;
    }
  }

  bullet.setAttribute("href", bulletImage);
  bullet.setAttribute("width", "10");
  bullet.setAttribute("height", "14");
  bullet.setAttribute("x", bulletX);
  bullet.setAttribute("y", bulletY);
  bullet.setAttribute(
    "transform",
    `rotate(${angle} ${bulletX + 5} ${bulletY + 7})`
  );
  document.getElementById("bullet-container").appendChild(bullet);
  bullets.push({
    shooter: pId,
    element: bullet,
    x: bulletX,
    y: bulletY,
    vx: velocityX,
    vy: velocityY,
  });
}

// How to tie this with the NPCs TODO: bug here

function checkBulletCollision(bullet) {
  const testPlayerElements = Object.values(playerElements);
  for (const player of testPlayerElements) {
    if (player) {
      const bulletBox = bullet.element.getBBox();
      const playerBox = player.getBBox();
      let isHit = isOverlapping(bulletBox, playerBox); // This works
      if (isHit) {
        if (player.id !== bullet.shooter) {
          handlePlayerHit(player, bullet); // Pass bullet position to explosion
          return { hitSomething: true, deleteBullet: true };
        }
      }
    }
  }

  return { hitSomething: false, deleteBullet: false };
}

// function checkBulletCollision(bullet) {
//   let hitSomething = false;
//   let deleteBullet = false;
//   const testPlayerElements = Object.values(playerElements);

//   testPlayerElements.forEach((player) => {
//     if (player) {
//       const bulletBox = bullet.element.getBBox();
//       const playerBox = player.getBBox();
//       // console.log("player box", playerBox, "player id", player.id); // Gets ok for single player
//       // console.log("bullet box", bulletBox);

//       let isHit = isOverlapping(bulletBox, playerBox); // This works
//       console.log(" Player is Hit", isHit);

//       if (isHit) {
//         console.log(
//           "Player.id from collision check",
//           player,
//           "other Id ",
//           playerId
//         );
//         if (player.id !== bullet.shooter) {
//           console.log("Player hit:", player.id, "bullet:", bullet.shooter);
//           handlePlayerHit(player, bullet); // Pass bullet position to explosion
//           hitSomething = true;
//           deleteBullet = true;
//           return { hitSomething, deleteBullet };
//         }
//       }
//     }
//   });
//   return { hitSomething: false, deleteBullet: false };
// }

function isOverlapping(box1, box2) {
  return !(
    (
      box1.x + box1.width <= box2.x || // box1 is to the left of box2
      box1.x >= box2.x + box2.width || // box1 is to the right of box2
      box1.y + box1.height <= box2.y || // box1 is above box2
      box1.y >= box2.y + box2.height
    ) // box1 is below box2
  );
}
// TODO : update the player score, hp and kill animation.
function handlePlayerHit(player, bullet) {
  if (isSinglePlayer) {
    const explosionX = player.x.baseVal.value;
    const explosionY = player.y.baseVal.value;
    const explosion = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "image"
    );

    singlePlayers.forEach((singlePlayer, index) => {
      if (bullet.shooter === singlePlayer.playerId) {
        singlePlayers[index].score += 10;
        updateSinglePlayerScoreboard(
          singlePlayers[index].name,
          singlePlayers[index].score,
          singlePlayers[index].hp
        );
      }
      if (player.id === singlePlayer.playerId) {
        singlePlayers[index].hp -= 20;
        updateSinglePlayerScoreboard(
          singlePlayers[index].name,
          singlePlayers[index].score,
          singlePlayers[index].hp
        );

        if (singlePlayers[index].hp <= 0) {
          let destroyedTarget = "";
          singlePlayers.forEach((singlePlayer, index) => {
            if (singlePlayer.playerId === bullet.shooter) {
              singlePlayers[index].score += 50;
              updateSinglePlayerScoreboard(
                singlePlayers[index].name,
                singlePlayers[index].score,
                singlePlayers[index].hp
              );
              console.log("New target set Primary", singlePlayers[index]);
              destroyedTarget = singlePlayers[index].target;
              singlePlayers[index].target = "";
            }
            singlePlayers.forEach((singlePlayer, index) => {
              if (
                singlePlayer.target === destroyedTarget &&
                destroyedTarget != ""
              ) {
                singlePlayers[index].target = "";
              }
            });
          });
          const tankExplosion = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "image"
          );
          tankExplosion.setAttribute("href", "./images/Explosion53.gif");
          tankExplosion.setAttribute("width", "100"); // Adjust size as needed
          tankExplosion.setAttribute("height", "100");
          // Center explosion on tank
          const tankX = player.x.baseVal.value - 25; // Offset to center
          const tankY = player.y.baseVal.value - 25; // Offset to center
          tankExplosion.setAttribute("x", tankX);
          tankExplosion.setAttribute("y", tankY);
          // Add explosion to the arena
          document.getElementById("arena").appendChild(tankExplosion);
          setTimeout(() => {
            console.log("Player removed", player);
            player.remove();
            playersAlive--;
            // TODO handle single player
            delete players[player.id]; // Remove from the players object

            console.log("Players Alive Single player Removed", playersAlive);
            if (playersAlive === 1) {
              console.log(
                "last player standing",
                playerId,
                "can not be",
                player.id
              );
              // if (playerId != player.id) {
              //   console.log("need to update score 50", playerName);
              //   score += 50;
              //   ws.send(
              //     JSON.stringify({
              //       type: "updateScoreboard",
              //       playerName,
              //       score,
              //     })
              //   );
              //   console.log(
              //     "start next round Single player",
              //     playerId,
              //     player.id
              //   );
              // }
              ws.send(JSON.stringify({ type: "startNextRound" }));
            }
          }, 100);
          // Remove explosion after 800ms for a more dramatic effect
          setTimeout(() => {
            tankExplosion.remove();
          }, 800);
        } else {
          // Use normal explosion for non-lethal hits (Bullet impact)
          explosion.setAttribute("href", "./images/Explosion52.gif");
          explosion.setAttribute("width", "52");
          explosion.setAttribute("height", "52");
          explosion.setAttribute("x", explosionX);
          explosion.setAttribute("y", explosionY);
          bulletExplosion.play();
          ws.send(
            JSON.stringify({
              type: "updateScore",
              playerId: bullet.shooter,
              score: 10,
            })
          );
          ws.send(
            JSON.stringify({ type: "updateHp", playerId: player.id, hp: 20 })
          );
          document.getElementById("arena").appendChild(explosion);
          setTimeout(() => {
            explosion.remove();
          }, 500);
        }
        player.style.filter = "brightness(2)";
        setTimeout(() => {
          player.style.filter = "none";
        }, 500);
      }
    });
    updateHUD(
      singlePlayers[0].score,
      singlePlayers[0].hp,
      time,
      singlePlayers[0].name
    );
  }

  // multiplayer path and player
  if (bullet.shooter === playerId) {
    player.dataset.health -= 20;
    player.setAttribute("data-health", player.dataset.health);
    // Apply glow effect
    player.style.filter = "brightness(2)";
    setTimeout(() => {
      player.style.filter = "none";
    }, 500);
    score += 10;
    if (!isSinglePlayer) {
      updateHUD(score, health, time, playerName);
    }
    ws.send(
      JSON.stringify({
        type: "sendUpdateHud",
        playerId: player.id,
        healthLost: 20,
      })
    );
    ws.send(JSON.stringify({ type: "updateScoreboard", playerName, score }));
    // Determine explosion position based on bullet impact
    const explosionX = player.x.baseVal.value;
    const explosionY = player.y.baseVal.value;
    const explosion = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "image"
    );

    // Multiplayer path
    if (player.dataset.health <= 0) {
      const tankExplosion = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "image"
      );
      tankExplosion.setAttribute("href", "./images/Explosion53.gif");
      tankExplosion.setAttribute("width", "100"); // Adjust size as needed
      tankExplosion.setAttribute("height", "100");
      // Center explosion on tank
      const tankX = player.x.baseVal.value - 25; // Offset to center
      const tankY = player.y.baseVal.value - 25; // Offset to center
      tankExplosion.setAttribute("x", tankX);
      tankExplosion.setAttribute("y", tankY);
      // Add explosion to the arena
      document.getElementById("arena").appendChild(tankExplosion);
      setTimeout(() => {
        player.remove();
        // TODO handle single player
        delete players[player.id]; // Remove from the players object
        playersAlive--;
        if (playersAlive === 1) {
          if (playerId != player.id) {
            score += 50;
            ws.send(
              JSON.stringify({ type: "updateScoreboard", playerName, score })
            );
            ws.send(JSON.stringify({ type: "startNextRound" }));
          }
        }
      }, 100);
      // Remove explosion after 800ms for a more dramatic effect
      setTimeout(() => {
        tankExplosion.remove();
      }, 800);
    } else {
      // Use normal explosion for non-lethal hits (Bullet impact)
      explosion.setAttribute("href", "./images/Explosion52.gif");
      explosion.setAttribute("width", "52");
      explosion.setAttribute("height", "52");
      explosion.setAttribute("x", explosionX);
      explosion.setAttribute("y", explosionY);
      bulletExplosion.play();
      //TODO update the player score for single player
      ws.send(
        JSON.stringify({
          type: "updateScore",
          playerId: bullet.shooter,
          score: 10,
        })
      );
      ws.send(
        JSON.stringify({ type: "updateHp", playerId: player.id, hp: 20 })
      ); // reduce health by 20
      // Add explosion to the arena
      document.getElementById("arena").appendChild(explosion);
      // Remove explosion after 500ms
      setTimeout(() => {
        explosion.remove();
      }, 500);
    }
  }
}

function updateBullets(deltaTime) {
  for (let i = bullets.length - 1; i >= 0; i--) {
    let bullet = bullets[i];
    let deltaFactor = deltaTime / 16.67; // Normalize frame time
    bullet.x += bullet.vx * deltaFactor;
    bullet.y += bullet.vy * deltaFactor;
    let hitObstacle = false;
    let { hitSomething, deleteBullet } = checkBulletCollision(bullet);

    if (isColliding(bullet.x, bullet.y, 10, 14)) {
      hitSomething = true;
      hitObstacle = true;
      bulletExplosion.currentTime = 0;
      bulletExplosion
        .play()
        .catch((error) => console.log("Audio playback error:", error));
    }

    if (hitSomething && hitObstacle) {
      const explosionX = bullet.x - 13;
      const explosionY = bullet.y - 13;
      const explosion = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "image"
      );
      explosion.setAttribute("href", "./images/Explosion52.gif");
      explosion.setAttribute("width", "52");
      explosion.setAttribute("height", "52");
      explosion.setAttribute("x", explosionX);
      explosion.setAttribute("y", explosionY);

      document.getElementById("arena").appendChild(explosion);
      // Remove explosion after 500ms
      setTimeout(() => {
        explosion.remove();
      }, 500);
    }

    if (hitSomething || deleteBullet) {
      bullet.element.remove();
      bullets.splice(i, 1);
      continue;
    }

    bullet.element.setAttribute("x", bullet.x);
    bullet.element.setAttribute("y", bullet.y);
    let angle = parseFloat(
      bullet.element.getAttribute("transform").match(/rotate\((-?\d+)/)[1]
    );
    bullet.element.setAttribute(
      "transform",
      `rotate(${angle} ${bullet.x + 5} ${bullet.y + 7})`
    );

    // Remove bullet if out of bounds T
    if (bullet.x < 0 || bullet.x > 1344 || bullet.y < 0 || bullet.y > 768) {
      bullet.element.remove();
      bullets.splice(i, 1);
    }
  }
}

function handlePauseAction(action) {
  if (action === "resume") {
    ws.send(JSON.stringify({ type: "sendResumeGame" }));
    ws.send(JSON.stringify({ type: "timer", status: "resume" }));
  }
  if (action === "restart") {
    // TODO HANDLE single player for button
    ws.send(
      JSON.stringify({
        type: "startNextRound",
        fullReset: true,
        resetBy: playerName,
      })
    );
    if (isSinglePlayer) {
      singlePlayers = resetSinglePlayers(singlePlayers);
      setSinglePlayerScoreboard(singlePlayers);
      updateHUD(singlePlayers[0].score, singlePlayers[0].hp, time, playerName);
      ws.send(
        JSON.stringify({
          type: "startNextRound",
          fullReset: true,
          resetBy: playerName,
        })
      );
    }
    ws.send(JSON.stringify({ type: "timer", status: "reset" }));
  }

  if (action === "quit") {
    ws.send(
      JSON.stringify({
        type: "sendQuitNotifier",
        quittingPlayer: playerName,
        quittingPlayerId: playerId,
      })
    );
    ws.send(JSON.stringify({ type: "timer", status: "stop" }));
  }
}

let content = "";

export function updateScoreboard(playerName, playerScore) {
  var playerDiv = document.getElementById(playerName);
  playerDiv.innerHTML = "";
  playerDiv.innerHTML = `Player: ${playerName} Score: ${playerScore}`;
}

export function setScoreboard(playerNames) {
  var scoreboard = document.getElementById("scoreboard");
  playerNames.forEach((playerName) => {
    content += `
        <div id="${playerName}">Player: ${playerName} Score: 0</div>
        `;
  });
  scoreboard.innerHTML = content;
}

export function setSinglePlayerScoreboard(singlePlayers) {
  content = ""; // clears content just in case
  var scoreboard = document.getElementById("scoreboard");
  console.log("we have the scoreboard", scoreboard);
  singlePlayers.forEach((player) => {
    content += `
        <div id="${player.name}">Player: ${player.name} Score: 0 Health: 100 </div>
        `;
  });
  scoreboard.innerHTML = content;
}

export function updateSinglePlayerScoreboard(
  playerName,
  playerScore,
  playerHealth
) {
  var playerDiv = document.getElementById(playerName);
  playerDiv.innerHTML = "";
  playerDiv.innerHTML = `Player: ${playerName} Score: ${playerScore} Health: ${playerHealth}`;
}

export function displayScoreboard() {
  var scoreboard = document.getElementById("scoreboard");
  scoreboard.style.display = "block";
}

export function hideScoreboard() {
  var scoreboard = document.getElementById("scoreboard");
  scoreboard.style.display = "none";
  console.log("Scoreboard hidden");
}

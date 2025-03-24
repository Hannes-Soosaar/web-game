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
  console.log("Setting single player scoreboard", singlePlayers);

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
  console.log(
    "Updating single player scoreboard",
    playerName,
    playerScore,
    playerHealth
  );
  var playerDiv = document.getElementById(playerName);
  playerDiv.innerHTML = "";
  playerDiv.innerHTML = `Player: ${playerName} Score: ${playerScore} Health: ${playerHealth}`;
}

export function displayScoreboard() {
  var scoreboard = document.getElementById("scoreboard");
  scoreboard.style.display = "block";
  console.log("Scoreboard displayed");
  // Hide scoreboard after 5 sec
  //   setTimeout(() => {
  //     scoreboard.style.display = "none";
  //   }, 5000);
}

//TODO  if time permits fix this has limited effect due to the game still running, when quit is selected
export function hideScoreboard() {
  var scoreboard = document.getElementById("scoreboard");
  scoreboard.style.display = "none";
  console.log("Scoreboard hidden");
}

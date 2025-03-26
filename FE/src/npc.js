/*
This file take the input from the userForm that is submitted
and create the the singlePlayers array.
*/

import { NPC } from "./models/npc.js";

/**
 * @typedef {Object} playerForm
 * @property {boolean} isPlayer - Whether the player is a human player.
 * @property {string} playerName - The player's name.
 * @property {number} npc - The player's NPC ID.
 * @property {number} difficulty - The player's difficulty level.
 * @property {number} strategy - The player's strategy level.
 *
 */

class playerForm {
  constructor(
    isPlayer = false,
    playerName = "",
    npc = 0,
    difficulty = 0,
    strategy = 0
  ) {
    this.isPlayer = isPlayer;
    this.playerName = playerName;
    this.npc = npc;
    this.difficulty = difficulty;
    this.strategy = strategy;
  }
}

/**
 * Initialize players from player forms.
 * @param {playerForm[]} playerForms - Array of playerForm objects.
 * @returns {NPC[]} Array of NPC objects.
 */
export function initializePlayers(playerForms) {
  /**
   * Array of NPC objects.
   * @type {NPC[]}
   */
  let singlePlayers = [];
  let counter = 1;
  playerForms.forEach((playerForm) => {
    singlePlayers.push(
      /**
       * Create a player.
       * @param {string} playerId - The npc's ID.
       * @param {string} name - The npc's name.
       * @param {number} x - The npc's x-coordinate.
       * @param {number} y - The npc's y-coordinate.
       * @param {number} hp - The npc's health points.
       * @param {string} direction - The npc's direction.
       * @param {number} rotation - The npc's direction.
       * @param {number} score - The npc's score.
       * @param {number} difficulty - The npc's health.
       * @param {number} strategy - The npc's health.
       * @param {string} target - The npc's next targets playerID
       * @param {number} actionSequence[] - The npc's sequence of actions // nee to remove the first object after each move.
       */
      new NPC(
        counter,
        playerForm.playerName,
        0,
        0,
        100,
        "",
        0,
        0,
        playerForm.difficulty,
        playerForm.strategy,
        "",
        null
      )
    );
    counter++;
  });

  console.log("Single players after initialization:", singlePlayers);
  singlePlayers.forEach((player, index) => {
    // setUniqueActionSequence(player);
  });

  return singlePlayers;
}

export function setSinglePlayerPlayerId(singlePlayers, playerIdList) {
  console.log("Single player before values set", singlePlayers);
  singlePlayers.forEach((player, index) => {
    player.playerId = playerIdList[index];
  });

  console.log("Single player after values set", singlePlayers);
  return singlePlayers;
}
//TODO update to the latest version with the correct amount of fields.
export function resetSinglePlayers(singlePlayers) {
  singlePlayers.forEach((player) => {
    player.x = 0;
    player.y = 0;
    player.hp = 100;
    player.rotation = 0;
    player.score = 0;
    player.target = "";
    // player.actionSequence = [];
  });
  console.log("Single player after reste", singlePlayers);
  return singlePlayers;
}

export function resetSinglePlayersRound(singlePlayers) {
  singlePlayers.forEach((player) => {
    player.hp = 100;
    player.target = "";
  });
  console.log("Single player after reset round", singlePlayers);
  return singlePlayers;
}

// This should reset the spawn points.
export function resetSinglePlayerPositions(singlePlayers) {
  console.log("Resetting player positions");
  const spawnPoints = [
    { x: 1314, y: 30 }, // always player 1
    { x: 30, y: 30 }, // always player 2
    { x: 30, y: 708 }, // always player 3
    { x: 1314, y: 708 }, // always player 4
  ];
  singlePlayers.forEach((player, index) => {
    singlePlayers[index].x = spawnPoints[index].x;
    singlePlayers[index].y = spawnPoints[index].y;
    singlePlayers[index].direction = spawnPoints[index].y < 100 ? "down" : "up";
  });

  console.log("Single player", singlePlayers);
  return singlePlayers;
}

// export function setUniqueActionSequence(player) {
//   player.actionSequence = [
//     { name: "fireRate", value: 100 },
//     { name: "action", value: -1 },
//     { name: "actionDuration", value: 15 },
//     { name: "actions", value: ["a", "w", "d", "s"] },
//   ].map((item) => ({ ...item })); // Clone each object to ensure uniqueness
// }

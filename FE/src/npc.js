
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
      new NPC(counter, playerForm.playerName, 0, 0, 100, "", 0, playerForm.difficulty, playerForm.strategy,null,[])
    );
    counter++;
  });
  return singlePlayers;
}


// export function npcsMove(state, npcs) {
//   npcs.forEach((npc) => {
//     if (npc.difficulty === 0) {
//       // easy
//       npc.moveEasy(state);
//     } else if (npc.difficulty === 1) {
//       // medium
//       npc.moveMedium(state);
//     } else if (npc.difficulty === 2) {
//       // hard
//       npc.moveHard(state);
//     }
//   });
// }



export function setSinglePlayerPlayerId(singlePlayers, playerIdList) {
  singlePlayers.forEach((player, index) => {
    player.playerId = playerIdList[index];
  })
  console.log("single Players", singlePlayers);
  return singlePlayers;
}
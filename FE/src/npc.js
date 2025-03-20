// handles npc interactions
import { NPC } from "./models/npc.js";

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
      new NPC(counter, playerForm.playerName, 0, 0, 100, "", 0, playerForm.difficulty, playerForm.strategy)
    );
    counter++;
  });
  return singlePlayers;
}
//

export function npcsMove(state, npcs) {
  npcs.forEach((npc) => {
    if (npc.difficulty === 0) {
      // easy
      npc.moveEasy(state);
    } else if (npc.difficulty === 1) {
      // medium
      npc.moveMedium(state);
    } else if (npc.difficulty === 2) {
      // hard
      npc.moveHard(state);
    }
  });
}




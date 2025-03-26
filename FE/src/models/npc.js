// holds the NPC models for the singlePlayerGame mode

export class NPC {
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
  constructor(
    playerId = null,
    name = "",
    x = 0,
    y = 0,
    hp = 100,
    direction = "",
    rotation = 0,
    score = 0,
    difficulty = 0,
    strategy = 0,
    target = "",
    actionSequence = null 
  ) {
    this.playerId = playerId; // named playerId instead of npcId to use the multiplayer structures where possible.
    this.name = name;
    this.x = x;
    this.y = y;
    this.hp = hp;
    this.direction = direction;
    this.rotation = rotation;
    this.score = score;
    this.difficulty = difficulty;
    this.strategy = strategy;
    this.target = target;
    this.actionSequence = actionSequence
  }
}

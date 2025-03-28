export const C = {
  ARENA_SIZE_X: 1344,
  ARENA_SIZE_Y: 768,
  MOVE_SPEED: 2,
  DIAGONAL_MOVE_SPEED: 2 / Math.sqrt(2),
  PLAYER_SIZE_X: 26,
  PLAYER_CENTER_X: 13,
  PLAYER_SIZE_Y: 52,
  PLAYER_CENTER_Y: 26,
  BULLET_SPEED: 5, //Reduced bullet speed
  SINGLE_PLAYER: 1,
  MULTI_PLAYER: 2,

  // Variables for the game that are not used but should be refactored
  NPC_EASY: 1,
  NPC_MEDIUM: 2,
  NPC_HARD: 3,
  LEFT: "a",
  RIGHT: "d",
  UP: "w",
  DOWN: "s",
  SHOOT: "f", // tracks target and shoots
  UP_RIGHT: "e",
  UP_LEFT: "q",
  DOWN_RIGHT: "c",
  DOWN_LEFT: "z",
  STOP: "o", // should shoot if stopped
  IDLE: "i",
  QUARTER: 15, // 0.25 seconds at 60 fps
  HALF: 30, // 0.5 seconds at 60 fps
  SECOND: 60, // 1 second at 60 fps
  TWO_SECONDS: 120, // 2 seconds at 60 fps
  MOVE_CIRCLE_RIGHT: ["d", "s", "a", "w"],
  MOVE_CIRCLE_LEFT: ["a", "s", "d", "w"],
  MOVE_RIGHT_SHOOT: ["d", "f", "a"],
  MOVE_LEFT_SHOOT: ["a", "f", "d"],
  SHOOT_IDLE: ["f", "i"],
  IDLE_SHOOT: ["i", "f"],
  EASY_OPTIONS: ["a", "d", "w", "s", "f", "i"],
  MEDIUM_OPTIONS: ["a", "d", "w", "s", "f", "e", "q", "z", "c", "i"],
  HARD_OPTIONS: ["a", "d", "w", "s", "f", "e", "q", "z", "c"],
};
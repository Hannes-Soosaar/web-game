// create a map that holds the logic that the NPC will follow until the next move
import { getRandomTargets } from "../utils/rnd.js";
import { C } from "../constants.js";
import { emit } from "../utils/eventSystem.js";
import {
  isColliding,
  isOutOfBoundsX,
  isOutOfBoundsY,
} from "../utils/collisionsSinglePlayer.js";
import { ActionSequence } from "../models/actions.js";
let counter = 0;
const moveSpeed = 2;
// Default move speed if not set differently
let moveX = C.MOVE_SPEED;
let moveY = C.MOVE_SPEED;
let moveDiag = C.DIAGONAL_MOVE_SPEED;

// const diagonalMoveSpeed = 1.5;

// On startup a random target is selected afterwards first kill the closest target is selected
export function moveNpc(singlePlayers, deltaTime) {
  // singlePlayers = getRandomTargets(singlePlayers);
  if (counter === 0) {
    singlePlayers = getRandomTargets(singlePlayers);
    singlePlayers.forEach((player, index) => {
      player.actionSequence = null;
    });
    counter++;
  } else {
    singlePlayers.forEach((player, index) => {
      if (index !== 0) {
        movePlayer(player, singlePlayers);
      }
    });
  }
}

function movePlayer(player, singlePlayers) {
  if (player.target === "") {
    selectTarget(player.playerId, singlePlayers);
  }

  console.log("Moving player", player, "with target", player.target);
  if (player.actionSequence === null) {
    player.actionSequence = new ActionSequence();
    // console.log(
    //   "Action sequence is null, setting new sequence",
    //   player.actionSequence
    // );
  }
  console.log("Player Durations", player.actionSequence.actionDuration);
  // sets the default values.
  let minDistance = 100; // do not get closer to a target than
  let evading = false;
  let speedCoefficient = 1;
  let difficulty = 1;
  let fireAccuracy = 1;
  let fireAngle = 0;
  let fireSpeed = 1;
  let fireAngleAccuracy = 0;
  let isCollidingObjectX = false;
  let isCollidingObjectY = false;
  let isCollidingObjectXY = false;
  let inRange = false;
  let target = [];

  // modifies the default by difficulty
  if (player.difficulty === "1") {
    speedCoefficient = 0.75;
    fireAccuracy = 0.75;
    fireAngleAccuracy = 0;
    fireSpeed = 0.75;
    difficulty = 1;
  } else if (player.difficulty === "2") {
    speedCoefficient = 1;
    fireAccuracy = 1;
    fireAngleAccuracy = 0.75;
    fireSpeed = 1;
    difficulty = 2;
  } else if (player.difficulty === "3") {
    speedCoefficient = 1.25;
    fireAccuracy = 1;
    fireAngleAccuracy = 1;
    fireSpeed = 1.25;
    difficulty = 3;
  }

  // Modifies the  default by difficulty and strategy
  moveX = C.MOVE_SPEED * speedCoefficient * 0.75;
  moveY = C.MOVE_SPEED * speedCoefficient * 0.75;
  moveDiag = C.DIAGONAL_MOVE_SPEED * speedCoefficient * 0.75;

  if (
    player.actionSequence.actions.length === 0 ||
    player.actionSequence.actions === null
  ) {
    // console.log("The Players Next Actions object is empty or null");
  } else {
    // console.log(
    //   "The value playerNextActionsOnjet is:",
    //   player.actionSequence.actions
    // );
  }

  if (
    player.actionSequence.action === "" ||
    player.actionSequence.action === null ||
    player.actionSequence.action === -1
  ) {
    // console.log("The playerActionObject value is empty or null");
    setAction(player); // TODO set some new actions, based on the strategy, possibly save in const
  } else {
    // console.log(
    // "The Player Action object  value is:",
    // player.actionSequence.action
    // );
  }

  if (
    player.actionSequence.actionDuration <= 0 ||
    player.actionSequence.actionDuration === null
  ) {
    setAction(player);
    updatedActionDuration(player);
  } else {
  }
  // This will remain the old way
  if (
    player.actionSequence.fireRate === 0 ||
    player.actionSequence.fireRate === null
  ) {
  }

  if (player.actionSequence.action === "i") {
    player.actionSequence.actionDuration -= 1;
  }

  if (player.actionSequence.fireRate < 200) {
    player.actionSequence.fireRate += fireSpeed;
  }

  if (
    player.actionSequence.action === "w" &&
    player.actionSequence.actionDuration >= 0
  ) {
    // UP
    player = moveUp(player);
    player.actionSequence.actionDuration -= 1;
  }
  if (
    player.actionSequence.action === "s" &&
    player.actionSequence.actionDuration >= 0
  ) {
    // DOWN
    player = moveDown(player);
    player.actionSequence.actionDuration -= 1;
  }
  if (
    player.actionSequence.action === "a" &&
    player.actionSequence.actionDuration >= 0
  ) {
    // LEFT
    console.log("Moving left");
    player = moveLeft(player);
    player.actionSequence.actionDuration -= 1;
  }
  if (
    player.actionSequence.action === "d" &&
    player.actionSequence.actionDuration >= 0
  ) {
    // RIGHT
    console.log("Moving right");
    player = moveRight(player);
    player.actionSequence.actionDuration -= 1;
  }
  if (
    player.actionSequence.action === "q" &&
    player.actionSequence.actionDuration >= 0
  ) {
    // UP_LEFT
    console.log("Moving up left");
    player = moveUpLeft(player);
    player.actionSequence.actionDuration -= 1;
  }
  if (
    player.actionSequence.action === "e" &&
    player.actionSequence.actionDuration >= 0
  ) {
    // UP_RIGHT
    console.log("Moving up right");
    player = moveUpRight(player);
    player.actionSequence.actionDuration -= 1;
  }
  if (
    player.actionSequence.action === "c" &&
    player.actionSequence.actionDuration >= 0
  ) {
    // DOWN_RIGHT
    console.log("Moving down right");
    player = moveDownRight(player);
    player.actionSequence.actionDuration -= 1;
  }
  if (
    player.actionSequence.action === "z" &&
    player.actionSequence.actionDuration >= 0
  ) {
    // DOWN_LEFT
    console.log("Moving down left");
    player = moveDownLeft(player);
    player.actionSequence.actionDuration -= 1;
  }
  if (
    player.actionSequence.action === "i" &&
    player.actionSequence.actionDuration >= 0
  ) {
    // IDLE
    console.log("Idle");
    player.actionSequence.actionDuration -= 1;
  }

  if (player.target !== "" && player.actionSequence.action === "f") {
    console.log("Hunting");
    player.actionSequence.actionDuration -= 1;
    target = getTarget(player.target, singlePlayers);
    if (target === null) {
      console.log("target is null");
      return;
    }
    // stores the direction of the target
    let x = player.x - target.x;
    let y = player.y - target.y;
    let centeredOnX = false;
    let centeredOnY = false;

    let attackRange = player.strategy * 100; // low range is 300, medium range is 400, high range is 500
    // console.log("attack range", attackRange, "for player:", player.playerId);
    let inRange = false;
    let distance = Math.sqrt(x * x + y * y);

    //TODO  update this check
    if (Math.abs(y) < 1) {
      centeredOnY = true;
    } else {
      centeredOnY = false;
    }

    //TODO  update this check
    if (Math.abs(x) < 1) {
      centeredOnX = true;
    } else {
      centeredOnX = false;
    }

    // +x is enemy on left
    // -x is enemy on right
    // -y is enemy below
    // +y is enemy above
    // If the player is in range of the target then the npc player will turn to the target and attack

    // TODO: make the tracking smoother.

    if (distance < attackRange && player.actionSequence.action === "f") {
      // TODO: add angles to the fire rate for different difficulties.
      inRange = true;
      if (centeredOnX && y < 10) {
        player.direction = "down";
        player.rotation = 180;
      }
      if (centeredOnX && y > 10) {
        player.direction = "up";
        player.rotation = 0;
      }
      if (centeredOnY && x < 10) {
        player.direction = "right";
        player.rotation = 90;
      }
      if (centeredOnY && x > 10) {
        player.direction = "left";
        player.rotation = -90;
      }
    }

    // normalize the move speed.
    if (distance > attackRange) {
      inRange = false;
    }
    // reverse the move speed.
    if (distance < minDistance) {
      //  TODO setAction and Actions to Evade.
      moveX = moveX * -1;
      moveY = moveY * -1;
      moveDiag = moveDiag * -1;
      evading = true;
    }

    if (distance > minDistance) {
      moveX = Math.abs(moveX);
      moveY = Math.abs(moveY);
      moveDiag = Math.abs(moveDiag);
      evading = false;
    }

    if (x < 0 && y < 0 && !inRange && !centeredOnX && !centeredOnY) {
      player = moveDownRight(player);
      // console.log("moving down right", player.playerId);
    } else if (x < 0 && y > 0 && !inRange && !centeredOnX && !centeredOnY) {
      player = moveUpRight(player);
      // console.log("moving up right", player.playerId);
    } else if (x > 0 && y > 0 && !inRange && !centeredOnX && !centeredOnY) {
      player = moveUpLeft(player);
      // console.log("moving up left", player.playerId);
    } else if (x > 0 && y < 0 && !inRange && !centeredOnX && !centeredOnY) {
      player = moveDownLeft(player);
      // console.log("moving down left", player.playerId);
    } else if (x < 0 && !inRange) {
      player = moveRight(player);
      // console.log("moving right", player.playerId);
    } else if (x > 0 && !inRange) {
      player = moveLeft(player);
      // console.log("moving left", player.playerId);
    } else if (y < 0 && !inRange) {
      player = moveDown(player);
      // console.log("moving down", player.playerId);
    } else if (y > 0 && !inRange) {
      player = moveUp(player);
      // console.log("moving up", player.playerId);
    } else {
      // console.log("Doing nothing");
    }

    // DRAWS THE PLAYER ELEMENT
    let playerElement = document.getElementById(player.playerId);
    if (!playerElement) {
      // console.error(`Element with ID "${player.playerId}" not found.`);
      return;
    }
    player.x = isOutOfBoundsX(player.x); // sets the x coordinate on the player element  set the value to bounds
    player.y = isOutOfBoundsY(player.y); // sets the y coordinate on the player element  set the value to bounds
    playerElement.setAttribute("x", player.x.toString());
    playerElement.setAttribute("y", player.y.toString());
    playerElement.setAttribute(
      "transform",
      `rotate(${player.rotation} ${player.x + C.PLAYER_CENTER_X} ${
        player.y + C.PLAYER_CENTER_Y
      })`
    );
    console.log(
      " in range",
      inRange,
      "fire rate",
      player.actionSequence.fireRate
    );
    if (inRange && player.actionSequence.fireRate >= 200) {
      emit("shootNpcBullet", player.playerId, player.direction);
      player.actionSequence.fireRate = 0;
    }
  }

  let playerElement = document.getElementById(player.playerId);
  if (!playerElement) {
    // console.error(`Element with ID "${player.playerId}" not found.`);
    return;
  }

  player.x = isOutOfBoundsX(player.x); // sets the x coordinate on the player element  set the value to bounds
  player.y = isOutOfBoundsY(player.y); // sets the y coordinate on the player element  set the value to bounds
  playerElement.setAttribute("x", player.x.toString());
  playerElement.setAttribute("y", player.y.toString());
  playerElement.setAttribute(
    "transform",
    `rotate(${player.rotation} ${player.x + C.PLAYER_CENTER_X} ${
      player.y + C.PLAYER_CENTER_Y
    })`
  );

  if (
    player.actionSequence.action === "i" &&
    player.actionSequence.actionDuration >= 100
  ) {
    player.actionSequence.actionDuration += 1;
    return player;
  }

  return player;
}

function getTarget(targetId, singlePlayers) {
  const targetPlayer = singlePlayers.find(
    (player) => player.playerId === targetId
  );
  if (targetPlayer) {
    // console.log("player returning to get target", targetPlayer);
    return targetPlayer;
  }
  console.log("No player found with targetId:", targetId);
  return null;
}

function selectTarget(npcPlayerId, singlePlayers) {
  let closestTargetId = "";
  let closestPlayer = -1;
  let playerDistance = -1;
  let npcPlayerObject = {};
  singlePlayers.forEach((player, index) => {
    if (player.playerId === npcPlayerId) {
      npcPlayerObject = player;
      if (player.target !== "") {
        return singlePlayers;
      }
    }
  });

  singlePlayers.forEach((player, index) => {
    if (player.playerId !== npcPlayerId && player.target === "") {
      playerDistance = getTargetDistance(npcPlayerObject, player);
      // console.log("player distance", playerDistance);
      if (playerDistance < closestPlayer || closestPlayer === -1) {
        closestPlayer = playerDistance;
        closestTargetId = player.playerId;
      }
    }
  });
  return setNPCTarget(closestTargetId, npcPlayerId, singlePlayers); // Returns the updated singlePlayers array
}

// this can also take in  a player  as long as  myObject.x and myObject.y are valid.
function getTargetDistance(npcPlayerObject, player) {
  let x = npcPlayerObject.x - player.x;
  let y = npcPlayerObject.y - player.y;
  let distance = Math.sqrt(x * x + y * y);
  return distance;
}

function setNPCTarget(targetId, npcPlayerId, singlePlayers) {
  singlePlayers.forEach((player, index) => {
    if (player.playerId === npcPlayerId) {
      singlePlayers[index].target = targetId;
    }
  });
  return singlePlayers;
}

// removes the target from the player not used.
export function removeTarget(targetId, singlePlayers) {
  singlePlayers.forEach((player, index) => {
    if (player.target === targetId) {
      singlePlayers[index].target = "";
    }
  });
  return singlePlayers;
}

//Movements

function moveUpRight(player) {
  let collision = isColliding(
    player.x,
    player.y,
    C.PLAYER_SIZE_X,
    C.PLAYER_SIZE_Y
  );
  if (collision !== "0") {
    player.x += moveDiag;
    player.direction = "right";
    player.rotation = 90;
    // console.log("Collision detected! Movement blocked.");
    return player;
  }
  player.x += moveDiag;
  player.y -= moveDiag;
  player.direction = "upright";
  player.rotation = 45;
  return player;
}

function moveUpLeft(player) {
  let collision = isColliding(
    player.x,
    player.y,
    C.PLAYER_SIZE_X,
    C.PLAYER_SIZE_Y
  );
  if (collision !== "0") {
    // console.log("Collision detected! Movement blocked.");
    player.x -= moveDiag;
    player.direction = "left";
    player.rotation = -90;
    return player;
  }
  player.x -= moveDiag;
  player.y -= moveDiag;
  player.direction = "upleft";
  player.rotation = -45;
  return player;
}

function moveDownRight(player) {
  let collision = isColliding(
    player.x,
    player.y,
    C.PLAYER_SIZE_X,
    C.PLAYER_SIZE_Y
  );
  if (collision !== "0") {
    // console.log("Collision detected! Movement blocked.");
    player.x += moveDiag;
    player.direction = "right";
    player.rotation = 90;
    return player;
  }
  player.x += moveDiag;
  player.y += moveDiag;
  player.direction = "downright";
  player.rotation = 135;
  return player;
}

function moveDownLeft(player) {
  let collision = isColliding(
    player.x,
    player.y,
    C.PLAYER_SIZE_X,
    C.PLAYER_SIZE_Y
  );
  if (collision !== "0") {
    // console.log("Collision detected! Movement blocked.");
    player.x -= moveDiag;
    player.direction = "left";
    player.rotation = -90;
    return player;
  }
  player.x -= moveDiag;
  player.y += moveDiag;
  player.direction = "downleft";
  player.rotation = -135;
  return player;
}

function moveUp(player) {
  let collision = isColliding(
    player.x,
    player.y,
    C.PLAYER_SIZE_X,
    C.PLAYER_SIZE_Y
  );
  if (collision !== "0") {
    // console.log("Collision detected! Movement blocked.");
    player.x += moveX;
    player.direction = "right";
    player.rotation = 90;
    return player;
  }
  player.y -= moveY;
  player.direction = "up";
  player.rotation = 0;
  return player;
}

function moveDown(player) {
  let collision = isColliding(
    player.x,
    player.y,
    C.PLAYER_SIZE_X,
    C.PLAYER_SIZE_Y
  );
  if (collision !== "0") {
    // console.log("Collision detected! Movement blocked.");
    player.x -= moveX;
    player.direction = "left";
    player.rotation = -90;
    return player;
    // move left or right
  }
  player.y += moveY;
  player.direction = "down";
  player.rotation = 180;
  return player;
}

function moveLeft(player) {
  let collision = isColliding(
    player.x,
    player.y,
    C.PLAYER_SIZE_X,
    C.PLAYER_SIZE_Y
  );
  if (collision !== "0") {
    // console.log("Collision detected! Movement blocked.");
    player.y += moveY;
    player.direction = "down";
    player.rotation = 180;
    return player;
    // move down or up
  }
  player.x -= moveY;
  player.direction = "left";
  player.rotation = -90;
  return player;
}

function moveRight(player) {
  let collision = isColliding(
    player.x,
    player.y,
    C.PLAYER_SIZE_X,
    C.PLAYER_SIZE_Y
  );
  if (collision !== "0") {
    // console.log("Collision detected! Movement blocked.");
    player.y += moveY;
    player.direction = "down";
    player.rotation = 180;
    return player;
    // move down or up
  }
  player.x += moveX;
  player.direction = "right";
  player.rotation = 90;
  return player;
}

// Setters and getters for the npc movements

function updatedActionDuration(player) {
  //TODO modify the duration based on the difficulty or other factors ( probably a good idea to go based off of what the current actions is)
  player.actionSequence.actionDuration = 200;
}

function setActions(player) {
  let newActions = [];
  if (player.difficulty === "1") {
    newActions = ["a", "w", "d", "f", "f", "i"]; // for testing
  }
  if (player.difficulty === "2") {
    newActions = ["i", "f", "f", "a", "w", "d"];
  }
  if (player.difficulty === "3") {
    newActions = ["a", "w", "d", "s", "q", "e", "c", "f", "f", "f"];
  }
  // console.log("Setting new actions", newActions);
  player.actionSequence.actions = newActions;
}

//NOT Needed anymore
function getAction(actionObject) {
  let playerAction = actionObject.value;
  return playerAction;
}

// This will set the action once the last action duration has elapsed.
function setAction(player) {
  if (player.actionSequence.actions.length === 0) {
    setActions(player);
  }
  player.actionSequence.action = player.actionSequence.actions.shift(); // remove the first element from the array and sets it as a new value for the current action
  // console.log(
  //   `Set action to "${player.actionSequence.action}" and updated actions array:`,
  //   player.actionSequence.actions
  // );
}
// emits the shoot bullet function to the index.js file
export function shootNpcBullet(pId, playerDirection) {
  emit("shootNpcBullet", pId, playerDirection);
}

export function restartCounter() {
  counter = 0;
}

// Helper texts for the HMTL element
/**
 * Sets attributes for an SVG element by its ID.
 * @param {string} id - The ID of the element to update.
 * @param {Object} attributes - An object containing the attributes to set.
 * @param {string} [attributes.className] - The class name to set for the element.
 * @param {string} [attributes.href] - The href attribute (e.g., for an image source).
 * @param {number} [attributes.width] - The width of the element.
 * @param {number} [attributes.height] - The height of the element.
 * @param {number} [attributes.x] - needs to be a float
 * @param {number} [attributes.y] - needs to be a float
 * @param {string} [attributes.transform] - The transform attribute (e.g., rotation).
 * @param {number} [attributes.dataHealth] - The health value to set in the data-health attribute.
 * @returns {boolean} - Returns true if the element was found and updated, false otherwise.
 */

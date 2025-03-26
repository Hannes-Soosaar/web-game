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
// const diagonalMoveSpeed = 1.5;

// On startup a random target is selected afterwards first kill the closest target is selected
export function moveNpc(singlePlayers, deltaTime) {
  // singlePlayers = getRandomTargets(singlePlayers);
  if (counter === 0) {
    singlePlayers = getRandomTargets(singlePlayers);
    singlePlayers.forEach((player, index) => {
      player.actionSequence = null; // Does not set the value to null
      console.log(" Player action sequence", player.actionSequence);
      console.log("erased action sequence for ", player);
      player.actionSequence = new ActionSequence();
      console.log("created new action sequence for ", player);
    });
    console.log("Players after targets", singlePlayers);
    counter++;
  } else {
    singlePlayers.forEach((player, index) => {
      if (index !== 0) {
        // excludes the non NPC player
        // singlePlayers = selectTarget(player.playerId, singlePlayers); // returns an update array with target set
        // singlePlayers = getRandomTargets(singlePlayers);
        movePlayer(player, singlePlayers);
      }
    });
  }
}

function movePlayer(player, singlePlayers) {
  console.log("Moving player", player, "with target", player.target);
  if (player.actionSequence === null) {
    player.actionSequence = new ActionSequence();
  } else {
    console.log("Messed up!", player.actionSequence);
  }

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
  let moveX = C.MOVE_SPEED * speedCoefficient * 0.75;
  let moveY = C.MOVE_SPEED * speedCoefficient * 0.75;
  let moveDiag = C.DIAGONAL_MOVE_SPEED * speedCoefficient * 0.75;

  let fireCoolDownObject = player.actionSequence.sequence.find(
    (item) => item.name === "fireRate"
  );

  let playerNextActionsObject = player.actionSequence.sequence.find(
    (item) => item.name === "actions"
  );

  let playerActionObject = player.actionSequence.sequence.find(
    (item) => item.name === "action"
  );

  let playerActionDurationObject = player.actionSequence.sequence.find(
    (item) => item.name === "actionDuration"
  );

  // Checks for debugging Values are properly set.
  if (
    !playerNextActionsObject ||
    playerNextActionsObject.value == null ||
    playerNextActionsObject.length === 0
  ) {
    console.log("The Players Next Actions object is empty or null");
  } else {
    console.log(
      "The value playerNextActionsOnjet is:",
      playerNextActionsObject.value
    );
  }

  if (
    !playerActionObject ||
    playerActionObject.value == null ||
    playerActionObject.value === -1
  ) {
    console.log("The playerActionObject value is empty or null");
    setAction(player, playerActionObject, playerNextActionsObject); // TODO set some new actions, based on the strategy, possibly save in const
  } else {
    console.log(
      "The Player Action object  value is:",
      playerActionObject.value
    );
  }

  if (
    !playerActionDurationObject ||
    playerActionDurationObject.value == null ||
    playerActionDurationObject.value === "" ||
    playerActionDurationObject.value <= 0
  ) {
    console.log("The value is empty or null, or less or equal to 0", player);
    setAction(player, playerActionObject, playerNextActionsObject);
    console.log(" updated Actions Values are:", playerActionObject.value);
    updatedActionDuration(player, playerActionDurationObject);
  } else {
    console.log("The Duration value is:", playerActionDurationObject.value);
  }

  if (
    !fireCoolDownObject ||
    fireCoolDownObject.value == null ||
    fireCoolDownObject.value === ""
  ) {
    console.log("The value is empty or null");
  } else {
    console.log("The fire cool down value is:", fireCoolDownObject.value);
  }

  if (playerActionObject.value === "i") {
    // should just be stuck in idle
    playerActionDurationObject.value += 1;
  }

  // getCurrentMove
  // getCurrentMove duration
  // setCurrentMove duration
  // if duration runs out the set the next move from the sequence and new sequence

  if (fireCoolDownObject.value < 100) {
    fireCoolDownObject.value += fireSpeed;
    // console.log("fire cool down", fireCoolDownObject.value);
  }

  if (
    playerActionObject.value === "w" &&
    playerActionDurationObject.value >= 0
  ) {
    // UP
    player = moveUp(player);
    playerActionDurationObject.value -= 1;
  }
  if (
    playerActionObject.value === "s" &&
    playerActionDurationObject.value >= 0
  ) {
    // DOWN
    player = moveDown(player);
    playerActionDurationObject.value -= 1;
  }
  if (
    playerActionObject.value === "a" &&
    playerActionDurationObject.value >= 0
  ) {
    // LEFT
    player = moveLeft(player);
    playerActionDurationObject.value -= 1;
  }
  if (playerActionObject.value === "d") {
    // RIGHT
    player = moveRight(player);
    playerActionDurationObject.value -= 1;
  }
  if (
    playerActionObject.value === "q" &&
    playerActionDurationObject.value >= 0
  ) {
    // UP_LEFT
    player = moveUpLeft(player);
    playerActionDurationObject.value -= 1;
  }
  if (
    playerActionObject.value === "e" &&
    playerActionDurationObject.value >= 0
  ) {
    // UP_RIGHT
    player = moveUpRight(player);
    playerActionDurationObject.value -= 1;
  }
  if (
    playerActionObject.value === "c" &&
    playerActionDurationObject.value >= 0
  ) {
    // DOWN_RIGHT
    player = moveDownRight(player);
    playerActionDurationObject.value -= 1;
  }
  if (
    playerActionObject.value === "z" &&
    playerActionDurationObject.value >= 0
  ) {
    // DOWN_LEFT
    player = moveDownLeft(player);
    playerActionDurationObject.value -= 1;
  }
  if (
    playerActionObject.value === "i" &&
    playerActionDurationObject.value >= 0
  ) {
    // IDLE
    playerActionDurationObject.value -= 1;
  }

  if (player.target !== "" && playerActionObject.value === "f") {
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
    if (Math.abs(y) < 10) {
      centeredOnY = true;
    } else {
      centeredOnY = false;
    }
    //TODO  update this check
    if (Math.abs(x) < 10) {
      centeredOnX = true;
    } else {
      centeredOnX = false;
    }

    // +x is enemy on left
    // -x is enemy on right
    // -y is enemy below
    // +y is enemy above
    // If the player is in range of the target then the npc player will turn to the target and attack

    if (distance < attackRange) {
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

    if (distance > attackRange) {
      inRange = false;
    }

    if (distance < minDistance) {
      //  TODO setAction and Actions to Evade.
      evading = true;
    }

    if (distance > minDistance) {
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
    if (inRange && fireCoolDownObject.value >= 200 / fireSpeed) {
      emit("shootNpcBullet", player.playerId, player.direction);
      fireCoolDownObject.value = 0;
    }
  }

  // if (
  //   playerActionObject.value === "i" &&
  //   playerActionDurationObject.value >= 100
  // ) {
  //   playerActionDurationObject.value += 1;
  //   return player;
  // }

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
    player.x += C.DIAGONAL_MOVE_SPEED;
    player.direction = "right";
    player.rotation = 90;
    // console.log("Collision detected! Movement blocked.");
    return player;
  }
  player.x += C.DIAGONAL_MOVE_SPEED;
  player.y -= C.DIAGONAL_MOVE_SPEED;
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
    player.x -= C.DIAGONAL_MOVE_SPEED;
    player.direction = "left";
    player.rotation = -90;
    return player;
  }
  player.x -= C.DIAGONAL_MOVE_SPEED;
  player.y -= C.DIAGONAL_MOVE_SPEED;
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
    player.x += C.DIAGONAL_MOVE_SPEED;
    player.direction = "right";
    player.rotation = 90;
    return player;
  }
  player.x += C.DIAGONAL_MOVE_SPEED;
  player.y += C.DIAGONAL_MOVE_SPEED;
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
    player.x -= C.DIAGONAL_MOVE_SPEED;
    player.direction = "left";
    player.rotation = -90;
    return player;
  }
  player.x -= C.DIAGONAL_MOVE_SPEED;
  player.y += C.DIAGONAL_MOVE_SPEED;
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
    player.x += C.MOVE_SPEED;
    player.direction = "right";
    player.rotation = 90;
    return player;
  }
  player.y -= C.MOVE_SPEED;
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
    player.x -= C.MOVE_SPEED;
    player.direction = "left";
    player.rotation = -90;
    return player;
    // move left or right
  }
  player.y += C.MOVE_SPEED;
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
    player.y += C.MOVE_SPEED;
    player.direction = "down";
    player.rotation = 180;
    return player;
    // move down or up
  }
  player.x -= C.MOVE_SPEED;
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
    player.y += C.MOVE_SPEED;
    player.direction = "down";
    player.rotation = 180;
    return player;
    // move down or up
  }
  player.x += C.MOVE_SPEED;
  player.direction = "right";
  player.rotation = 90;
  return player;
}

// Setters and getters for the npc movements

function setActionDuration(player, duration) {
  return player;
}

function updatedActionDuration(player, durationsObject) {
  //TODO modify the duration based on the difficulty or other factors ( probably a good idea to go based off of what the current actions is)
  durationsObject.value = 60;
  console.log("Updated Action Duration", durationsObject.value);
}

function setActions(player, playerNextActionsObjet) {
  //TODO based on the player difficulty have some presets.
  let newActions = ["a", "w", "d", "s", "q", "e", "c", "z", "f", "i"]; // for testing
  console.log("Setting new actions", newActions);
  playerNextActionsObjet.value.push(...newActions);
  console.log("ActionsObject", playerNextActionsObjet.value);
}

// Get the currently active action
function getAction(actionObject) {
  let playerAction = actionObject.value;
  return playerAction;
}

// This will set the action once the last action duration has elapsed.
function setAction(player, playerActionObject, playerNextActionsObjet) {
  if (playerNextActionsObjet.length === 0) {
    setActions(player, playerNextActionsObjet);
  }
  playerActionObject.value = playerNextActionsObjet.value.shift(); // removes the first element from the array and sets it as a new value for the current action
}

// emits the shoot bullet function to the index.js file
export function shootNpcBullet(pId, playerDirection) {
  emit("shootNpcBullet", pId, playerDirection);
}

export function restartCounter() {
  counter = 0;
}

function selectTarget(npcPlayerId, singlePlayers) {
  let closestTargetId = "";
  let closestPlayer = -1;
  let playerDistance = -1;
  let npcPlayerObject = {};
  //See if there is a target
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

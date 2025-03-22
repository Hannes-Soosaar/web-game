// holds the logic for AI movement and actions
// the health and score will be handled in the index file.
// create a map that holds the logic that the NPC will follow until the next move
let counter = 0;
const moveSpeed = 2;
const diagonalMoveSpeed = 1.5;

/**
 * Import the list of single-player NPCs.
 * @type {NPC[]} singlePlayers - An array of NPC objects representing single-player characters.
 */
// import {singlePlayers} from '../../index.js';
// pass in the single players element
export function moveNpc(singlePlayers) {
  if (counter === 0) {
    /**
     * Import the list of single-player NPCs.
     * @type {NPC[]} singlePlayers - An array of NPC objects representing single-player characters.
     */
    console.log("single players in the loop", singlePlayers);
    counter++;
  }
  singlePlayers.forEach((player, index) => {
    // skip the first player that is the user
    if (index !== 0) {
      singlePlayers = selectTarget(player.playerId, singlePlayers); // returns an update array with target set
      movePlayer(player, singlePlayers);
      // npcFire(player);
    }
  });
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

  // if no target set a target
  singlePlayers.forEach((player, index) => {
    if (player.playerId !== npcPlayerId) {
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

function getTargetDistance(npcPlayerObject, player) {
  // console.log(
  //   "npcPlayerObject cooridnates",
  //   npcPlayerObject.x,
  //   npcPlayerObject.y
  // );
  // console.log("player coordinates ", player.x, player.y);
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

// removes the target from the player
export function removeTarget(targetId, singlePlayers) {
  singlePlayers.forEach((player, index) => {
    if (player.target === targetId) {
      singlePlayers[index].target = "";
    }
  });
  return singlePlayers;
}

function movePlayer(player, singlePlayers) {
  let moveX = moveSpeed;
  let moveY = moveSpeed;
  let target = [];

  // console.log("Moving player", player);

  if (player.target !== "") {
    // move towards the target
    // get the target coordinates
    target = getTarget(player.target, singlePlayers);

    if (target === null) {
      console.log("target is null");
      return;
    }

    let x = player.x - target.x;
    let y = player.y - target.y;
    // Check the

    if (x < 0) {
      player.x += moveX;
    }
    if (x > 0) {
      player.x -= moveX;
    }
    if (y < 0) {
      player.y += moveY;
    }
    if (y > 0) {
      player.y -= moveY;
    }

    let distance = Math.sqrt(x * x + y * y);
    console.log("distance", distance);
    if (distance < 100) {
      // stop the player
    } else {
      // move the player
    }

    let playerElement = document.getElementById(player.playerId);

    if (!playerElement) {
      console.error(`Element with ID "${player.playerId}" not found.`);
      return;
    }

    // playerElement.setAttribute("x", player.x.toString());
    // playerElement.setAttribute("y", player.y.toString());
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

function moveLeft() {}

function moveRight() {}

function moveUp() {}

function moveDown() {}

// Move use counter  60  move is 1 second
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

function sendPlayerMove(x, y, direction, rotation, playerId) {
  let player = document.getElementById(playerId);
}

function setElementAttributesById(id, attributes) {
  const element = document.getElementById(id);
  if (!element) {
    console.error(`Element with ID "${id}" not found.`);
    return false;
  }

  //DO collision detection here.

  if (attributes.className) {
    element.setAttribute("class", attributes.className);
  }
  if (attributes.href) {
    element.setAttribute("href", attributes.href);
  }
  if (attributes.width !== undefined) {
    element.setAttribute("width", attributes.width.toString());
  }
  if (attributes.height !== undefined) {
    element.setAttribute("height", attributes.height.toString());
  }
  if (attributes.x !== undefined) {
    element.setAttribute("x", attributes.x.toString());
  }
  if (attributes.y !== undefined) {
    element.setAttribute("y", attributes.y.toString());
  }
  if (attributes.transform) {
    element.setAttribute("transform", attributes.transform);
  }
  if (attributes.dataHealth !== undefined) {
    element.setAttribute("data-health", attributes.dataHealth.toString());
  }

  return true;
}

// Get player movement type to be sent to the BE.
function updateLocalPlayer(deltaTime) {
  const moveSpeed = (C.MOVE_SPEED * deltaTime) / (1000 / 60);
  const diagonalMoveSpeed = (C.DIAGONAL_MOVE_SPEED * deltaTime) / (1000 / 60);
  // Handle diagonal movement first (since it's the higher-priority check)
  if ((keys.ArrowUp && keys.ArrowLeft) || (keys.w && keys.a)) {
    // Moves up-left
    sendPlayerMove(-diagonalMoveSpeed, -diagonalMoveSpeed, "upleft", -45);
  } else if ((keys.ArrowUp && keys.ArrowRight) || (keys.w && keys.d)) {
    // Moves up-right
    sendPlayerMove(diagonalMoveSpeed, -diagonalMoveSpeed, "upright", 45);
  } else if ((keys.ArrowDown && keys.ArrowLeft) || (keys.s && keys.a)) {
    // Moves down-left
    sendPlayerMove(-diagonalMoveSpeed, diagonalMoveSpeed, "downleft", -135);
  } else if ((keys.ArrowDown && keys.ArrowRight) || (keys.s && keys.d)) {
    // Moves down-right
    sendPlayerMove(diagonalMoveSpeed, diagonalMoveSpeed, "downright", 135);
  }
  // Now handle the regular movement (up, down, left, right, angle)
  else if (keys.ArrowUp || keys.w) {
    // Moves up
    sendPlayerMove(0, -moveSpeed, "up", 0);
  } else if (keys.ArrowDown || keys.s) {
    // Moves down
    sendPlayerMove(0, moveSpeed, "down", 180);
  } else if (keys.ArrowLeft || keys.a) {
    // Moves left
    sendPlayerMove(-moveSpeed, 0, "left", -90);
  } else if (keys.ArrowRight || keys.d) {
    // Moves right
    sendPlayerMove(moveSpeed, 0, "right", 90);
  }
}

// Difficulty 0: Easy player moves towards the player and attacks if in range ( range is close) does no move just tracks the player at medium distance.
// Difficulty 1: Medium player moves towards the player and attacks if in range (range is medium). after a shot does a random move
// Difficulty 2: Hard player moves towards the player and attacks if in range (range is far) after a shot does a random move and then takes cover.

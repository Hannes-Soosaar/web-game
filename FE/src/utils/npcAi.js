// holds the logic for AI movement and actions
// the health and score will be handled in the index file.
// create a map that holds the logic that the NPC will follow until the next move

import { C } from "../constants.js";
import {
  isColliding,
  isOutOfBoundsX,
  isOutOfBoundsY,
} from "../utils/collisionsSinglePlayer.js";
let counter = 0;
const moveSpeed = 2;
// const diagonalMoveSpeed = 1.5;

/**
 * Import the list of single-player NPCs.
 * @type {NPC[]} singlePlayers - An array of NPC objects representing single-player characters.
 */
export function moveNpc(singlePlayers) {
  if (counter === 0) {
    // console.log("single players in the loop", singlePlayers);
    counter++;
  }
  singlePlayers.forEach((player, index) => {
    if (index !== 0) {
      singlePlayers = selectTarget(player.playerId, singlePlayers); // returns an update array with target set
      movePlayer(player, singlePlayers);
      // npcFire(player);
    }
  });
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

function movePlayer(player, singlePlayers) {
  let moveX = moveSpeed;
  let moveY = moveSpeed;
  let moveDiag = C.DIAGONAL_MOVE_SPEED;
  let isCollidingObjectX = false;
  let isCollidingObjectY = false;
  let isCollidingObjectXY = false;
  let target = [];
  console.log("Calculating move for:", player);

  if (player.target !== "") {
    target = getTarget(player.target, singlePlayers);
    if (target === null) {
      console.log("target is null");
      return;
    }
    // stores the direction of the target
    let x = player.x - target.x;
    let y = player.y - target.y;
    // holds the new coordinate to move to if OK to move. saves and implements the new coordinates.
    let newX = player.x;
    let newY = player.y;

    //TODO: based on the input from the second option change the  attack range.
    let attackRange = player.strategy * 100; // low range is 300, medium range is 400, high range is 500
    console.log("attack range", attackRange, "for player:", player.playerId);
    let inRange = false;

    let distance = Math.sqrt(x * x + y * y);

    if (Math.abs(y) < 1) {
      console.log("centered on y ");
      //  can fire left or right
    }
    if (Math.abs(x) < 1) {
      console.log("centered on x axis");
      // can fire up or down
    }

    if (distance < attackRange) {
      inRange = true;ng
    }





    if (x < 0 && !inRange) {
      player.direction = "right";
      player.rotation = 90;
      newX += moveX;
      console.log(
        "enemy on the right  moving right ",
        player.x,
        "rotation",
        player.rotation
      );
      console.log("Set player rotation X in Range: ", player.rotation);
    }

    if (x > 0 && !inRange) {
      console.log("enemy on the  left  moving left ", player.x);
      player.direction = "left";
      player.rotation = -90;
      newX -= moveX;
      // console.log("newX", newX);
      console.log("Set player rotation X in Range: ", player.rotation);
    }
    if (y < 0 && !inRange) {
      console.log("enemy below moving down ", player.y);
      player.direction = "down";
      player.rotation = -180;
      newY += moveY;
      // console.log("newY", newY);
      console.log("Set player rotation Y in Range: ", player.rotation);
    }
    if (y > 0 && !inRange) {
      console.log("enemy above moving up ", player.y);
      player.direction = "up";
      player.rotation = 0;
      newY -= moveY;
      // console.log("newY", newY);
      console.log("Set player rotation Y in Range: ", player.rotation);
    }

    // COLLISION DETECTION
    const collision = isColliding(newX, newY, C.PLAYER_SIZE_X, C.PLAYER_SIZE_Y);
    console.log("Collision from check function", collision);
    if (collision !== "0") {
      if (isCollidingObjectXY) {
        if (player.direction === "up") {
          console.log("enemy below moving down ", player.y);
          player.direction = "down";
          player.rotation = -180;
          newY += moveY;
          console.log("Set player rotation Collision: ", player.rotation);
          // move player down and left
        }
        if (player.direction === "down") {
          // move player up and right
          console.log("enemy above moving up ", player.y);
          player.direction = "up";
          player.rotation = 0;
          newY -= moveY;
          console.log("Set player rotation Collision: ", player.rotation);
        }
        if (player.direction === "left") {
          player.direction = "right";
          player.rotation = 90;
          newX += moveX;

          console.log("Set player rotation Collision: ", player.rotation);
          // move player right and down
        }
        if (player.direction === "right") {
          console.log("enemy on the  left  moving right ", player.x);
          player.direction = "left";
          player.rotation = -90;
          newX -= moveX;
          console.log("Set player rotation Collision: ", player.rotation);
          // move player left and up
        }
      }
    }
    // COLLISION AVOIDANCE
    // you collided moving

    // if (isCollidingObjectX) {
    //   console.log("collision on X");
    //   if (y < 0 && !inRange) {
    //     player.direction = "down";
    //     player.rotation = -180;
    //     newY += moveY;
    //     newX = player.x;
    //   }
    //   if (y > 0 && !inRange) {
    //     player.direction = "up";
    //     player.rotation = 0;
    //     newY -= moveY;
    //     newX = player.x;
    //   }
    // }
    // if (isCollidingObjectY) {
    //   {
    //     console.log("collision on Y");
    //     if (x < 0 && !inRange) {
    //       player.rotation = 90;
    //       player.direction = "right";
    //       newX += moveX;
    //       newY = player.y;
    //     }
    //     if (x > 0 && !inRange) {
    //       player.rotation = -90;
    //       player.direction = "left";
    //       newX -= moveX;
    //       newY = player.y;
    //     }
    //   }
    // }

    let playerElement = document.getElementById(player.playerId);

    if (!playerElement) {
      console.error(`Element with ID "${player.playerId}" not found.`);
      return;
    }
    console.log("newX", newX);
    console.log("newY", newY);

    player.x = isOutOfBoundsX(newX); // sets the x coordinate on the player element  set the value to bounds
    player.y = isOutOfBoundsY(newY); // sets the y coordinate on the player element  set the value to bounds

    console.log("Set player x", player.x);
    console.log("Set player y", player.y);
    console.log("Set player rotation", player.rotation);

    console.log(
      "Setting Player: ",
      player.playerId,
      "X: ",
      player.x,
      "Y: ",
      player.y,
      "Direction: ",
      player.direction,
      "Rotation: ",
      player.rotation
    );

    playerElement.setAttribute("x", player.x.toString());
    playerElement.setAttribute("y", player.y.toString());
    playerElement.setAttribute(
      "transform",
      `rotate(${player.rotation} ${player.x + C.PLAYER_CENTER_X} ${
        player.y + C.PLAYER_CENTER_Y
      })`
    );
  }

  isCollidingObjectX = false;
  isCollidingObjectY = false;
  isCollidingObjectXY = false;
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

// removes the target from the player
export function removeTarget(targetId, singlePlayers) {
  singlePlayers.forEach((player, index) => {
    if (player.target === targetId) {
      singlePlayers[index].target = "";
    }
  });
  return singlePlayers;
}


function moveUpRight(player) {
  let collision= isColliding(player.x, player.y, C.PLAYER_SIZE_X, C.PLAYER_SIZE_Y);
   if (collision !== "0") {
     console.log("Collision detected! Movement blocked.");
     // move left.
   }
    player.x += C.DIAGONAL_MOVE_SPEED;
    player.y -= C.DIAGONAL_MOVE_SPEED;
    player.direction = "upright";
    player.rotation = 45;
  return player;
}

function moveUpLeft(player) {
  let collision= isColliding(player.x, player.y, C.PLAYER_SIZE_X, C.PLAYER_SIZE_Y);
   if (collision !== "0") {
     console.log("Collision detected! Movement blocked.");
     // mover right
   }
    player.x -= C.DIAGONAL_MOVE_SPEED;
    player.y -= C.DIAGONAL_MOVE_SPEED;
    player.direction = "upleft";
    player.rotation = -45;
  return player;
}

function moveDownRight(player) {
  let collision= isColliding(player.x, player.y, C.PLAYER_SIZE_X, C.PLAYER_SIZE_Y);
  if (collision !== "0") {
    console.log("Collision detected! Movement blocked.");
    // move left
  }
  player.x += C.DIAGONAL_MOVE_SPEED;
  player.y += C.DIAGONAL_MOVE_SPEED;
  player.direction = "downright";
  player.rotation = 135;
  return player
}

function moveDownLeft(player) {
  let collision= isColliding(player.x, player.y, C.PLAYER_SIZE_X, C.PLAYER_SIZE_Y);
  if (collision !== "0") {
    console.log("Collision detected! Movement blocked.");
    // move right
  }
  player.x -= C.DIAGONAL_MOVE_SPEED;
  player.y += C.DIAGONAL_MOVE_SPEED;
  player.direction = "downleft";
  player.rotation = -135;
  return player;
}

function moveUp(player) {
  let collision= isColliding(player.x, player.y, C.PLAYER_SIZE_X, C.PLAYER_SIZE_Y);
  if (collision !== "0") {
    console.log("Collision detected! Movement blocked.");
    // move left or right
  }
  return player;
}

function moveDown(player) {
  let collision= isColliding(player.x, player.y, C.PLAYER_SIZE_X, C.PLAYER_SIZE_Y);
  if (collision !== "0") {
    console.log("Collision detected! Movement blocked.");
    // move left or right
  }
  return player;
}

function moveLeft(player) {
  let collision= isColliding(player.x, player.y, C.PLAYER_SIZE_X, C.PLAYER_SIZE_Y);
  if (collision !== "0") {
    console.log("Collision detected! Movement blocked.");
    // move down or up
  }
  return player;
}

function moveRight(player) {
  let collision= isColliding(player.x, player.y, C.PLAYER_SIZE_X, C.PLAYER_SIZE_Y);
  if (collision !== "0") {
    console.log("Collision detected! Movement blocked.");
    // move down or up
  }

  return player;
}
// function movePlayer(id, direction, rotation, addX, addY) {
//   let player = document.getElementById(id);
//   if (id === playerId) {
//     bulletDirection = direction;
//   }
//   // console.log(`Moving player ${id} ${direction}, X by ${addX}, Y by ${addY}`);
//   if (player === null) {
//     console.log("player not alive, not moving");
//     return;
//   }

// DO not need to do this, it is taken from the player data.
//   let currentX = parseFloat(player.getAttribute("x"));
//   let currentY = parseFloat(player.getAttribute("y"));

// Sets the new position to be in the bounds of the arena
//   let newX = Math.max(
//     0,
//     Math.min(C.ARENA_SIZE_X - C.PLAYER_SIZE_X, currentX + addX)
//   );
//   let newY = Math.max(
//     0,
//     Math.min(C.ARENA_SIZE_Y - C.PLAYER_SIZE_Y, currentY + addY)

//   );
//   // **Check if the new position collides with an obstacle**
//   if (!isColliding(newX, newY, C.PLAYER_SIZE_X, C.PLAYER_SIZE_Y)) {
//     player.setAttribute("x", newX);
//     player.setAttribute("y", newY);
//   } else {
//     //console.log("Collision detected! Movement blocked.");
//   }

//   player.setAttribute(
//     "transform",
//     `rotate(${rotation} ${newX + C.PLAYER_SIZE_X / 2} ${
//       newY + C.PLAYER_SIZE_Y / 2
//     })`
//   );

// }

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

export function restartCounter() {
  counter = 0;
}

// Difficulty 0: Easy player moves towards the player and attacks if in range ( range is close) does no move just tracks the player at medium distance.
// Difficulty 1: Medium player moves towards the player and attacks if in range (range is medium). after a shot does a random move
// Difficulty 2: Hard player moves towards the player and attacks if in range (range is far) after a shot does a random move and then takes cover.

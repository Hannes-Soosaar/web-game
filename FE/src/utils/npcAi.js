// create a map that holds the logic that the NPC will follow until the next move
import { getRandomTargets } from "../utils/rnd.js";
import { C } from "../constants.js";
import { emit } from "../utils/eventSystem.js";
import {
  // getPlayerQuadrant,
  // reactOutOfBounds,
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
let targetSwap = 0;
let minDistance = 150;
let hasTargetLock = false;
let inRange = false;
let evading = false;
let targetAligned = null;
let playerHasLineOfSight = false;
let singlePlayers = null;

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
  } else if (targetSwap == 1000) {
    singlePlayers.forEach((player, index) => {
      singlePlayers = selectTarget(player, singlePlayers);
      console.log("Target Swapped for the closest player", player.name);
      targetSwap = 0;
    });
  } else {
    singlePlayers.forEach((player, index) => {
      if (index !== 0) {
        movePlayer(player, singlePlayers);
      }
    });
  }
  targetSwap++;
}

function movePlayer(player, singlePlayersIn) {
  singlePlayers = singlePlayersIn;
  // console.log("Player before move", player);
  if (player.target === "" || player.target === player.playerId) {
    // TODO: this does not work with two players.
    singlePlayers = getRandomTargets(singlePlayers);
    console.log("Selecting target for player", player.playerId);
  }
  if (player.actionSequence === null) {
    console.log("Player Action Sequence is null");
    player.actionSequence = new ActionSequence();
  }
  if (
    player.actionSequence.actions.length === 0 ||
    player.actionSequence.actions === null
  ) {
    // console.log("The Players Next Actions object is empty or null"); // This is a too common error with the current logic.
    setActions(player);
  }
  // console.log("Player Action Sequence", player.actionSequence.action);
  if (
    player.actionSequence.action === "" ||
    player.actionSequence.action === null ||
    player.actionSequence.action === -1
  ) {
    // console.log("Player Action Sequence is empty");
    setAction(player); // Default is set ot hunt
  }

  let minDistance = 100; // do not get closer to a target than
  evading = false;
  let speedCoefficient = 1;
  let difficulty = 1;
  let fireAccuracy = 1;
  // let fireAngle = 0;
  let fireSpeed = 1;
  let fireAngleAccuracy = 0;
  let target = ""; // why is this an array?
  let targetIdle = false;
  hasTargetLock = false;
  playerHasLineOfSight = false;
  inRange = false;

  // modifies the default by difficulty
  if (player.difficulty === "1") {
    speedCoefficient = 0.75;
    fireAccuracy = 0.75;
    fireAngleAccuracy = 0;
    fireSpeed = 0.75;
    // difficulty = 1; this is probably not needed
    minDistance = 150; // Check to see what effect this has
  } else if (player.difficulty === "2") {
    speedCoefficient = 1;
    fireAccuracy = 1;
    fireAngleAccuracy = 0.75;
    fireSpeed = 1;
    // difficulty = 2; this is probably not needed
    minDistance = 150; // Check to see what effect this has
  } else if (player.difficulty === "3") {
    speedCoefficient = 1.25;
    fireAccuracy = 1;
    fireAngleAccuracy = 1;
    fireSpeed = 1.25;
    // difficulty = 3; this is probably not needed
    minDistance = 150; // Check to see what effect this has
  }

  // Modifies the  default by difficulty and strategy
  moveX = C.MOVE_SPEED * speedCoefficient * 0.75;
  moveY = C.MOVE_SPEED * speedCoefficient * 0.75;
  moveDiag = C.DIAGONAL_MOVE_SPEED * speedCoefficient * 0.75;

  player = verifyActions(player); // sets the next action and updates actions if needed

  if (player.actionSequence.fireRate < 250) {
    player.actionSequence.fireRate += fireSpeed;
  }

  if (player.target !== "" && player.actionSequence.action === "f") {
    player.actionSequence.actionDuration -= 1;
    const target = getTarget(player.target, singlePlayers);
    console.log("Target", target);
    // console.log("Target", target, "For Player", player.name);
    // stores the direction of the target
    let x = player.x - target.x; // should be marked as dx
    let y = player.y - target.y; // should be marked as dy
    // console.log("dx and dy", x, y);

    let centeredOnX = false;
    let centeredOnY = false;
    targetAligned = null;
    let attackRange = player.strategy * 100; // low range is 300, medium range is 400, high range is 500
    console.log("attack range", attackRange, "for player:", player.playerId);
    inRange = false;
    let distance = Math.sqrt(x * x + y * y);

    if (Math.abs(y) < 10) {
      centeredOnY = true;
    } else {
      centeredOnY = false;
    }

    if (Math.abs(x) < 10) {
      centeredOnX = true;
    } else {
      centeredOnX = false;
    }

    if (distance <= attackRange) {
      targetAligned = getAlignmentAngleOfTarget(player, target);
      if (targetAligned === null) {
        console.log("Target Not Aligned");
        hasTargetLock = false;
      } else {
        player.rotation = targetAligned.rotation;
        player.direction = targetAligned.direction;
        hasTargetLock = true;
        inRange = true;
      }
      console.log("Target Aligned", player.rotation, player.direction);
    }

    if (!hasTargetLock) {
      console.log("Getting to range");
      if (distance < minDistance) {
        moveX = moveX * -1;
        moveY = moveY * -1;
        moveDiag = moveDiag * -1;
        player = setCustomAction(player,"s");
        evading = true;
        // console.log("Evading");
      }

      if (distance > minDistance) {
        moveX = Math.abs(moveX);
        moveY = Math.abs(moveY);
        moveDiag = Math.abs(moveDiag);
        evading = false;
      }

      if (x < 0 && y < 0 && !centeredOnX && !centeredOnY) {
        console.log("Moving Down Right");
        player = moveDownRight(player);
      } else if (x < 0 && y > 0 && !centeredOnX && !centeredOnY) {
        console.log("Moving Up Right");
        player = moveUpRight(player);
      } else if (x > 0 && y > 0 && !centeredOnX && !centeredOnY) {
        console.log("Moving Up Left");
        player = moveUpLeft(player);
      } else if (x > 0 && y < 0 && !centeredOnX && !centeredOnY) {
        console.log("Moving Down Left");
        player = moveDownLeft(player);
      } else if (x < 0) {
        console.log("Moving Right");
        player = moveRight(player);
      } else if (x > 0) {
        console.log("Moving Left");
        player = moveLeft(player);
      } else if (y < 0) {
        console.log("Moving Down");
        player = moveDown(player);
      } else if (y > 0) {
        console.log("Moving Up");
        player = moveUp(player);
      } else {
        console.log("Moving no");
        player = setCustomAction(player, "w");
      }

      // DRAWS THE PLAYER ELEMENT
      let playerElement = document.getElementById(player.playerId);

      if (!playerElement) {
        console.error(`Element with ID "${player.playerId}" not found.`);
        return;
      }

      player.x = isOutOfBoundsX(player.x);
      player.y = isOutOfBoundsY(player.y);

      // player = reactOutOfBounds(player); // this made the game worse, getting stuck more often
      playerElement.setAttribute("x", player.x.toString());
      playerElement.setAttribute("y", player.y.toString());
      playerElement.setAttribute(
        "transform",
        `rotate(${player.rotation} ${player.x + C.PLAYER_CENTER_X} ${
          player.y + C.PLAYER_CENTER_Y
        })`
      );
    }

    if (evading === true) {
      console.log("Evading rotation flip", evading);
      if (player.rotation === 0) player.rotation = 180; // Y axis
      if (player.rotation === 180) player.rotation = 0; // Y axis
      if (player.rotation === 90) player.rotation = -90; // X axis
      if (player.rotation === -90) player.rotation = 90; // X axis
      if (player.rotation === 45) player.rotation = -135; // Diagonal
      if (player.rotation === -135) player.rotation = 45; // Diagonal
      if (player.rotation === 135) player.rotation = -45; // Diagonal
      if (player.rotation === -45) player.rotation = 45; // Diagonal
    }

    let playerElement = document.getElementById(player.playerId);
    if (!playerElement) {
      console.error(`Element with ID "${player.playerId}" not found.`);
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

    if (inRange && distance < minDistance && hasTargetLock === false) {
      console.log("In range and not locked");
      player = setCustomAction(player, "d");
    }

    if (
      inRange &&
      player.actionSequence.fireRate >= 200 &&
      hasTargetLock === true
    ) {
      console.log("Firing");
      //TODO: based on player difficulty make it so that there is a chance to not fire
      emit("shootNpcBullet", player.playerId, player.direction);
      player.actionSequence.fireRate = 0;
      // setActions(player, "afterShot");
      overrideActions(player);
    }
    // HUNT LOOP END
  }

  if (evading === true) {
    console.log("Evading rotation flip", evading);
    if (player.rotation === 0) player.rotation = 180; // Y axis
    if (player.rotation === 180) player.rotation = 0; // Y axis
    if (player.rotation === 90) player.rotation = -90; // X axis
    if (player.rotation === -90) player.rotation = 90; // X axis
    if (player.rotation === 45) player.rotation = -135; // Diagonal
    if (player.rotation === -135) player.rotation = 45; // Diagonal
    if (player.rotation === 135) player.rotation = -45; // Diagonal
    if (player.rotation === -45) player.rotation = 45; // Diagonal
  }

  let playerElement = document.getElementById(player.playerId);

  if (!playerElement) {
    console.error(`Element with ID "${player.playerId}" not found.`);
    removeTarget(player.target, singlePlayers);
    return;
  }
  player.x = isOutOfBoundsX(player.x);
  player.y = isOutOfBoundsY(player.y);
  // player = reactOutOfBounds(player);
  playerElement.setAttribute("x", player.x.toString());
  playerElement.setAttribute("y", player.y.toString());
  playerElement.setAttribute(
    "transform",
    `rotate(${player.rotation} ${player.x + C.PLAYER_CENTER_X} ${
      player.y + C.PLAYER_CENTER_Y
    })`
  );

  player = targetCorrection(player); // checks if the target is still valid and un assigns the target.
  return player;
  // MOVE LOOP END
}

//TARGETING FUNCTIONS
function getTarget(targetId, singlePlayers) {
  const targetPlayer = singlePlayers.find(
    (player) => player.playerId === targetId
  );
  if (targetPlayer) {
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

export function removeTarget(targetId, singlePlayers) {
  singlePlayers.forEach((player, index) => {
    if (player.target === targetId) {
      singlePlayers[index].target = "";
    }
  });
  return singlePlayers;
}

function targetCorrection(player) {
  let targetElement = document.getElementById(player.target);
  if (!targetElement) {
    console.error(
      `Target element with ID "${player.target}" not found for player "${player.playerId}". Resetting target.`
    );
    player.target = "";
    return player;
  }
  return player;
}

//MOVEMENT FUNCTIONS
function moveUpRight(player) {
  let collision = isColliding(
    player.x,
    player.y,
    C.PLAYER_SIZE_X,
    C.PLAYER_SIZE_Y
  );
  if (collision === true) {
    player.x -= moveDiag * 3;
    player.y += moveDiag * 3;
    player = reactCollisionObstacle(player);
  } else {
    player.x += moveDiag;
    player.y -= moveDiag;
    player.direction = "upright";
    player.rotation = 45;
  }
  return player;
}

function moveUpLeft(player) {
  let collision = isColliding(
    player.x,
    player.y,
    C.PLAYER_SIZE_X,
    C.PLAYER_SIZE_Y
  );
  if (collision === true) {
    player.x += moveDiag * 3;
    player.y += moveDiag * 3;
    player = reactCollisionObstacle(player);
  } else {
    console.log("is colliding ELSE");
    player.x -= moveDiag;
    player.y -= moveDiag;
    player.direction = "upleft";
    player.rotation = -45;
  }
  return player;
}

function moveDownRight(player) {
  let collision = isColliding(
    player.x,
    player.y,
    C.PLAYER_SIZE_X,
    C.PLAYER_SIZE_Y
  );
  if (collision === true) {
    player.x -= moveDiag * 3;
    player.y -= moveDiag * 3;
    player = reactCollisionObstacle(player);
  } else {
    player.x += moveDiag;
    player.y += moveDiag;
    player.direction = "downright";
    player.rotation = 135;
  }
  return player;
}

function moveDownLeft(player) {
  let collision = isColliding(
    player.x,
    player.y,
    C.PLAYER_SIZE_X,
    C.PLAYER_SIZE_Y
  );
  if (collision === true) {
    player.x += moveDiag * 3;
    player.y -= moveDiag * 3;
    player = reactCollisionObstacle(player);
  } else {
    player.x -= moveDiag;
    player.y += moveDiag;
    player.direction = "downleft";
    player.rotation = -135;
  }
  return player;
}

function moveUp(player) {
  let collision = isColliding(
    player.x,
    player.y,
    C.PLAYER_SIZE_X,
    C.PLAYER_SIZE_Y
  );
  if (collision === true) {
    player.y += moveY * 3;
    player = reactCollisionObstacle(player);
  } else {
    player.y -= moveY;
    player.direction = "up";
    player.rotation = 0;
  }
  return player;
}

function moveDown(player) {
  let collision = isColliding(
    player.x,
    player.y,
    C.PLAYER_SIZE_X,
    C.PLAYER_SIZE_Y
  );
  if (collision === true) {
    player.y -= moveY * 3;
    player = reactCollisionObstacle(player);
  } else {
    console.log("is not colliding");
    player.y += moveY;
    player.direction = "down";
    player.rotation = 180;
  }
  return player;
}

function moveLeft(player) {
  let collision = isColliding(
    player.x,
    player.y,
    C.PLAYER_SIZE_X,
    C.PLAYER_SIZE_Y
  );
  if (collision === true) {
    player.x += moveY * 3;
    player = reactCollisionObstacle(player);
  } else {
    player.x -= moveY;
    player.direction = "left";
    player.rotation = -90;
  }
  return player;
}

function moveRight(player) {
  let collision = isColliding(
    player.x,
    player.y,
    C.PLAYER_SIZE_X,
    C.PLAYER_SIZE_Y
  );
  if (collision === true) {
    player.x -= moveX * 3;
    player = reactCollisionObstacle(player);
  } else {
    player.x += moveX;
    player.direction = "right";
    player.rotation = 90;
  }
  return player;
}

//ACTION FUNCTIONS
function updatedActionDuration(player) {
  if (player.actionSequence.actions === "f") {
    player.actionSequence.actionDuration = 400;
  } else {
    player.actionSequence.actionDuration = 60;
  }
}

// NOT USED,
function getTargetQuadrant(player) {
  const target = getTarget(player.target, singlePlayers);
  const dx = player.x - target.x;
  const dy = player.y - target.y;
  if (dx <= 0 && dy <= 0) {
    // Quadrant 1 downright
    return 4;
  } else if (dx <= 0 && dy >= 0) {
    // Quadrant 2 upright
    return 1;
  } else if (dx >= 0 && dy >= 0) {
    // Quadrant 3 upleft
    return 2;
  } else if (dx >= 0 && dy <= 0) {
    // Quadrant 4 downleft
    return 3;
  } else {
    return 0;
  }
}

function reactCollisionObstacle(player) {
  const quadrant = getPlayerQuadrant(player);
  switch (quadrant) {
    case 1:
      if (player.direction === "down") {
        player = setCustomAction(player, "a");
      } else if (player.direction === "up") {
        player = setCustomAction(player, "s");
      } else if (player.direction === "left") {
        player = setCustomAction(player, "s");
      } else if (player.direction === "right") {
        player = setCustomAction(player, "s");
      } else if (player.direction === "upright") {
        player = setCustomAction(player, "d");
      } else if (player.direction === "upleft") {
        player = setCustomAction(player, "a");
      } else if (player.direction === "downright") {
        player = setCustomAction(player, "d");
      } else if (player.direction === "downleft") {
        player = setCustomAction(player, "a");
      } else {
        console.log("No direction set");
      }
      break;
    case 2:
      if (player.direction === "down") {
        player = setCustomAction(player, "d");
      } else if (player.direction === "up") {
        player = setCustomAction(player, "d");
      } else if (player.direction === "left") {
        player = setCustomAction(player, "s");
      } else if (player.direction === "right") {
        player = setCustomAction(player, "s");
      } else if (player.direction === "upright") {
        player = setCustomAction(player, "d");
      } else if (player.direction === "upleft") {
        player = setCustomAction(player, "a");
      } else if (player.direction === "downright") {
        player = setCustomAction(player, "d");
      } else if (player.direction === "downleft") {
        player = setCustomAction(player, "a");
      } else {
        console.log("No direction set");
      }
      break;
    case 3:
      if (player.direction === "down") {
        player = setCustomAction(player, "d");
      } else if (player.direction === "up") {
        player = setCustomAction(player, "d");
      } else if (player.direction === "left") {
        player = setCustomAction(player, "w");
      } else if (player.direction === "right") {
        player = setCustomAction(player, "w");
      } else if (player.direction === "upright") {
        player = setCustomAction(player, "d");
      } else if (player.direction === "upleft") {
        player = setCustomAction(player, "a");
      } else if (player.direction === "downright") {
        player = setCustomAction(player, "d");
      } else if (player.direction === "downleft") {
        player = setCustomAction(player, "a");
      } else {
        console.log("No direction set");
      }
      break;
    case 4:
      if (player.direction === "down") {
        player = setCustomAction(player, "a");
      } else if (player.direction === "up") {
        player = setCustomAction(player, "a");
      } else if (player.direction === "left") {
        player = setCustomAction(player, "w");
      } else if (player.direction === "right") {
        player = setCustomAction(player, "w");
      } else if (player.direction === "upright") {
        player = setCustomAction(player, "d");
      } else if (player.direction === "upleft") {
        player = setCustomAction(player, "a");
      } else if (player.direction === "downright") {
        player = setCustomAction(player, "d");
      } else if (player.direction === "downleft") {
        player = setCustomAction(player, "a");
      } else {
        console.log("No direction set");
      }
      break;
    default:
      console.warn("Unknown quadrant:", quadrant);
  }
  return player;
}
// REVERTED TO THE OLD LOGIC
function setActions(player) {
  // console.log("Setting actions for player against", target);
  const reactionType = "";
  let newActions = [];
  const targetQuadrant = getTargetQuadrant(player);

  if (
    reactionType === "" ||
    reactionType === null ||
    reactionType === undefined ||
    targetQuadrant === null ||
    targetQuadrant === undefined
  ) {
    if (player.difficulty === "1") {
      newActions = ["f"]; // Default action is attack
    }
    if (player.difficulty === "2") {
      newActions = ["f"]; // Default action is attack
    }
    if (player.difficulty === "3") {
      newActions = ["f"]; // Default action is attack
    }
  } else if ((reactionType = "toRange")) {
    switch (targetQuadrant) {
      case 1:
        if (player.difficulty === "1") {
          newActions = [getBackwardDirection(player)];
        }
        if (player.difficulty === "2") {
          newActions = [getBackwardDirection(player), getLeftDirection(player)];
        }
        if (player.difficulty === "3") {
          newActions = [
            getRightDirection(player),
            getBackwardDirection(player),
            getLeftDirection(player),
          ]; // diagonally backwards and then to the side
        }
        break;
      case 2:
        if (player.difficulty === "1") {
          newActions = [getBackwardDirection(player)];
        }
        if (player.difficulty === "2") {
          newActions = [getBackwardDirection(player), getLeftDirection(player)];
        }
        if (player.difficulty === "3") {
          newActions = [
            getRightDirection(player),
            getBackwardDirection(player),
            getLeftDirection(player),
          ];
        }
        break;
      case 3:
        if (player.difficulty === "1") {
          newActions = [getBackwardDirection(player)];
        }
        if (player.difficulty === "2") {
          newActions = [getBackwardDirection(player), getLeftDirection(player)];
        }
        if (player.difficulty === "3") {
          newActions = [
            getRightDirection(player),
            getBackwardDirection(player),
            getLeftDirection(player),
          ];
        }
        break;
      case 4:
        if (player.difficulty === "1") {
          newActions = [getBackwardDirection(player)];
        }
        if (player.difficulty === "2") {
          newActions = [getBackwardDirection(player), getLeftDirection(player)];
        }
        if (player.difficulty === "3") {
          newActions = [
            getRightDirection(player),
            getBackwardDirection(player),
            getLeftDirection(player),
          ];
        }
        break;
      default:
        console.warn("Unknown quadrant:", targetQuadrant);
        newActions = ["s"];
        break;
    }
  } else if ((reactionType = "afterShot")) {
    switch (targetQuadrant) {
      case 1:
        if (player.difficulty === "1") {
          newActions = [getBackwardDirection(player)];
        }
        if (player.difficulty === "2") {
          newActions = [getLeftDirection(player), getBackwardDirection(player)];
        }
        if (player.difficulty === "3") {
          newActions = [
            getLeftDirection(player),
            getBackwardDirection(player),
            getRightDirection(player),
          ];
        }
        break;
      case 2:
        if (player.difficulty === "1") {
          newActions = [getBackwardDirection(player)];
        }
        if (player.difficulty === "2") {
          newActions = [getLeftDirection(player)];
        }
        if (player.difficulty === "3") {
          newActions = [
            getLeftDirection(player),
            getBackwardDirection(player),
            getRightDirection(player),
          ];
        }
        break;
      case 3:
        if (player.difficulty === "1") {
          newActions = [getBackwardDirection(player)];
        }
        if (player.difficulty === "2") {
          newActions = [getLeftDirection(player)];
        }
        if (player.difficulty === "3") {
          newActions = [
            getLeftDirection(player),
            getBackwardDirection(player),
            getRightDirection(player),
          ];
        }
        break;
      case 4:
        if (player.difficulty === "1") {
          newActions = [getBackwardDirection(player)];
        }
        if (player.difficulty === "2") {
          newActions = [getLeftDirection(player)];
        }
        if (player.difficulty === "3") {
          newActions = [
            getLeftDirection(player),
            getBackwardDirection(player),
            getRightDirection(player),
          ];
        }
        break;
      default:
        console.warn("Unknown quadrant:", targetQuadrant); // sets the action to
        newActions = ["f"];
        break;
    }
  } else {
    console.log("No reaction type set");
    newActions = ["f"]; // Default action is attack
  }
  player.actionSequence.actions = newActions;
}
// NOT USED MADE GAME WORSE
function reactTooClose(player, target) {
  const dx = player.x - target.x;
  const dy = player.y - target.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
}

function overrideActions(player) {
  console.log("Overriding actions");
  let newActions = [];
  if (player.difficulty === "1") {
    newActions = ["w"];
    console.log("New actions array low", newActions);
  }
  if (player.difficulty === "2") {
    newActions = ["d"];
    console.log("New actions array Med", newActions);
  }
  if (player.difficulty === "3") {
    newActions = ["a"];
    console.log("New actions array Difficult", newActions);
  }
  player.actionSequence.actions = newActions;
}

// This will set the action once the last action duration has elapsed.
function setAction(player) {
  if (player.actionSequence.actions.length === 0) {
    setActions(player, "");
  }
  player.actionSequence.action = player.actionSequence.actions.shift(); // remove the first element from the array and sets it as a new value for the current action
}

function setCustomAction(player, action) {
  player.actionSequence.action = action;
  player.actionSequence.actionDuration = 45;
  return player;
}

export function restartCounter() {
  counter = 0;
}

//HELPER FUNCTIONS
// function getPlayerQuadrant(player) {
//   if (player.x >= C.ARENA_SIZE_X / 2 && player.y >= C.ARENA_SIZE_Y / 2) {
//     return 4;
//   } else if (player.x < C.ARENA_SIZE_X / 2 && player.y > C.ARENA_SIZE_Y / 2) {
//     return 3;
//   } else if (player.x <= C.ARENA_SIZE_X / 2 && player.y <= C.ARENA_SIZE_Y / 2) {
//     return 2;
//   } else if (player.x > C.ARENA_SIZE_X / 2 && player.y < C.ARENA_SIZE_Y / 2) {
//     return 1;
//   } else {
//     return 0;
//   }
// }

function getAlignmentAngleOfTarget(player, target) {
  const tolerance = 5;
  const dx = target.x - player.x;
  const dy = target.y - player.y;
  console.log("target aligning to ");
  if (Math.abs(dx - dy) <= tolerance && dx > 0)
    return { rotation: 135, direction: "downright" };
  if (Math.abs(dx + dy) <= tolerance && dx > 0)
    return { rotation: -135, direction: "downleft" };
  if (Math.abs(dx - dy) <= tolerance && dx < 0)
    return { rotation: -45, direction: "upleft" };
  if (Math.abs(dx + dy) <= tolerance && dx < 0)
    return { rotation: -135, direction: "downleft" };

  // Cardinal
  if (Math.abs(dx) <= tolerance && dy > 0)
    return { rotation: 180, direction: "down" };
  if (Math.abs(dx) <= tolerance && dy < 0)
    return { rotation: 0, direction: "up" };
  if (Math.abs(dy) <= tolerance && dx > 0)
    return { rotation: 90, direction: "right" };
  if (Math.abs(dy) <= tolerance && dx < 0)
    return { rotation: -90, direction: "left" };
  return null; // Not aligned
}

function verifyActions(player) {
  if (
    player.actionSequence.actionDuration <= 0 ||
    player.actionSequence.actionDuration === null
  ) {
    setAction(player);
    updatedActionDuration(player);
  }

  if (player.actionSequence.action === "i") {
    player.actionSequence.actionDuration -= 1;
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
    player = moveLeft(player);
    player.actionSequence.actionDuration -= 1;
  }
  if (
    player.actionSequence.action === "d" &&
    player.actionSequence.actionDuration >= 0
  ) {
    // RIGHT
    player = moveRight(player);
    player.actionSequence.actionDuration -= 1;
  }
  if (
    player.actionSequence.action === "q" &&
    player.actionSequence.actionDuration >= 0
  ) {
    // UP_LEFT
    player = moveUpLeft(player);
    player.actionSequence.actionDuration -= 1;
  }
  if (
    player.actionSequence.action === "e" &&
    player.actionSequence.actionDuration >= 0
  ) {
    // UP_RIGHT
    player = moveUpRight(player);
    player.actionSequence.actionDuration -= 1;
  }
  if (
    player.actionSequence.action === "c" &&
    player.actionSequence.actionDuration >= 0
  ) {
    // DOWN_RIGHT
    player = moveDownRight(player);
    player.actionSequence.actionDuration -= 1;
  }
  if (
    player.actionSequence.action === "z" &&
    player.actionSequence.actionDuration >= 0
  ) {
    // DOWN_LEFT
    player = moveDownLeft(player);
    player.actionSequence.actionDuration -= 1;
  }
  if (
    player.actionSequence.action === "i" &&
    player.actionSequence.actionDuration >= 100
  ) {
    player.actionSequence.actionDuration += 1;
  }
  return player;
}

// emits the shoot bullet function to the index.js file
export function shootNpcBullet(pId, playerDirection) {
  emit("shootNpcBullet", pId, playerDirection);
}

// NOT USED
export function getPlayerQuadrant(player) {
  if (player.x >= C.ARENA_SIZE_X / 2 && player.y >= C.ARENA_SIZE_Y / 2) {
    return 4;
  } else if (player.x < C.ARENA_SIZE_X / 2 && player.y > C.ARENA_SIZE_Y / 2) {
    return 3;
  } else if (player.x <= C.ARENA_SIZE_X / 2 && player.y <= C.ARENA_SIZE_Y / 2) {
    return 2;
  } else if (player.x > C.ARENA_SIZE_X / 2 && player.y < C.ARENA_SIZE_Y / 2) {
    return 1;
  } else {
    return 0;
  }
}
// NOT USED MADE GAME WORSE
export function reactOutOfBounds(player) {
  const playerQuadrant = getPlayerQuadrant(player);
  const outOfBoundsTop = player.y < 0;
  const outOfBoundsBottom = player.y > C.ARENA_SIZE_Y - C.PLAYER_SIZE_Y;
  const outOfBoundsLeft = player.x < 0;
  const outOfBoundsRight = player.x > C.ARENA_SIZE_X - C.PLAYER_SIZE_X;
  // 1-topright 2-topleft 3-bottomleft 4-bottomright
  switch (playerQuadrant) {
    case 1:
      if (outOfBoundsTop) {
        player = setCustomAction(player, "s");
      } else if (outOfBoundsBottom) {
        console.log("Not possible!");
      } else if (outOfBoundsLeft) {
        console.log("Not possible!");
      } else if (outOfBoundsRight) {
        player = setCustomAction(player, "a");
      }
      return player;
      break;
    case 2:
      if (outOfBoundsTop) {
        player = setCustomAction(player, "s");
      } else if (outOfBoundsBottom) {
        console.log("Not possible!");
      } else if (outOfBoundsLeft) {
        player = setCustomAction(player, "d");
      } else if (outOfBoundsRight) {
        console.log("Not possible!");
      }
      return player;
      break;
    case 3:
      if (outOfBoundsTop) {
        console.log("Not possible!");
      } else if (outOfBoundsBottom) {
        player = setCustomAction(player, "w");
      } else if (outOfBoundsLeft) {
        player = setCustomAction(player, "d");
      } else if (outOfBoundsRight) {
        console.log("Not possible!");
      }
      return player;
      break;
    case 4:
      if (outOfBoundsTop) {
        console.log("Not possible!");
      } else if (outOfBoundsBottom) {
        player = setCustomAction(player, "w");
      } else if (outOfBoundsLeft) {
        console.log("Not possible!");
      } else if (outOfBoundsRight) {
        player = setCustomAction(player, "a");
      }
      return player;
      break;
    default:
      console.log("Player is glitched from quadrants");
      player = setCustomAction(player, "s");
      break;
  }
  return player;
}
// NOT USED
function getRightDirection(player) {
  const RIGHT_DIRECTIONS = {
    up: "right",
    down: "left",
    left: "up",
    right: "down",
    upright: "downright",
    upleft: "upright",
    downright: "downleft",
    downleft: "upleft",
  };

  return RIGHT_DIRECTIONS[player.direction] || null;
}
// NOT USED
function getLeftDirection(player) {
  const LEFT_DIRECTIONS = {
    up: "left",
    down: "right",
    left: "down",
    right: "up",
    upright: "upleft",
    upleft: "downleft",
    downright: "upright",
    downleft: "downright",
  };

  return LEFT_DIRECTIONS[player.direction] || null;
}
// NOT USED
function getBackwardDirection(player) {
  const BACKWARD_DIRECTIONS = {
    up: "down",
    down: "up",
    left: "right",
    right: "left",
    upright: "downleft",
    upleft: "downright",
    downright: "upleft",
    downleft: "upright",
  };

  return BACKWARD_DIRECTIONS[player.direction] || null;
}

// Helper texts for the HTML element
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

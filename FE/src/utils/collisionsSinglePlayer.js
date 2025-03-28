import { C } from "../constants.js";

const obstacles = [
  { x: 700, y: 230, width: 71.2, height: 100, image: "./images/rock_1.png" },
  { x: 220, y: 70, width: 96.6, height: 121.65, image: "./images/rock_2.png" },
  { x: 320, y: 480, width: 223.5, height: 235.5, image: "./images/rock_3.png" },
  { x: 1000, y: 40, width: 150, height: 150, image: "./images/rock_4.png" },
  { x: 1095, y: 250, width: 65, height: 85, image: "" },
  { x: 854, y: 477, width: 50, height: 70, image: "" },
  { x: 695, y: 633, width: 100, height: 35, image: "" },
  { x: 940, y: 712, width: 135, height: 40, image: "" },
  { x: 1048, y: 585, width: 115, height: 30, image: "" },
  { x: 370, y: 306, width: 40, height: 35, image: "" },
];

const obstacleHitBoxes = [
  { x: 705, y: 235, width: 60.2, height: 80, image: "./images/rock_1.png" },
  { x: 225, y: 75, width: 85, height: 100, image: "./images/rock_2.png" },
  { x: 325, y: 485, width: 210.5, height: 210, image: "./images/rock_3.png" },
  { x: 1005, y: 45, width: 140, height: 130, image: "./images/rock_4.png" },
  { x: 1100, y: 255, width: 55, height: 70, image: "" },
  { x: 859, y: 482, width: 40, height: 55, image: "" },
  { x: 700, y: 638, width: 90, height: 20, image: "" },
  { x: 945, y: 717, width: 125, height: 25, image: "" },
  { x: 1053, y: 590, width: 105, height: 15, image: "" },
  { x: 375, y: 311, width: 25, height: 20, image: "" },
];

// check when moving the NPC ai
export function isColliding(x, y, width, height) {
  // console.log("obstacleHitBoxes:", obstacleHitBoxes);
  let counter = 0;
  for (const obstacle of obstacleHitBoxes) {
    // console.log("counter:", counter);
    counter++;
    if (checkRectCollision(x, y, width, height, obstacle)) {
      return true;
    }
  }
  return false;
}

function checkRectCollision(x1, y1, width1, height1, obstacle) {
  // console.log("checkRectCollision", x1, y1, width1, height1, obstacle);
  // Determine if the collision is on the X-axis or Y-axis
  const buffer = 0.1;
  const obstacleX = parseFloat(obstacle.x);
  const obstacleY = parseFloat(obstacle.y);
  const obstacleWidth = parseFloat(obstacle.width);
  const obstacleHeight = parseFloat(obstacle.height);

  const obstacleLeft = obstacleX;
  const obstacleRight = obstacleX + obstacleWidth;
  const obstacleTop = obstacleY;
  const obstacleBottom = obstacleY + obstacleHeight;

  const objectLeft = parseFloat(x1);
  const objectRight = parseFloat(x1 + width1);
  const objectTop = parseFloat(y1);
  const objectBottom = parseFloat(y1 + height1);

  // Check for intersection
  const isColliding = !(
    objectRight <= obstacleLeft + buffer ||
    objectLeft >= obstacleRight - buffer ||
    objectBottom <= obstacleTop + buffer ||
    objectTop >= obstacleBottom - buffer
  );

  // console.log("objectRight:", objectRight);
  // console.log("obstacleLeft:", obstacleLeft);
  // console.log("objectLeft:", objectLeft);
  // console.log("obstacleRight:", obstacleRight);
  // console.log("objectBottom:", objectBottom);
  // console.log("obstacleTop:", obstacleTop);
  // console.log("objectTop:", objectTop);
  // console.log("obstacleBottom:", obstacleBottom);
  // const collisionOnX = objectRight > obstacleLeft && objectLeft < obstacleRight;
  // const collisionOnY = objectBottom > obstacleTop && objectTop < obstacleBottom;
  // console.log("isColliding Check : ", isColliding);
  return isColliding;
}
// Returns player Y coordinate
export function isOutOfBoundsY(value) {
  return Math.max(0, Math.min(C.ARENA_SIZE_Y - C.PLAYER_SIZE_Y, value));
}

export function isOutOfBoundsX(value) {
  return Math.max(0, Math.min(C.ARENA_SIZE_X - C.PLAYER_SIZE_X, value));
}

// Ideally would add a function to check what the opponents are doing and could be improved by what the player is doing
function reactOutOfBounds(player) {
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
        player = setCustomAction(player, "s");
      }
      return player;  
      break;
    case 2:
      if (outOfBoundsTop) {
        player = setCustomAction(player, "d");
      } else if (outOfBoundsBottom) {
        console.log("Not possible!");
      } else if (outOfBoundsLeft) {
        player = setCustomAction(player, "s");
      } else if (outOfBoundsRight) {
        console.log("Not possible!");
      }
      return player;
      break;
    case 3:
      if (outOfBoundsTop) {
        console.log("Not possible!");
      } else if (outOfBoundsBottom) {
        player = setCustomAction(player, "d");
      } else if (outOfBoundsLeft) {
        player = setCustomAction(player, "w");
      } else if (outOfBoundsRight) {
        console.log("Not possible!");
      }
      return player;
      break;
    case 4:
      if (outOfBoundsTop) {
        console.log("Not possible!");
      } else if (outOfBoundsBottom) {
        player = setCustomAction(player, "a");
      } else if (outOfBoundsLeft) {
        console.log("Not possible!");
      } else if (outOfBoundsRight) {
        player = setCustomAction(player, "w");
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

// export function hasLineOfSight(player, target) {
//   // console.log("Line of sigh player:", player)
//   // console.log("Line of sight target:", target)
//   let lineOfSight = true;
//   let playerX = player.x + C.PLAYER_SIZE_X / 2;
//   let playerY = player.y + C.PLAYER_SIZE_Y / 2;
//   let targetX = parseFloat(target.x) + C.PLAYER_SIZE_X / 2;
//   let targetY = parseFloat(target.y) + C.PLAYER_SIZE_Y / 2;

//   // console.log(
//   //   "playerX:",
//   //   playerX,
//   //   "playerY:",
//   //   playerY,
//   //   "targetX:",
//   //   targetX,
//   //   "targetY:",
//   //   targetY
//   // );

//   for (const obstacle of obstacleHitBoxes) {
//     // console.log("in the for Each loop :");
//     const obstacleX = parseFloat(obstacle.x);
//     const obstacleY = parseFloat(obstacle.y);
//     const obstacleWidth = parseFloat(obstacle.width);
//     const obstacleHeight = parseFloat(obstacle.height);

//     const obstacleLeft = obstacleX;
//     const obstacleRight = obstacleX + obstacleWidth;
//     const obstacleTop = obstacleY;
//     const obstacleBottom = obstacleY + obstacleHeight;
//     if (
//       lineIntersectsRect(
//         playerX,
//         playerY,
//         targetX,
//         targetY,
//         obstacleLeft,
//         obstacleTop,
//         obstacleRight,
//         obstacleBottom
//       )
//     ) {
//       lineOfSight = false;
//       return lineOfSight;
//     }
//   }

//   return lineOfSight;
// }

// function lineIntersectsRect(x1, y1, x2, y2, left, top, right, bottom) {
//   return (
//     lineIntersectsLine(x1, y1, x2, y2, left, top, left, bottom) || // Left edge
//     lineIntersectsLine(x1, y1, x2, y2, right, top, right, bottom) || // Right edge
//     lineIntersectsLine(x1, y1, x2, y2, left, top, right, top) || // Top edge
//     lineIntersectsLine(x1, y1, x2, y2, left, bottom, right, bottom) // Bottom edge
//   );
// }

// function lineIntersectsLine(x1, y1, x2, y2, x3, y3, x4, y4) {
//   // console.log("Inputs to lineIntersectsLine:", {
//   //   x1,
//   //   y1,
//   //   x2,
//   //   y2,
//   //   x3,
//   //   y3,
//   //   x4,
//   //   y4,
//   // });
//   const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);

//   console.log("denominator:", den);
//   if (den === 0) return false;
//   const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
//   const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / den;
//   //  console.log( "return from lines intersecting", t >= 0 && t <= 1 && u >= 0 && u <= 1)
//   return t >= 0 && t <= 1 && u >= 0 && u <= 1;
// }

// TODO if time permits use this function to check for line of sight
function isPathBlocked(player, target, obstacles) {
  if (player.x === target.x) {
    // Vertical alignment: check for obstacles between Y positions
    return obstacles.some(
      (obstacle) =>
        isBetween(player.y, target.y, obstacle.y) &&
        isBetween(player.x, player.x, obstacle.x) // X must match
    );
  }

  if (player.y === target.y) {
    // Horizontal alignment: check for obstacles between X positions
    return obstacles.some(
      (obstacle) =>
        isBetween(player.x, target.x, obstacle.x) &&
        isBetween(player.y, player.y, obstacle.y) // Y must match
    );
  }

  return false; // Not aligned, so no direct blocking
}

function isBetween(a, b, c) {
  return Math.min(a, b) <= c && c <= Math.max(a, b);
}

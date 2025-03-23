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
    let collision = checkRectCollision(x, y, width, height, obstacle);
    if (collision !== "0") {
      console.log("collision type Returned:", collision);
      return collision;
    }
  }
  return "0";
}

// TODO: check the collision boxes. and make them smaller
// function checkRectCollision(x1, y1, width1, height1, obstacle) {
//   console.log("checkRectCollision", x1, y1, width1, height1, obstacle);
//   const obstacleX = parseFloat(obstacle.x);
//   const obstacleY = parseFloat(obstacle.y);
//   const obstacleWidth = parseFloat(obstacle.width);
//   const obstacleHeight = parseFloat(obstacle.height);

//   const obstacleLeft = obstacleX;
//   const obstacleRight = obstacleX + obstacleWidth;
//   const obstacleTop = obstacleY;
//   const obstacleBottom = obstacleY + obstacleHeight;

//   const objectLeft = parseFloat(x1);
//   const objectRight = parseFloat(x1 + width1);
//   const objectTop = parseFloat(y1);
//   const objectBottom = parseFloat(y1 + height1);

//   // Check for intersection between the bullet and the obstacle
//   const isColliding = !(
//     objectRight < obstacleLeft ||
//     objectLeft > obstacleRight ||
//     objectBottom < obstacleTop ||
//     objectTop > obstacleBottom
//   );

//   return isColliding;
// }

function checkRectCollision(x1, y1, width1, height1, obstacle) {
  // console.log("checkRectCollision", x1, y1, width1, height1, obstacle);
  // Determine if the collision is on the X-axis or Y-axis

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
    objectRight <= obstacleLeft ||
    objectLeft >= obstacleRight ||
    objectBottom <= obstacleTop ||
    objectTop >= obstacleBottom
  );

  // console.log("objectRight:", objectRight);
  // console.log("obstacleLeft:", obstacleLeft);
  // console.log("objectLeft:", objectLeft);
  // console.log("obstacleRight:", obstacleRight);
  // console.log("objectBottom:", objectBottom);
  // console.log("obstacleTop:", obstacleTop);
  // console.log("objectTop:", objectTop);
  // console.log("obstacleBottom:", obstacleBottom);

  const collisionOnX = objectRight > obstacleLeft && objectLeft < obstacleRight;
  const collisionOnY = objectBottom > obstacleTop && objectTop < obstacleBottom;

  console.log("isColliding Check : ", isColliding);

  if (!isColliding) {
    return "0"; // No collision
  }
  if (collisionOnX && collisionOnY) {
    return "XY"; // Collision on both axes
  }
  if (collisionOnX && !collisionOnY) {
    return "X"; // Collision on the X-axis
  }
  if (collisionOnY && !collisionOnX) {
    return "Y"; // Collision on the Y-axis
  }
}

export function isOutOfBoundsY(value) {
  return Math.max(0, Math.min(C.ARENA_SIZE_Y - C.PLAYER_SIZE_Y, value));
}

export function isOutOfBoundsX(value) {
  return Math.max(0, Math.min(C.ARENA_SIZE_X - C.PLAYER_SIZE_X, value));
}

// holds the logic for AI movement and actions
// create a map that holds the logic that the NPC will follow until the next move
let playerElements = [];

export function moveNpc (deltaTime, playerElements) {
console.log("moving npc");
    //get player elements from the screen
    const testPlayers = Object.values(playerElements);
    // extract the npc's from the player elements
    testPlayers.forEach(element => {
    console.log("attempting to move npc", element);
    });
    
}

function attackTarget (target) {
    
}


function calculateMove (player,opponents) {

}

function selectTarget (opponents) {

}

function moveLeft () {

}

function moveRight () {

}

function moveUp () {

}

function moveDown () {

}




// Difficulty 0: Easy player moves towards the player and attacks if in range ( range is close) does no move just tracks the player at medium distance. 
// Difficulty 1: Medium player moves towards the player and attacks if in range (range is medium). after a shot does a random move
// Difficulty 2: Hard player moves towards the player and attacks if in range (range is far) after a shot does a random move and then takes cover.


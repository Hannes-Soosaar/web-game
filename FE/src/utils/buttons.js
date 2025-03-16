// contains the npc version button logic
import { C } from "../constants.js";

export let isSinglePlayer = false;

// Takes in a button element  tha has been found and handles the click event
export function gameModeSelect(callback) {
  const singlePlayerButton = document.getElementById("singlePlayer");
  const multiPlayerButton = document.getElementById("multiPlayer");

  if (singlePlayerButton) {
    console.log("Single Player button found");
    console.log(singlePlayerButton);
  }

  if (multiPlayerButton) {
    console.log("Multi Player button found");
    console.log(singlePlayerButton);
  }

  singlePlayerButton.addEventListener("click", () => {
    console.log("Single Player selected")
    isSinglePlayer=true;
    callback(C.SINGLE_PLAYER);
  });

  multiPlayerButton.addEventListener("click", () => {
    console.log("Multiplayer mode already selected")
    isSinglePlayer=false;
    callback(C.MULTI_PLAYER);
  });
}

import { C } from "../constants.js";

export let isSinglePlayer = false;

export function gameModeSelect(callback) {
  const singlePlayerButton = document.getElementById("singlePlayer");
  const multiPlayerButton = document.getElementById("multiPlayer");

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

// Enter a value between 0 and 100. returns true at the percentage that isTureProbability was entered.
export function chance(isTrueProbability) {
  if (isTrueProbability >= 100) return true;
  if (isTrueProbability <= 0) return false;
  return Math.random() * 100 < isTrueProbability;
}

// Returns a random number between min and max
export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1) + min);
}

export function randomExcludedInt(min, max, exclude) {
  const randomNumber = Math.floor(Math.random() * (max - min + 1) + min);
  if (randomNumber === exclude) {
    return randomInt(min, max, exclude);
  }
  return randomNumber;
}
export function getRandomTargets(singlePlayers) {
  singlePlayers.forEach((player, index) => {
    let rndPlayerIndex = randomExcludedInt(0, singlePlayers.length - 1, index);
    console.log("rndPlayerIndex", rndPlayerIndex);
    singlePlayers[index].target = singlePlayers[rndPlayerIndex].playerId;
  });
  return singlePlayers;
}
  
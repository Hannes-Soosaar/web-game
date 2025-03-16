const content = `
<form id="npcForm">
    <div class="npc-container" id="npc1">

        <h1>TANKS</h1>

        <h2>Select your name</h2>
        <input type="text" id="nameInput" placeholder="Enter your name" value="playerName" required/>

        <h3>NPC 1</h3>
        <label><input type="checkbox" class="active-toggle" data-npc="1" checked required> Active</label>

        <fieldset>
            <legend>Difficulty</legend>
            <label><input type="radio" name="difficulty-1" value="1" checked> Easy</label>
            <label><input type="radio" name="difficulty-1" value="2"> Medium</label>
            <label><input type="radio" name="difficulty-1" value="3"> Hard</label>
        </fieldset>

        <fieldset>
            <legend>Strategy</legend>
            <label><input type="radio" name="strategy-1" value="3" checked> Aggressive</label>
            <label><input type="radio" name="strategy-1" value="4"> Cautious</label>
            <label><input type="radio" name="strategy-1" value="5"> Avoiding</label>
        </fieldset>
    </div>

    <div class="npc-container" id="npc2">
        <h3>NPC 2</h3>
        <label><input type="checkbox" class="active-toggle" data-npc="2"> Active</label>

        <fieldset>
            <legend>Difficulty</legend>
            <label><input type="radio" name="difficulty-2" value="1" checked> Easy</label>
            <label><input type="radio" name="difficulty-2" value="2"> Medium</label>
            <label><input type="radio" name="difficulty-2" value="3"> Hard</label>
        </fieldset>

        <fieldset>
            <legend>Strategy</legend>
            <label><input type="radio" name="strategy-2" value="3" checked> Aggressive</label>
            <label><input type="radio" name="strategy-2" value="4"> Cautious</label>
            <label><input type="radio" name="strategy-2" value="5"> Avoiding</label>
        </fieldset>
    </div>

    <div class="npc-container" id="npc3">
        <h3>NPC 3</h3>
        <label><input type="checkbox" class="active-toggle" data-npc="3"> Active</label>

        <fieldset>
            <legend>Difficulty</legend>
            <label><input type="radio" name="difficulty-3" value="1" checked> Easy</label>
            <label><input type="radio" name="difficulty-3" value="2"> Medium</label>
            <label><input type="radio" name="difficulty-3" value="3"> Hard</label>
        </fieldset>

        <fieldset>
            <legend>Strategy</legend>
            <label><input type="radio" name="strategy-3" value="3" checked> Aggressive</label>
            <label><input type="radio" name="strategy-3" value="4"> Cautious</label>
            <label><input type="radio" name="strategy-3" value="5"> Avoiding</label>
        </fieldset>
    </div>

    <button type="submit">Start Game</button>
</form>

`;

//  This is the structure of the data that will be returned by the form
export class playerForm {
  constructor(
    isPlayer = false,
    playerName = "",
    npc = 0,
    difficulty = 0,
    strategy = 0
  ) {
    this.isPlayer = isPlayer;
    this.playerName = playerName;
    this.npc = npc;
    this.difficulty = difficulty;
    this.strategy = strategy;
  }
}

export function displaySingleMenu(callback) {
  document.getElementById("singleMenu").innerHTML = content;

  document.getElementById("npcForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const playerName = document.getElementById("nameInput").value;
    const npc1 = document.getElementById("npc1");
    const npc2 = document.getElementById("npc2");
    const npc3 = document.getElementById("npc3");
    let players = [];

    if (playerName) {
      players.push(new playerForm(true, playerName, 0, 0, 0));
    }

    if (npc1.querySelector(".active-toggle").checked) {
      players.push(
        new playerForm(
          false,
          "Bob",
          1,
          npc1.querySelector("[name='difficulty-1']:checked").value,
          npc1.querySelector("[name='strategy-1']:checked").value
        )
      );
    }
    if (npc2.querySelector(".active-toggle").checked) {
      players.push(
        new playerForm(
          false,
          "Lee",
          2,
          npc2.querySelector("[name='difficulty-2']:checked").value,
          npc2.querySelector("[name='strategy-2']:checked").value
        )
      );
    }
    if (npc3.querySelector(".active-toggle").checked) {
      players.push(
        new playerForm(
          false,
          "Joe",
          3,
          npc3.querySelector("[name='difficulty-3']:checked").value,
          npc3.querySelector("[name='strategy-3']:checked").value
        )
      );
    }
    callback(players);
  });
}

export function removeSingleMenu() {
  document.getElementById("singleMenu").innerHTML = "";
}

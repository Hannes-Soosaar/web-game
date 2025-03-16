const content = `
<form id="npcForm">
    <div class="npc-container" id="npc1">
        <h3>NPC 1</h3>
        <label><input type="checkbox" class="active-toggle" data-npc="1"> Active</label>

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

export function displaySingleMenu(callback) {
  document.getElementById("singleMenu").innerHTML = content;
  document.getElementById("npcForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const npc1 = document.getElementById("npc1");
    const npc2 = document.getElementById("npc2");
    const npc3 = document.getElementById("npc3");
    const npcs = [];
    if (npc1.querySelector(".active-toggle").checked) {
      npcs.push(
        new npc(
          npc1.querySelector('input[name="difficulty-1"]:checked').value,
          npc1.querySelector('input[name="strategy-1"]:checked').value
        )
      );
    }
    if (npc2.querySelector(".active-toggle").checked) {
      npcs.push(
        new npc(
          npc2.querySelector('input[name="difficulty-2"]:checked').value,
          npc2.querySelector('input[name="strategy-2"]:checked').value
        )
      );
    }
    if (npc3.querySelector(".active-toggle").checked) {
      npcs.push(
        new npc(
          npc3.querySelector('input[name="difficulty-3"]:checked').value,
          npc3.querySelector('input[name="strategy-3"]:checked').value
        )
      );
    }
    callback(npcs);
  });
}

export function removeSingleMenu() {
  document.getElementById("singleMenu").innerHTML = "";
}

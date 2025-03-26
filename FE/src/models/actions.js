export class ActionSequence {
  constructor(
    fireRate = 100,
    action = -1,
    actionDuration = 15,
    actions = ["a", "w", "d", "s"]
  ) {
    this.fireRate = fireRate;
    this.action = action;
    this.actionDuration = actionDuration;
    this.actions = actions;
  }

  updateAction(name, value) {
    if (this.hasOwnProperty(name)) {
      this[name] = value;
    } else {
      console.warn(`Action "${name}" does not exist.`);
    }
  }
  getAction(name) {
    if (this.hasOwnProperty(name)) {
      return this[name];
    } else {
      console.warn(`Action "${name}" does not exist.`);
      return undefined;
    }
  }
}

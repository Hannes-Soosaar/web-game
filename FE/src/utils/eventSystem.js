const events = {};

export function on(event, listener) {
  if (!events[event]) {
    events[event] = [];
  }
  events[event].push(listener);
}

export function emit(event, ...args) {
  console.log("Shooting bullet event", event);
  if (events[event]) {
    events[event].forEach((listener) => listener(...args));
  }
}

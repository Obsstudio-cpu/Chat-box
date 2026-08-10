const { EventEmitter } = require('events');

const bus = new EventEmitter();
bus.setMaxListeners(100);

function emit(level, message, data) {
  const evt = {
    ts: new Date().toISOString(),
    level,
    message,
    data: data || null,
  };
  bus.emit('log', evt);
  const line = `[${evt.ts}] ${level.toUpperCase()} ${message}` + (data ? ' ' + JSON.stringify(data) : '');
  if (level === 'error') console.error(line);
  else console.log(line);
  return evt;
}

module.exports = { bus, emit };

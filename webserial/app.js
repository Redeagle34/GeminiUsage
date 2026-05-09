const state = {
  port: null,
  writer: null,
  reader: null,
  reading: false,
};

const statusEl = document.getElementById("status");
const logEl = document.getElementById("log");
const connectBtn = document.getElementById("connectBtn");
const disconnectBtn = document.getElementById("disconnectBtn");
const baudRateEl = document.getElementById("baudRate");

const yawRange = document.getElementById("yawRange");
const pitchRange = document.getElementById("pitchRange");
const yawValue = document.getElementById("yawValue");
const pitchValue = document.getElementById("pitchValue");

const textInput = document.getElementById("textInput");
const manualInput = document.getElementById("manualInput");

function setStatus(msg) {
  statusEl.textContent = `Status: ${msg}`;
}

function log(msg) {
  const ts = new Date().toLocaleTimeString();
  logEl.textContent += `[${ts}] ${msg}\n`;
  logEl.scrollTop = logEl.scrollHeight;
}

function checkSupport() {
  if (!('serial' in navigator)) {
    setStatus('Web Serial not supported in this browser');
    connectBtn.disabled = true;
    log('Use Chrome/Edge on desktop and open from https:// or localhost.');
    return false;
  }
  return true;
}

async function sendCommand(cmd) {
  if (!state.writer) {
    log(`Not connected. Cannot send: ${cmd}`);
    return;
  }
  const line = `${cmd}\n`;
  await state.writer.write(new TextEncoder().encode(line));
  log(`TX -> ${cmd}`);
}

async function startReadLoop() {
  if (!state.port?.readable) return;
  state.reading = true;

  const decoder = new TextDecoderStream();
  state.port.readable.pipeTo(decoder.writable).catch(() => {});
  const input = decoder.readable;
  state.reader = input.getReader();

  try {
    while (state.reading) {
      const { value, done } = await state.reader.read();
      if (done) break;
      if (value) {
        value.split(/\r?\n/).forEach((line) => {
          if (line.trim()) log(`RX <- ${line}`);
        });
      }
    }
  } catch (err) {
    log(`Read loop ended: ${err.message}`);
  } finally {
    try { state.reader.releaseLock(); } catch (_) {}
    state.reader = null;
  }
}

async function connect() {
  if (!checkSupport()) return;
  try {
    const baudRate = Number(baudRateEl.value) || 115200;
    state.port = await navigator.serial.requestPort();
    await state.port.open({ baudRate });

    state.writer = state.port.writable.getWriter();

    connectBtn.disabled = true;
    disconnectBtn.disabled = false;
    setStatus(`Connected @ ${baudRate}`);
    log('Serial port connected.');

    startReadLoop();
  } catch (err) {
    setStatus('Connection failed');
    log(`Connection error: ${err.message}`);
  }
}

async function disconnect() {
  try {
    state.reading = false;

    if (state.reader) {
      try { await state.reader.cancel(); } catch (_) {}
      try { state.reader.releaseLock(); } catch (_) {}
      state.reader = null;
    }

    if (state.writer) {
      try { state.writer.releaseLock(); } catch (_) {}
      state.writer = null;
    }

    if (state.port) {
      try { await state.port.close(); } catch (_) {}
      state.port = null;
    }

    connectBtn.disabled = false;
    disconnectBtn.disabled = true;
    setStatus('Disconnected');
    log('Serial port disconnected.');
  } catch (err) {
    log(`Disconnect error: ${err.message}`);
  }
}

function bindUi() {
  connectBtn.addEventListener('click', connect);
  disconnectBtn.addEventListener('click', disconnect);

  document.querySelectorAll('button[data-cmd]').forEach((btn) => {
    btn.addEventListener('click', () => sendCommand(btn.dataset.cmd));
  });

  yawRange.addEventListener('input', () => {
    yawValue.textContent = yawRange.value;
  });
  pitchRange.addEventListener('input', () => {
    pitchValue.textContent = pitchRange.value;
  });

  document.getElementById('sendYaw').addEventListener('click', () => {
    sendCommand(`servo1 ${yawRange.value}`);
  });

  document.getElementById('sendPitch').addEventListener('click', () => {
    sendCommand(`servo2 ${pitchRange.value}`);
  });

  document.getElementById('sendText').addEventListener('click', () => {
    const msg = textInput.value.trim();
    if (!msg) return;
    sendCommand(`text ${msg}`);
  });

  document.getElementById('sendManual').addEventListener('click', () => {
    const cmd = manualInput.value.trim();
    if (!cmd) return;
    sendCommand(cmd);
  });
}

bindUi();
checkSupport();

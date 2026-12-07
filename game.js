const startButton = document.getElementById("start-button");
const welcomePanel = document.getElementById("welcome-panel");
const arenaScreen = document.getElementById("arena-screen");
const backButton = document.getElementById("back-button");
const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");
const scoreValue = document.getElementById("score-value");
const energyValue = document.getElementById("energy-value");
const energyMeter = document.getElementById("energy-meter");
const energyFill = document.getElementById("energy-fill");

if (!context) {
  throw new Error("This browser does not support the canvas needed for the game arena.");
}

const keysPressed = new Set();
const waves = [];
const interceptionEffects = [];
const player = { x: 235, y: canvas.height / 2, size: 15 };
const filament = { x: canvas.width / 2, y: canvas.height / 2 };
let score = 0;
let energy = 100;
let elapsedTime = 0;
let lastWaveTime = -1800;
let previousFrameTime = 0;
let animationFrameId = null;

startButton.addEventListener("click", () => {
  welcomePanel.hidden = false;
  startButton.setAttribute("aria-expanded", "true");
  document.querySelector(".hero").hidden = true;
  document.querySelector(".footer").hidden = true;
  arenaScreen.hidden = false;
  startArena();
});

backButton.addEventListener("click", () => {
  stopArena();
  arenaScreen.hidden = true;
  document.querySelector(".hero").hidden = false;
  document.querySelector(".footer").hidden = false;
  startButton.setAttribute("aria-expanded", "false");
  startButton.focus();
});

window.addEventListener("keydown", (event) => {
  if (arenaScreen.hidden || !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
    return;
  }

  event.preventDefault();
  keysPressed.add(event.key);
});

window.addEventListener("keyup", (event) => {
  keysPressed.delete(event.key);
});

window.addEventListener("blur", () => {
  keysPressed.clear();
});

function startArena() {
  score = 0;
  energy = 100;
  elapsedTime = 0;
  lastWaveTime = -1800;
  previousFrameTime = 0;
  player.x = 235;
  player.y = canvas.height / 2;
  waves.length = 0;
  interceptionEffects.length = 0;
  keysPressed.clear();
  updateHud();
  animationFrameId = requestAnimationFrame(animate);
}

function stopArena() {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }

  keysPressed.clear();
}

function animate(timestamp) {
  const deltaTime = previousFrameTime === 0
    ? 0
    : Math.min((timestamp - previousFrameTime) / 1000, 0.05);
  previousFrameTime = timestamp;
  elapsedTime += deltaTime;

  const playerMoved = movePlayer(deltaTime);
  updateWaves(deltaTime, playerMoved);
  updateInterceptionEffects(deltaTime);
  drawArena();

  animationFrameId = requestAnimationFrame(animate);
}

function movePlayer(deltaTime) {
  const previousX = player.x;
  const previousY = player.y;
  let horizontal = 0;
  let vertical = 0;

  if (keysPressed.has("ArrowLeft")) horizontal -= 1;
  if (keysPressed.has("ArrowRight")) horizontal += 1;
  if (keysPressed.has("ArrowUp")) vertical -= 1;
  if (keysPressed.has("ArrowDown")) vertical += 1;

  const isMoving = horizontal !== 0 || vertical !== 0;
  if (isMoving && energy > 0) {
    const length = Math.hypot(horizontal, vertical);
    const speed = 250;
    player.x += (horizontal / length) * speed * deltaTime;
    player.y += (vertical / length) * speed * deltaTime;
    energy = Math.max(0, energy - 5 * deltaTime);
  } else {
    energy = Math.min(100, energy + 3 * deltaTime);
  }

  player.x = Math.max(player.size + 12, Math.min(canvas.width - player.size - 12, player.x));
  player.y = Math.max(player.size + 12, Math.min(canvas.height - player.size - 12, player.y));
  updateHud();
  return player.x !== previousX || player.y !== previousY;
}

function updateWaves(deltaTime, playerMoved) {
  if (elapsedTime - lastWaveTime >= 1.8) {
    waves.push({ radius: 0, intercepted: false });
    lastWaveTime = elapsedTime;
  }

  for (let index = waves.length - 1; index >= 0; index -= 1) {
    const wave = waves[index];
    wave.radius += 185 * deltaTime;

    const distanceToPlayer = Math.hypot(player.x - filament.x, player.y - filament.y);
    const touchesPlayer = Math.abs(distanceToPlayer - wave.radius) <= player.size + 5;

    if (playerMoved && !wave.intercepted && touchesPlayer) {
      wave.intercepted = true;
      score += 100;
      energy = Math.min(100, energy + 8);
      interceptionEffects.push({ x: player.x, y: player.y, age: 0 });
      updateHud();
    }

    if (wave.radius > canvas.width) {
      waves.splice(index, 1);
    }
  }
}

function updateInterceptionEffects(deltaTime) {
  for (let index = interceptionEffects.length - 1; index >= 0; index -= 1) {
    interceptionEffects[index].age += deltaTime;
    if (interceptionEffects[index].age >= 0.45) {
      interceptionEffects.splice(index, 1);
    }
  }
}

function updateHud() {
  scoreValue.textContent = String(score).padStart(4, "0");
  energyValue.textContent = `${Math.round(energy)}%`;
  energyMeter.setAttribute("aria-valuenow", String(Math.round(energy)));
  energyFill.style.width = `${energy}%`;
}

function drawArena() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#080d18";
  context.fillRect(0, 0, canvas.width, canvas.height);

  drawGrid();
  drawWaves();
  drawFilament();
  drawEnergyBeam();
  drawSplitter();
  drawInterceptionEffects();
}

function drawGrid() {
  context.save();
  context.strokeStyle = "rgba(98, 144, 170, 0.12)";
  context.lineWidth = 1;

  for (let x = 0; x <= canvas.width; x += 40) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, canvas.height);
    context.stroke();
  }

  for (let y = 0; y <= canvas.height; y += 40) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(canvas.width, y);
    context.stroke();
  }

  context.strokeStyle = "rgba(102, 244, 241, 0.3)";
  context.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
  context.restore();
}

function drawWaves() {
  waves.forEach((wave, index) => {
    const opacity = Math.max(0, 0.56 - wave.radius / canvas.width * 0.42);
    context.beginPath();
    context.arc(filament.x, filament.y, wave.radius, 0, Math.PI * 2);
    context.strokeStyle = index % 2 === 0
      ? `rgba(102, 244, 241, ${opacity})`
      : `rgba(173, 122, 255, ${opacity})`;
    context.lineWidth = 2;
    context.shadowBlur = 12;
    context.shadowColor = index % 2 === 0 ? "#66f4f1" : "#ad7aff";
    context.stroke();
    context.shadowBlur = 0;
  });
}

function drawFilament() {
  context.save();
  context.beginPath();
  context.moveTo(filament.x, filament.y - 28);
  context.lineTo(filament.x, filament.y + 28);
  context.strokeStyle = "#fff1bd";
  context.lineWidth = 3;
  context.shadowBlur = 24;
  context.shadowColor = "#ffca62";
  context.stroke();

  context.beginPath();
  context.arc(filament.x, filament.y, 7, 0, Math.PI * 2);
  context.fillStyle = "#fff8de";
  context.shadowBlur = 20;
  context.fill();
  context.restore();
}

function drawEnergyBeam() {
  const deltaX = player.x - filament.x;
  const deltaY = player.y - filament.y;
  const distance = Math.hypot(deltaX, deltaY);
  const directionX = distance === 0 ? -1 : deltaX / distance;
  const directionY = distance === 0 ? 0 : deltaY / distance;
  const pulse = 0.7 + Math.sin(elapsedTime * 5) * 0.2;
  const beamGradient = context.createLinearGradient(
    filament.x,
    filament.y,
    player.x,
    player.y
  );
  beamGradient.addColorStop(0, "rgba(255, 222, 150, 0.95)");
  beamGradient.addColorStop(0.45, "rgba(102, 244, 241, 0.85)");
  beamGradient.addColorStop(1, "rgba(102, 244, 241, 0.3)");

  context.save();
  context.globalAlpha = pulse;
  context.lineCap = "round";
  context.strokeStyle = beamGradient;
  context.shadowBlur = 16;
  context.shadowColor = "#66f4f1";
  context.lineWidth = 7;
  context.beginPath();
  context.moveTo(filament.x, filament.y);
  context.lineTo(player.x, player.y);
  context.stroke();

  context.globalAlpha = 1;
  context.lineWidth = 2;
  context.stroke();

  const splitAngle = 0.55;
  [-splitAngle, splitAngle].forEach((angle) => {
    const rayX = directionX * Math.cos(angle) - directionY * Math.sin(angle);
    const rayY = directionX * Math.sin(angle) + directionY * Math.cos(angle);
    context.globalAlpha = pulse;
    context.strokeStyle = "#8ffcff";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(player.x, player.y);
    context.lineTo(player.x + rayX * 48, player.y + rayY * 48);
    context.stroke();
  });

  context.restore();
}

function drawSplitter() {
  context.save();
  context.translate(player.x, player.y);
  context.rotate(Math.PI / 4);
  context.fillStyle = "rgba(102, 244, 241, 0.2)";
  context.strokeStyle = "#a9ffff";
  context.lineWidth = 2;
  context.shadowBlur = 20;
  context.shadowColor = "#66f4f1";
  context.fillRect(-player.size / 2, -player.size / 2, player.size, player.size);
  context.strokeRect(-player.size / 2, -player.size / 2, player.size, player.size);
  context.restore();

  context.save();
  context.strokeStyle = "#66f4f1";
  context.lineWidth = 3;
  context.shadowBlur = 12;
  context.shadowColor = "#66f4f1";
  context.beginPath();
  context.moveTo(player.x - 19, player.y);
  context.lineTo(player.x + 19, player.y);
  context.stroke();
  context.restore();
}

function drawInterceptionEffects() {
  interceptionEffects.forEach((effect) => {
    const progress = effect.age / 0.45;
    context.save();
    context.beginPath();
    context.arc(effect.x, effect.y, player.size + progress * 24, 0, Math.PI * 2);
    context.strokeStyle = `rgba(102, 244, 241, ${1 - progress})`;
    context.lineWidth = 3 * (1 - progress) + 1;
    context.shadowBlur = 16;
    context.shadowColor = "#66f4f1";
    context.stroke();
    context.restore();
  });
}

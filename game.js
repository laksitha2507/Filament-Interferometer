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
const interceptionMessage = document.getElementById("interception-message");
const temperatureCard = document.getElementById("temperature-card");
const temperatureValue = document.getElementById("temperature-value");
const temperatureMeter = document.getElementById("temperature-meter");
const temperatureFill = document.getElementById("temperature-fill");

if (!context) {
  throw new Error("This browser does not support the canvas needed for the game arena.");
}

const keysPressed = new Set();
const waves = [];
const interceptionEffects = [];
const player = { x: 235, y: canvas.height / 2, size: 15 };
const filament = { x: canvas.width / 2, y: canvas.height / 2 };
const anodes = [
  {
    x: 700,
    y: 160,
    bodyRadius: 22,
    heatRadius: 58,
    warningRadius: 112,
    phase: -Math.PI / 2,
    temperature: 35,
    overheated: false,
    coolingTimer: 0,
    damageApplied: false
  },
  {
    x: 700,
    y: 380,
    bodyRadius: 22,
    heatRadius: 58,
    warningRadius: 112,
    phase: 0,
    temperature: 67.5,
    overheated: false,
    coolingTimer: 0,
    damageApplied: false
  }
];
const ANODE_WARNING_TEMP = 75;
const ANODE_OVERHEAT_TEMP = 90;
let score = 0;
let energy = 100;
let elapsedTime = 0;
let lastWaveTime = -1800;
let previousFrameTime = 0;
let animationFrameId = null;
let waveSequence = 0;
let messageUntil = 0;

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
  waveSequence = 0;
  messageUntil = 0;
  interceptionMessage.textContent = "INTERCEPT A WAVE TO SCORE";
  interceptionMessage.parentElement.classList.remove("wave-success", "anode-warning");
  anodes.forEach((anode) => {
    anode.temperature = 35 + ((Math.sin(anode.phase) + 1) / 2) * 65;
    anode.overheated = false;
    anode.coolingTimer = 0;
    anode.damageApplied = false;
  });
  keysPressed.clear();
  updateHud();
  updateTemperatureHud();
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

  updateAnodes(deltaTime);
  const movement = movePlayer(deltaTime);
  updateAnodeContact();
  updateWaves(deltaTime, movement);
  updateInterceptionEffects(deltaTime);
  updateInterceptionMessage();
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
  resolveAnodeCollisions();
  updateHud();
  return {
    moved: player.x !== previousX || player.y !== previousY,
    previousX,
    previousY
  };
}

function updateAnodes(deltaTime) {
  anodes.forEach((anode) => {
    const wasOverheated = anode.overheated;
    anode.temperature = 35 + ((Math.sin(elapsedTime * 0.4 + anode.phase) + 1) / 2) * 65;
    anode.overheated = anode.temperature >= ANODE_OVERHEAT_TEMP;

    if (wasOverheated && !anode.overheated) {
      anode.coolingTimer = 1;
    } else if (anode.coolingTimer > 0) {
      anode.coolingTimer = Math.max(0, anode.coolingTimer - deltaTime);
    }
  });

  updateTemperatureHud();
}

function updateTemperatureHud() {
  const hottestTemperature = Math.max(...anodes.map((anode) => anode.temperature));
  const roundedTemperature = Math.round(hottestTemperature);

  const temperatureText = `${roundedTemperature}°C`;
  if (temperatureValue.textContent !== temperatureText) {
    temperatureValue.textContent = temperatureText;
  }

  temperatureMeter.setAttribute("aria-valuenow", String(roundedTemperature));
  temperatureFill.style.width = `${hottestTemperature}%`;

  if (hottestTemperature >= ANODE_OVERHEAT_TEMP) {
    temperatureCard.classList.add("is-hot");
    temperatureCard.classList.remove("is-warm");
  } else if (hottestTemperature >= ANODE_WARNING_TEMP) {
    temperatureCard.classList.remove("is-hot");
    temperatureCard.classList.add("is-warm");
  } else {
    temperatureCard.classList.remove("is-warm", "is-hot");
  }
}

function resolveAnodeCollisions() {
  anodes.forEach((anode) => {
    let deltaX = player.x - anode.x;
    let deltaY = player.y - anode.y;
    let distance = Math.hypot(deltaX, deltaY);
    const minimumDistance = player.size + anode.bodyRadius;

    if (distance < minimumDistance) {
      if (distance === 0) {
        deltaX = 1;
        distance = 1;
      }

      player.x = anode.x + (deltaX / distance) * minimumDistance;
      player.y = anode.y + (deltaY / distance) * minimumDistance;
    }
  });
}

function updateAnodeContact() {
  anodes.forEach((anode) => {
    const distance = Math.hypot(player.x - anode.x, player.y - anode.y);
    const inHeatZone = distance <= anode.heatRadius + player.size;

    if (!inHeatZone) {
      anode.damageApplied = false;
    } else if (anode.overheated && !anode.damageApplied) {
      energy = Math.max(0, energy - 8);
      anode.damageApplied = true;
      updateHud();
    }
  });
}

function updateWaves(deltaTime, movement) {
  if (elapsedTime - lastWaveTime >= 1.8) {
    spawnEnergyWave();
    lastWaveTime = elapsedTime;
  }

  for (let index = waves.length - 1; index >= 0; index -= 1) {
    const wave = waves[index];
    wave.previousX = wave.x;
    wave.previousY = wave.y;
    wave.traveled += wave.speed * deltaTime;
    wave.x = wave.startX + wave.directionX * wave.traveled;
    wave.y = wave.startY + wave.directionY * wave.traveled;

    if (movement.moved && !wave.intercepted && waveTouchesPlayer(wave, movement)) {
      wave.intercepted = true;
      score += 100;
      energy = Math.min(100, energy + 8);
      interceptionEffects.push({ x: player.x, y: player.y, age: 0 });
      interceptionMessage.textContent = "WAVE INTERCEPTED +100";
      interceptionMessage.parentElement.classList.add("wave-success");
      messageUntil = elapsedTime + 1.5;
      updateHud();
      waves.splice(index, 1);
      continue;
    }

    if (wave.traveled >= wave.maxDistance) {
      waves.splice(index, 1);
    }
  }
}

function spawnEnergyWave() {
  const deltaX = player.x - filament.x;
  const deltaY = player.y - filament.y;
  const targetDistance = Math.hypot(deltaX, deltaY);
  const directionX = targetDistance === 0 ? -1 : deltaX / targetDistance;
  const directionY = targetDistance === 0 ? 0 : deltaY / targetDistance;
  const color = waveSequence % 2 === 0
    ? { rgb: "102, 244, 241", glow: "#66f4f1" }
    : { rgb: "173, 122, 255", glow: "#ad7aff" };

  waves.push({
    startX: filament.x,
    startY: filament.y,
    previousX: filament.x,
    previousY: filament.y,
    x: filament.x,
    y: filament.y,
    directionX,
    directionY,
    traveled: 0,
    maxDistance: targetDistance || filament.x,
    speed: 240,
    size: 8,
    color: color.rgb,
    glow: color.glow,
    intercepted: false
  });
  waveSequence += 1;
}

function waveTouchesPlayer(wave, movement) {
  const relativeStartX = wave.previousX - movement.previousX;
  const relativeStartY = wave.previousY - movement.previousY;
  const relativeEndX = wave.x - player.x;
  const relativeEndY = wave.y - player.y;
  const relativeMoveX = relativeEndX - relativeStartX;
  const relativeMoveY = relativeEndY - relativeStartY;
  const relativeMoveLength = relativeMoveX ** 2 + relativeMoveY ** 2;
  let closestProgress = 0;

  if (relativeMoveLength > 0) {
    closestProgress = Math.max(0, Math.min(
      1,
      -(relativeStartX * relativeMoveX + relativeStartY * relativeMoveY) / relativeMoveLength
    ));
  }

  const closestX = relativeStartX + relativeMoveX * closestProgress;
  const closestY = relativeStartY + relativeMoveY * closestProgress;
  return Math.hypot(closestX, closestY) <= player.size + wave.size;
}

function updateInterceptionEffects(deltaTime) {
  for (let index = interceptionEffects.length - 1; index >= 0; index -= 1) {
    interceptionEffects[index].age += deltaTime;
    if (interceptionEffects[index].age >= 0.45) {
      interceptionEffects.splice(index, 1);
    }
  }
}

function updateInterceptionMessage() {
  const nearHotAnode = anodes.some((anode) => {
    const distance = Math.hypot(player.x - anode.x, player.y - anode.y);
    return anode.overheated && distance <= anode.warningRadius + player.size;
  });
  const messageContainer = interceptionMessage.parentElement;

  messageContainer.classList.remove("wave-success", "anode-warning");
  if (nearHotAnode) {
    interceptionMessage.textContent = "WARNING: HOT ANODE NEARBY";
    messageContainer.classList.add("anode-warning");
  } else if (elapsedTime < messageUntil) {
    interceptionMessage.textContent = "WAVE INTERCEPTED +100";
    messageContainer.classList.add("wave-success");
  } else {
    interceptionMessage.textContent = "INTERCEPT A WAVE TO SCORE";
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
  drawAnodes();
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
  waves.forEach((wave) => {
    const trailLength = Math.min(wave.traveled, 48);
    const trailX = wave.x - wave.directionX * trailLength;
    const trailY = wave.y - wave.directionY * trailLength;
    const trail = context.createLinearGradient(trailX, trailY, wave.x, wave.y);
    const pulse = 1 + Math.sin(elapsedTime * 12 + wave.traveled * 0.04) * 0.25;
    trail.addColorStop(0, `rgba(${wave.color}, 0)`);
    trail.addColorStop(0.7, `rgba(${wave.color}, 0.55)`);
    trail.addColorStop(1, "#f0ffff");

    context.save();
    context.lineCap = "round";
    context.lineWidth = 6;
    context.strokeStyle = trail;
    context.shadowBlur = 18;
    context.shadowColor = wave.glow;
    context.beginPath();
    context.moveTo(trailX, trailY);
    context.lineTo(wave.x, wave.y);
    context.stroke();

    context.beginPath();
    context.arc(wave.x, wave.y, wave.size * pulse, 0, Math.PI * 2);
    context.fillStyle = "#f4ffff";
    context.shadowBlur = 20;
    context.fill();

    context.beginPath();
    context.arc(wave.x, wave.y, wave.size + 5 * pulse, 0, Math.PI * 2);
    context.strokeStyle = `rgba(${wave.color}, 0.78)`;
    context.lineWidth = 1.5;
    context.stroke();
    context.restore();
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

function drawAnodes() {
  anodes.forEach((anode) => {
    const isWarm = anode.temperature >= ANODE_WARNING_TEMP;
    const pulse = 0.5 + Math.sin(elapsedTime * 9 + anode.phase) * 0.5;
    const glowColor = anode.overheated
      ? "#ff493b"
      : isWarm
        ? "#ff9a4c"
        : "#66f4f1";

    context.save();

    if (anode.overheated) {
      context.beginPath();
      context.arc(anode.x, anode.y, anode.heatRadius, 0, Math.PI * 2);
      context.fillStyle = `rgba(255, 67, 45, ${0.06 + pulse * 0.07})`;
      context.fill();
      context.setLineDash([6, 7]);
      context.strokeStyle = `rgba(255, 88, 48, ${0.45 + pulse * 0.4})`;
      context.lineWidth = 2;
      context.stroke();
      context.setLineDash([]);
    }

    if (anode.coolingTimer > 0) {
      const progress = 1 - anode.coolingTimer;
      context.beginPath();
      context.arc(
        anode.x,
        anode.y,
        anode.bodyRadius + 8 + progress * 35,
        0,
        Math.PI * 2
      );
      context.strokeStyle = `rgba(102, 244, 241, ${1 - progress})`;
      context.lineWidth = 2;
      context.shadowBlur = 16;
      context.shadowColor = "#66f4f1";
      context.stroke();
    }

    context.beginPath();
    for (let point = 0; point < 6; point += 1) {
      const angle = point * Math.PI / 3 - Math.PI / 2;
      const x = anode.x + Math.cos(angle) * anode.bodyRadius;
      const y = anode.y + Math.sin(angle) * anode.bodyRadius;
      if (point === 0) {
        context.moveTo(x, y);
      } else {
        context.lineTo(x, y);
      }
    }
    context.closePath();
    context.fillStyle = anode.overheated
      ? `rgba(255, 65, 45, ${0.2 + pulse * 0.12})`
      : isWarm
        ? "rgba(255, 154, 76, 0.2)"
        : "rgba(102, 244, 241, 0.15)";
    context.strokeStyle = glowColor;
    context.lineWidth = 2;
    context.shadowBlur = anode.overheated ? 24 + pulse * 12 : 14;
    context.shadowColor = glowColor;
    context.fill();
    context.stroke();

    context.beginPath();
    context.moveTo(anode.x - 7, anode.y);
    context.lineTo(anode.x + 7, anode.y);
    context.moveTo(anode.x, anode.y - 7);
    context.lineTo(anode.x, anode.y + 7);
    context.strokeStyle = anode.overheated ? "#ffd0a0" : "#b9ffff";
    context.lineWidth = 1;
    context.stroke();

    if (anode.overheated) {
      context.shadowBlur = 0;
      context.fillStyle = "#ff8060";
      context.font = "10px monospace";
      context.textAlign = "center";
      context.fillText("OVERHEAT", anode.x, anode.y - anode.bodyRadius - 10);
    }

    context.restore();
  });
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

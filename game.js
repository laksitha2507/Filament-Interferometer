const startButton = document.getElementById("start-button");
const welcomePanel = document.getElementById("welcome-panel");
const levelSelectScreen = document.getElementById("level-select-screen");
const levelSelectBackButton = document.getElementById("level-select-back-button");
const level1Button = document.getElementById("level-1-button");
const level1Status = document.getElementById("level-1-status");
const level2Button = document.getElementById("level-2-button");
const level2Status = document.getElementById("level-2-status");
const level3Button = document.getElementById("level-3-button");
const level3Status = document.getElementById("level-3-status");
const level4Button = document.getElementById("level-4-button");
const level4Status = document.getElementById("level-4-status");
const level5Button = document.getElementById("level-5-button");
const level5Status = document.getElementById("level-5-status");
const arenaScreen = document.getElementById("arena-screen");
const backButton = document.getElementById("back-button");
const levelCompleteOverlay = document.getElementById("level-complete-overlay");
const levelCompleteEyebrow = document.getElementById("level-complete-eyebrow");
const levelCompleteTitle = document.getElementById("level-complete-title");
const levelCompleteMessage = document.getElementById("level-complete-message");
const continueLevelButton = document.getElementById("continue-level-button");
const victoryBackButton = document.getElementById("victory-back-button");
const levelNumberValue = document.getElementById("level-number");
const experimentNumber = document.getElementById("experiment-number");
const arenaTitle = document.getElementById("arena-title");
const arenaIntro = document.getElementById("arena-intro");
const canvas = document.getElementById("game-canvas");
const canvasFrame = canvas.parentElement;
const context = canvas.getContext("2d");
const scoreValue = document.getElementById("score-value");
const energyValue = document.getElementById("energy-value");
const energyMeter = document.getElementById("energy-meter");
const energyFill = document.getElementById("energy-fill");
const energyCard = document.querySelector(".energy-card");
const energyUsageIndicator = document.getElementById("energy-usage");
const energyWarning = document.getElementById("energy-warning");
const interceptionMessage = document.getElementById("interception-message");
const nodeProgressValue = document.getElementById("node-progress-value");
const nodeProgressMeter = document.getElementById("node-progress-meter");
const nodeProgressFill = document.getElementById("node-progress-fill");
const temperatureCard = document.getElementById("temperature-card");
const temperatureValue = document.getElementById("temperature-value");
const temperatureMeter = document.getElementById("temperature-meter");
const temperatureFill = document.getElementById("temperature-fill");
const temperatureTarget = document.getElementById("temperature-target");
const temperatureStatus = document.getElementById("temperature-status");
const temperatureProgress = document.getElementById("temperature-progress");
const temperatureProgressFill = document.getElementById("temperature-progress-fill");
const nodeProgress = document.querySelector(".node-progress");
const dualWaveProgress = document.getElementById("dual-wave-progress");
const level4PulseStatus = document.getElementById("level-4-pulse-status");
const cyanWaveIndicator = document.getElementById("cyan-wave-indicator");
const purpleWaveIndicator = document.getElementById("purple-wave-indicator");
const dualWaveTiming = document.getElementById("dual-wave-timing");
const controlInstructions = document.getElementById("control-instructions");
const interferenceCard = document.getElementById("interference-card");
const interferenceValue = document.getElementById("interference-value");
const phaseReadout = document.getElementById("phase-readout");
const phaseValue = document.getElementById("phase-value");

if (!context) {
  throw new Error("This browser does not support the canvas needed for the game arena.");
}

const keysPressed = new Set();
const wavePairs = [];
const interceptionEffects = [];
const player = { x: 235, y: canvas.height / 2, size: 15 };
const filament = { x: canvas.width / 2, y: canvas.height / 2 };
const energyStation = { x: 560, y: canvas.height / 2, radius: 22, readyAt: 0 };
const coolingStation = { x: 560, y: 440, radius: 24, occupied: false };
const dualWaveTarget = { x: 390, y: 300, radius: 26 };
const levelNodePositions = {
  1: [
    { x: 280, y: 250, radius: 17 },
    { x: 325, y: 285, radius: 17 },
    { x: 380, y: 260, radius: 17 }
  ],
  2: [
    { x: 300, y: 210, radius: 22 },
    { x: 355, y: 330, radius: 22 },
    { x: 410, y: 235, radius: 22 }
  ],
  5: [
    { x: 300, y: 210, radius: 22 },
    { x: 355, y: 330, radius: 22 },
    { x: 410, y: 235, radius: 22 }
  ]
};
const interferenceNodes = levelNodePositions[1].map((position, index) => ({
  ...position,
  id: index + 1,
  readyUntil: 0,
  activatedAt: 0,
  activated: false
}));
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
const PHASE_STEP_DEGREES = 30;
const DESTRUCTIVE_PHASE_DEGREES = 180;
const NODE_READY_DURATION = 6;
const NODE_SCORE = 50;
const NODE_ACTIVATION_ENERGY_COST = 5;
const NODE_ACTIVATION_RECHARGE = 3;
const LOW_ENERGY_THRESHOLD = 20;
const TEMPERATURE_TARGET_MIN = 60;
const TEMPERATURE_TARGET_MAX = 70;
const TEMPERATURE_HOLD_DURATION = 10;
const MIN_CHAMBER_TEMPERATURE = 0;
const MAX_CHAMBER_TEMPERATURE = 100;
const COOLING_RATE = 6;
const DUAL_WAVE_APPROACH_DISTANCE = 120;
const DUAL_WAVE_TIMING_TOLERANCE = 0.25;
const LEVEL4_PULSE_INTERVAL = 8;
const LEVEL4_PULSE_WARNING_DURATION = 1.5;
const LEVEL4_PULSE_DURATION = 0.8;
const LEVEL4_PULSE_RECOVERY_DURATION = 1.5;
const LEVEL4_SYNC_GOAL = 3;
const ENERGY_STATION_RECHARGE = 25;
const ENERGY_STATION_COOLDOWN = 8;
const ENERGY_RECHARGE_MESSAGE_DURATION = 1.5;
const LEVEL1_COMPLETION_KEY = "level1Completed";
const LEGACY_LEVEL1_COMPLETION_KEY = "filament-interferometer-level1-complete";
const LEVEL2_COMPLETION_KEY = "level2Completed";
const LEVEL1_UNLOCK_KEY = "level1Unlocked";
const LEVEL2_UNLOCK_KEY = "level2Unlocked";
const LEVEL3_UNLOCK_KEY = "level3Unlocked";
const LEVEL4_UNLOCK_KEY = "level4Unlocked";
const LEVEL4_COMPLETION_KEY = "level4Completed";
const LEVEL5_UNLOCK_KEY = "level5Unlocked";
let score = 0;
let energy = 100;
let currentLevel = 1;
let level1Unlocked = true;
let level2Unlocked = true;
let level3Unlocked = true;
let level4Unlocked = true;
let level5Unlocked = true;
let levelCompleted = false;
let level4SuccessfulSyncs = 0;
let controlledTemperature = 55;
let temperatureInRangeTime = 0;
let temperatureSafetyAlertActive = false;
let temperatureRecoveryMessageUntil = 0;
let coolingMessageUntil = 0;
let dualWaveRetryMessageUntil = 0;
let dualWaveDetectedMessageUntil = 0;
let level4PulseCycleTime = 0;
let phaseDegrees = 0;
let elapsedTime = 0;
let lastWaveTime = -2.2;
let previousFrameTime = 0;
let animationFrameId = null;
let messageUntil = 0;
let nodeMessageUntil = 0;
let energyRechargeMessageUntil = 0;
let phaseFeedbackUntil = 0;
let screenFeedbackUntil = 0;
let interferenceOutcome = "STANDBY";
let interferenceOutcomeUntil = 0;

startButton.addEventListener("click", () => {
  welcomePanel.hidden = false;
  startButton.setAttribute("aria-expanded", "true");
  document.querySelector(".hero").hidden = true;
  document.querySelector(".footer").hidden = true;
  levelSelectScreen.hidden = false;
  localStorage.setItem(LEVEL1_COMPLETION_KEY, "true");
  updateLevelSelection();
  level1Button.focus();
});

levelSelectBackButton.addEventListener("click", () => {
  levelSelectScreen.hidden = true;
  document.querySelector(".hero").hidden = false;
  document.querySelector(".footer").hidden = false;
  startButton.setAttribute("aria-expanded", "false");
  startButton.focus();
});

level1Button.addEventListener("click", () => {
  levelSelectScreen.hidden = true;
  arenaScreen.hidden = false;
  startArena(1, true);
});

level2Button.addEventListener("click", () => {
  levelSelectScreen.hidden = true;
  arenaScreen.hidden = false;
  startArena(2, true);
});

level3Button.addEventListener("click", () => {
  levelSelectScreen.hidden = true;
  arenaScreen.hidden = false;
  startArena(3, true);
});

level4Button.addEventListener("click", () => {
  levelSelectScreen.hidden = true;
  arenaScreen.hidden = false;
  startArena(4, true);
});

level5Button.addEventListener("click", () => {
  levelSelectScreen.hidden = true;
  arenaScreen.hidden = false;
  startArena(5, true);
});

backButton.addEventListener("click", () => {
  stopArena();
  arenaScreen.hidden = true;
  levelSelectScreen.hidden = false;
  updateLevelSelection();
  level1Button.focus();
});

continueLevelButton.addEventListener("click", () => {
  if (currentLevel === 1 && level2Unlocked) {
    stopArena();
    levelCompleteOverlay.hidden = true;
    startArena(2, true);
  } else if (currentLevel === 2 && levelCompleted) {
    stopArena();
    levelCompleteOverlay.hidden = true;
    arenaScreen.hidden = true;
    levelSelectScreen.hidden = false;
    updateLevelSelection();
    level1Button.focus();
  } else if (currentLevel === 3 && levelCompleted) {
    stopArena();
    levelCompleteOverlay.hidden = true;
    arenaScreen.hidden = true;
    levelSelectScreen.hidden = false;
    updateLevelSelection();
    level1Button.focus();
  } else if (currentLevel === 4 && levelCompleted) {
    stopArena();
    levelCompleteOverlay.hidden = true;
    arenaScreen.hidden = true;
    levelSelectScreen.hidden = false;
    updateLevelSelection();
    level1Button.focus();
  } else if (currentLevel === 5 && levelCompleted) {
    stopArena();
    levelCompleteOverlay.hidden = true;
    startArena(5, true);
  }
});

victoryBackButton.addEventListener("click", () => {
  if (currentLevel !== 5 || !levelCompleted) {
    return;
  }

  stopArena();
  levelCompleteOverlay.hidden = true;
  arenaScreen.hidden = true;
  levelSelectScreen.hidden = false;
  updateLevelSelection();
  level1Button.focus();
});

window.addEventListener("keydown", (event) => {
  if (arenaScreen.hidden || levelCompleted) {
    return;
  }

  const key = event.key.toLowerCase();
  if (key === "a" || key === "d") {
    event.preventDefault();
    if (!event.repeat) {
      adjustWavePhase(key === "d" ? PHASE_STEP_DEGREES : -PHASE_STEP_DEGREES);
    }
    return;
  }

  if (currentLevel === 3 && (key === "q" || key === "e")) {
    event.preventDefault();
    if (!event.repeat) {
      adjustControlledTemperature(key === "e" ? 1 : -1);
    }
    return;
  }

  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
    event.preventDefault();
    keysPressed.add(event.key);
  }
});

window.addEventListener("keyup", (event) => {
  keysPressed.delete(event.key);
});

window.addEventListener("blur", () => {
  keysPressed.clear();
});

function startArena(levelNumber, resetRun) {
  currentLevel = levelNumber;
  levelCompleted = false;
  temperatureSafetyAlertActive = false;
  temperatureRecoveryMessageUntil = 0;
  levelCompleteOverlay.hidden = true;
  energyStation.readyAt = 0;

  if (resetRun) {
    score = 0;
    energy = 100;
    phaseDegrees = 0;
    elapsedTime = 0;
    anodes.forEach((anode) => {
      anode.temperature = 35 + ((Math.sin(anode.phase) + 1) / 2) * 65;
      anode.overheated = false;
      anode.coolingTimer = 0;
      anode.damageApplied = false;
    });
  }
  coolingStation.occupied = false;
  coolingMessageUntil = 0;
  dualWaveRetryMessageUntil = 0;
  dualWaveDetectedMessageUntil = 0;
  if (levelNumber === 4) {
    level4SuccessfulSyncs = 0;
  }
  level4PulseCycleTime = levelNumber === 4 || levelNumber === 5
    ? LEVEL4_PULSE_DURATION + LEVEL4_PULSE_RECOVERY_DURATION
    : 0;

  if (levelNumber === 3) {
    controlledTemperature = 55;
    temperatureInRangeTime = 0;
    anodes.forEach((anode) => {
      anode.temperature = controlledTemperature;
      anode.overheated = false;
      anode.coolingTimer = 0;
      anode.damageApplied = false;
    });
  }

  lastWaveTime = elapsedTime - 2.2;
  previousFrameTime = 0;
  player.x = 235;
  player.y = canvas.height / 2;
  wavePairs.length = 0;
  interceptionEffects.length = 0;
  interferenceNodes.forEach((node, index) => {
    const position = levelNumber === 3 || levelNumber === 4
      ? null
      : levelNodePositions[levelNumber][index];
    if (position) {
      node.x = position.x;
      node.y = position.y;
      node.radius = position.radius;
    }
    node.readyUntil = 0;
    node.activatedAt = 0;
    node.activated = false;
  });
  messageUntil = 0;
  nodeMessageUntil = 0;
  energyRechargeMessageUntil = 0;
  phaseFeedbackUntil = 0;
  screenFeedbackUntil = 0;
  canvasFrame.classList.remove("is-interference-hit");
  interferenceOutcome = "STANDBY";
  interferenceOutcomeUntil = 0;
  experimentNumber.textContent = String(levelNumber).padStart(2, "0");
  levelNumberValue.textContent = String(levelNumber).padStart(2, "0");
  arenaScreen.setAttribute("aria-label", `Level ${levelNumber} game arena`);
  canvas.setAttribute(
    "aria-label",
    levelNumber === 3
      ? "Level 3 temperature control arena. Use Q and E to adjust temperature; keep it between 60 and 70 degrees Celsius."
      : levelNumber === 4
        ? "Level 4 dual-wave arena. Guide the cyan and purple waves to the target node with the arrow keys."
      : levelNumber === 5
        ? "Level 5 final laboratory challenge. Activate all three nodes, manage energy, and wait through pulse locks."
        : `Level ${levelNumber} laboratory arena. Use arrow keys to move and A or D to adjust wave phase.`
  );
  if (levelNumber === 1) {
    arenaTitle.textContent = "INTERFERENCE ARENA";
    arenaIntro.textContent = "Guide the wave route with the arrow keys. Set phase to 180°, then reach each glowing node within 6 seconds to activate it for +50 points.";
    controlInstructions.textContent = "ARROWS MOVE • A -30° / D +30° • TARGET 180°";
  } else if (levelNumber === 2) {
    arenaTitle.textContent = "MULTI-NODE CHALLENGE";
    arenaIntro.textContent = "Waves follow the splitter when they spawn. Use arrows to aim through each node, set phase to 180°, then reach the charged node within 6 seconds for +50 points.";
    controlInstructions.textContent = "ARROWS MOVE • A -30° / D +30° • TARGET 180°";
  } else {
    if (levelNumber === 3) {
      arenaTitle.textContent = "TEMPERATURE CONTROL CHALLENGE";
      arenaIntro.textContent = "Use Q/E to adjust the temperature. Keep it between 60-70°C for 10 seconds; step onto the cooling station to cool it.";
      controlInstructions.textContent = "ARROWS MOVE • A -30° / D +30° • Q COOL / E HEAT";
    } else if (levelNumber === 4) {
      arenaTitle.textContent = "DUAL WAVE CHALLENGE";
      arenaIntro.textContent = `Set phase to 180°, then synchronize both waves at the target three times to unlock Level 5 (${level4SuccessfulSyncs}/${LEVEL4_SYNC_GOAL}).`;
      controlInstructions.textContent = "ARROWS AIM • A -30° / D +30° • TARGET 180°";
    } else {
      arenaTitle.textContent = "FINAL LABORATORY CHALLENGE";
      arenaIntro.textContent = "Activate all three target nodes while keeping energy above zero. Node activation pauses during pulse and recovery.";
      controlInstructions.textContent = "ARROWS MOVE • A -30° / D +30° • TARGET 180°";
    }
  }
  nodeProgress.hidden = levelNumber === 3;
  dualWaveProgress.hidden = levelNumber !== 4;
  level4PulseStatus.hidden = levelNumber !== 4 && levelNumber !== 5;
  cyanWaveIndicator.textContent = "CYAN WAVE · WAITING";
  purpleWaveIndicator.textContent = "PURPLE WAVE · WAITING";
  dualWaveTiming.textContent = "TIMING · ALIGN BOTH WAVES";
  cyanWaveIndicator.classList.remove("is-hit");
  purpleWaveIndicator.classList.remove("is-hit");
  dualWaveTiming.classList.remove("is-open", "is-success", "is-retry");
  temperatureTarget.hidden = levelNumber !== 3;
  temperatureStatus.hidden = levelNumber !== 3;
  temperatureProgress.hidden = levelNumber !== 3;
  temperatureMeter.setAttribute(
    "aria-label",
    levelNumber === 3 ? "Controlled chamber temperature" : "Glass anode temperature"
  );
  interceptionMessage.textContent = "ALIGN AT MEETING POINT OR REACH CHARGED NODES";
  interceptionMessage.parentElement.classList.remove(
    "wave-success",
    "anode-warning",
    "node-success",
    "wave-retry"
  );
  interferenceValue.textContent = "STANDBY";
  updatePhaseHud();
  interferenceCard.classList.remove("is-active", "is-success", "is-missed");
  keysPressed.clear();
  updateHud();
  updateNodeProgressHud();
  updateTemperatureHud();
  animationFrameId = requestAnimationFrame(animate);
}

function updateLevelSelection() {
  level1Unlocked = true;
  level2Unlocked = true;
  level3Unlocked = true;
  level4Unlocked = true;
  level5Unlocked = true;

  localStorage.setItem(LEVEL1_UNLOCK_KEY, "true");
  localStorage.setItem(LEVEL2_UNLOCK_KEY, "true");
  localStorage.setItem(LEVEL3_UNLOCK_KEY, "true");
  localStorage.setItem(LEVEL4_UNLOCK_KEY, "true");
  localStorage.setItem(LEVEL5_UNLOCK_KEY, "true");

  level1Button.disabled = false;
  level1Button.classList.remove("is-locked");
  level1Status.textContent = "UNLOCKED · PLAY";

  level2Button.disabled = false;
  level2Button.classList.remove("is-locked");
  level2Status.textContent = "UNLOCKED · PLAY";

  level3Button.disabled = false;
  level3Button.classList.remove("is-locked");
  level3Status.textContent = "UNLOCKED · PLAY";

  level4Button.disabled = false;
  level4Button.classList.remove("is-locked");
  level4Status.textContent = "UNLOCKED · PLAY";

  level5Button.disabled = false;
  level5Button.classList.remove("is-locked");
  level5Status.textContent = "UNLOCKED · PLAY";
}

updateLevelSelection();

function completeCurrentLevel() {
  if (levelCompleted) {
    return;
  }
  if (currentLevel === 4 && level4SuccessfulSyncs < LEVEL4_SYNC_GOAL) {
    return;
  }

  levelCompleted = true;
  keysPressed.clear();
  levelCompleteOverlay.hidden = false;
  victoryBackButton.hidden = true;
  levelCompleteEyebrow.innerHTML =
    '<span class="eyebrow-line" aria-hidden="true"></span> EXPERIMENT COMPLETE';

  if (currentLevel === 1) {
    localStorage.setItem(LEVEL1_COMPLETION_KEY, "true");
    level2Unlocked = true;
    levelCompleteTitle.textContent = "LEVEL 1 COMPLETE";
    levelCompleteMessage.textContent = `All three nodes are online. Score: ${String(score).padStart(4, "0")}. Level 2 is unlocked.`;
    continueLevelButton.querySelector("span").textContent = "CONTINUE TO LEVEL 2";
    updateLevelSelection();
  } else if (currentLevel === 2) {
    localStorage.setItem(LEVEL2_COMPLETION_KEY, "true");
    level3Unlocked = true;
    updateLevelSelection();
    levelCompleteTitle.textContent = "LEVEL 2 COMPLETE";
    levelCompleteMessage.textContent = `All three nodes are online. Score: ${String(score).padStart(4, "0")}. Level 3 is unlocked.`;
    continueLevelButton.querySelector("span").textContent = "RETURN TO LEVEL SELECT";
  } else if (currentLevel === 3) {
    localStorage.setItem(LEVEL4_UNLOCK_KEY, "true");
    level4Unlocked = true;
    levelCompleteTitle.textContent = "TEMPERATURE CONTROL COMPLETE";
    levelCompleteMessage.textContent = `Temperature held at 60-70°C. Level 4 is unlocked. Score: ${String(score).padStart(4, "0")}.`;
    continueLevelButton.querySelector("span").textContent = "RETURN TO LEVEL SELECT";
    updateLevelSelection();
  } else if (currentLevel === 4) {
    localStorage.setItem(LEVEL4_COMPLETION_KEY, "true");
    level5Unlocked = true;
    levelCompleteTitle.textContent = "LEVEL 4 COMPLETE";
    levelCompleteMessage.textContent = `Three synchronized wave pairs completed. Level 5 is unlocked. Score: ${String(score).padStart(4, "0")}.`;
    continueLevelButton.querySelector("span").textContent = "RETURN TO LEVEL SELECT";
    updateLevelSelection();
  } else if (currentLevel === 5) {
    levelCompleteEyebrow.innerHTML =
      '<span class="eyebrow-line" aria-hidden="true"></span> FINAL EXPERIMENT COMPLETE';
    levelCompleteTitle.textContent = "LABORATORY MASTERED!";
    levelCompleteMessage.innerHTML =
      `FINAL SCORE: ${String(score).padStart(4, "0")}<br>COMPLETED LEVELS: 5 / 5`;
    continueLevelButton.querySelector("span").textContent = "PLAY AGAIN";
    victoryBackButton.hidden = false;
  }

  continueLevelButton.focus();
}

function stopArena() {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }

  keysPressed.clear();
}

function adjustWavePhase(change) {
  phaseDegrees = (phaseDegrees + change + 360) % 360;
  phaseFeedbackUntil = elapsedTime + 0.5;
  const phaseRadians = (phaseDegrees * Math.PI) / 180;
  wavePairs.forEach((pair) => {
    pair.purple.phase = phaseRadians;
  });
  updatePhaseHud();
  updateInterferenceHud();
}

function adjustControlledTemperature(change) {
  controlledTemperature = Math.max(
    MIN_CHAMBER_TEMPERATURE,
    Math.min(MAX_CHAMBER_TEMPERATURE, controlledTemperature + change)
  );
  if (
    controlledTemperature < TEMPERATURE_TARGET_MIN ||
    controlledTemperature > TEMPERATURE_TARGET_MAX
  ) {
    temperatureInRangeTime = 0;
  }
  anodes.forEach((anode) => {
    anode.temperature = controlledTemperature;
    anode.overheated = controlledTemperature >= ANODE_OVERHEAT_TEMP;
  });
  updateTemperatureHud();
}

function updateCoolingStation(deltaTime) {
  if (currentLevel !== 3) {
    coolingStation.occupied = false;
    return;
  }

  const distance = Math.hypot(player.x - coolingStation.x, player.y - coolingStation.y);
  const isOccupied = distance <= coolingStation.radius + player.size;
  if (isOccupied && !coolingStation.occupied) {
    coolingMessageUntil = elapsedTime + 1.5;
  }
  coolingStation.occupied = isOccupied;

  if (isOccupied) {
    controlledTemperature = Math.max(
      MIN_CHAMBER_TEMPERATURE,
      controlledTemperature - COOLING_RATE * deltaTime
    );
    anodes.forEach((anode) => {
      anode.temperature = controlledTemperature;
    });
    updateTemperatureHud();
  }
}

function isDestructivePhase() {
  return phaseDegrees === DESTRUCTIVE_PHASE_DEGREES;
}

function updatePhaseHud() {
  phaseValue.textContent = `${String(phaseDegrees).padStart(3, "0")}°`;
  phaseReadout.classList.toggle("is-target", isDestructivePhase());
  phaseReadout.classList.toggle("is-changing", elapsedTime < phaseFeedbackUntil);
}

function animate(timestamp) {
  const deltaTime = previousFrameTime === 0
    ? 0
    : Math.min((timestamp - previousFrameTime) / 1000, 0.05);
  previousFrameTime = timestamp;
  elapsedTime += deltaTime;
  if (currentLevel === 4 || currentLevel === 5) {
    level4PulseCycleTime =
      (level4PulseCycleTime + deltaTime) % LEVEL4_PULSE_INTERVAL;
  }

  updatePhaseHud();
  if (levelCompleted) {
    updateInterceptionEffects(deltaTime);
    drawArena();
    animationFrameId = requestAnimationFrame(animate);
    return;
  }

  let movement;
  if (currentLevel === 3) {
    movement = movePlayer(deltaTime);
    updateCoolingStation(deltaTime);
    updateAnodes(deltaTime);
  } else {
    updateAnodes(deltaTime);
    movement = movePlayer(deltaTime);
  }
  updateAnodeContact();
  updateWavePairs(deltaTime, movement);
  updateInterferenceNodes();
  updateEnergyStation();
  updateInterceptionEffects(deltaTime);
  updateInterceptionMessage();
  updateInterferenceHud();
  canvasFrame.classList.toggle("is-interference-hit", elapsedTime < screenFeedbackUntil);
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
  if (currentLevel === 3) {
    anodes.forEach((anode) => {
      const wasOverheated = anode.overheated;
      anode.temperature = controlledTemperature;
      anode.overheated = controlledTemperature >= ANODE_OVERHEAT_TEMP;

      if (wasOverheated && !anode.overheated) {
        anode.coolingTimer = 1;
      } else if (anode.coolingTimer > 0) {
        anode.coolingTimer = Math.max(0, anode.coolingTimer - deltaTime);
      }
    });

    if (
      controlledTemperature >= TEMPERATURE_TARGET_MIN &&
      controlledTemperature <= TEMPERATURE_TARGET_MAX
    ) {
      temperatureInRangeTime += deltaTime;
    } else {
      temperatureInRangeTime = 0;
    }

    updateTemperatureHud();
    if (temperatureInRangeTime >= TEMPERATURE_HOLD_DURATION) {
      completeCurrentLevel();
    }
    return;
  }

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

  if (currentLevel === 3) {
    const isInRange =
      hottestTemperature >= TEMPERATURE_TARGET_MIN &&
      hottestTemperature <= TEMPERATURE_TARGET_MAX;
    const isAboveSafeLimit = hottestTemperature > TEMPERATURE_TARGET_MAX;
    if (isAboveSafeLimit) {
      temperatureSafetyAlertActive = true;
      temperatureRecoveryMessageUntil = 0;
    } else if (temperatureSafetyAlertActive && isInRange) {
      temperatureSafetyAlertActive = false;
      temperatureRecoveryMessageUntil = elapsedTime + 1.5;
    }

    temperatureCard.classList.toggle("is-correct", isInRange);
    temperatureCard.classList.toggle("is-too-low", hottestTemperature < TEMPERATURE_TARGET_MIN);
    temperatureCard.classList.toggle("is-too-high", hottestTemperature > TEMPERATURE_TARGET_MAX);
    temperatureCard.classList.toggle("is-safety-alert", isAboveSafeLimit);
    if (isAboveSafeLimit) {
      temperatureStatus.textContent = "SAFE LIMIT EXCEEDED!";
    } else if (elapsedTime < temperatureRecoveryMessageUntil) {
      temperatureStatus.textContent = "Temperature Safe!";
    } else if (isInRange) {
      temperatureStatus.textContent =
        `IN RANGE ${Math.floor(temperatureInRangeTime)}/${TEMPERATURE_HOLD_DURATION}s`;
    } else {
      temperatureStatus.textContent = "TOO LOW";
    }
    temperatureProgress.setAttribute("aria-valuenow", temperatureInRangeTime.toFixed(1));
    temperatureProgressFill.style.width =
      `${Math.min(temperatureInRangeTime / TEMPERATURE_HOLD_DURATION, 1) * 100}%`;
  } else {
    temperatureCard.classList.remove(
      "is-correct",
      "is-too-low",
      "is-too-high",
      "is-safety-alert"
    );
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

function updateEnergyStation() {
  if (currentLevel !== 2 || elapsedTime < energyStation.readyAt || energy >= 100) {
    return;
  }

  const distance = Math.hypot(player.x - energyStation.x, player.y - energyStation.y);
  if (distance > energyStation.radius + player.size) {
    return;
  }

  energy = Math.min(100, energy + ENERGY_STATION_RECHARGE);
  energyStation.readyAt = elapsedTime + ENERGY_STATION_COOLDOWN;
  energyRechargeMessageUntil = elapsedTime + ENERGY_RECHARGE_MESSAGE_DURATION;
  updateHud();
}

function updateWavePairs(deltaTime, movement) {
  if (
    elapsedTime - lastWaveTime >= 2.2 &&
    (currentLevel !== 4 || wavePairs.length === 0)
  ) {
    spawnInterferencePair();
    lastWaveTime = elapsedTime;
  }

  for (let index = wavePairs.length - 1; index >= 0; index -= 1) {
    const pair = wavePairs[index];

    if (pair.interferenceResolved) {
      pair.alignmentTime -= deltaTime;
      if (movement.moved && playerCrossedPoint(movement, pair.meetingX, pair.meetingY)) {
        if (isDestructivePhase()) {
          awardDestructiveInterference(pair);
          if (currentLevel === 4 && !pair.scored && pair.dualWaveOutcome !== "retry") {
            pair.dualWaveOutcome = "retry";
            dualWaveRetryMessageUntil = elapsedTime + 1.5;
          }
          wavePairs.splice(index, 1);
        }
      } else if (pair.alignmentTime <= 0) {
        interferenceOutcome = "MISSED";
        interferenceOutcomeUntil = elapsedTime + 1.2;
        if (currentLevel === 4 && !pair.scored && pair.dualWaveOutcome !== "retry") {
          pair.dualWaveOutcome = "retry";
          dualWaveRetryMessageUntil = elapsedTime + 1.5;
        }
        wavePairs.splice(index, 1);
      }
      continue;
    }

    pair.traveled = Math.min(pair.meetingDistance, pair.traveled + pair.speed * deltaTime);
    updateWavePosition(pair.cyan, pair.traveled);
    updateWavePosition(pair.purple, pair.traveled);
    updateNodesFromWaves(pair);

    if (pair.traveled >= pair.meetingDistance && !pair.interferenceResolved) {
      pair.interferenceResolved = true;
      pair.alignmentTime = 1.25;
      if (movement.moved && playerCrossedPoint(movement, pair.meetingX, pair.meetingY)) {
        if (isDestructivePhase()) {
          awardDestructiveInterference(pair);
          if (currentLevel === 4 && !pair.scored && pair.dualWaveOutcome !== "retry") {
            pair.dualWaveOutcome = "retry";
            dualWaveRetryMessageUntil = elapsedTime + 1.5;
          }
          wavePairs.splice(index, 1);
        }
      }
    }
  }
}

function updateNodesFromWaves(pair) {
  if (currentLevel === 4) {
    if (
      !isDestructivePhase() ||
      pair.dualWaveResolved ||
      isPulseActive() ||
      isPulseRecovering()
    ) {
      return;
    }

    if (
      !pair.dualWaveHits.cyan &&
      Math.hypot(pair.cyan.x - dualWaveTarget.x, pair.cyan.y - dualWaveTarget.y) <=
        dualWaveTarget.radius + pair.cyan.size
    ) {
      pair.dualWaveHits.cyan = true;
      pair.dualWaveHitAt.cyan = elapsedTime;
    }
    if (
      !pair.dualWaveHits.purple &&
      Math.hypot(pair.purple.x - dualWaveTarget.x, pair.purple.y - dualWaveTarget.y) <=
        dualWaveTarget.radius + pair.purple.size
    ) {
      pair.dualWaveHits.purple = true;
      pair.dualWaveHitAt.purple = elapsedTime;
    }

    if (pair.dualWaveHits.cyan && pair.dualWaveHits.purple) {
      pair.dualWaveResolved = true;
      if (
        Math.abs(pair.dualWaveHitAt.cyan - pair.dualWaveHitAt.purple) <=
        DUAL_WAVE_TIMING_TOLERANCE
      ) {
        pair.dualWaveTimingSuccess = true;
        pair.dualWaveOutcome = "success";
        awardDestructiveInterference(pair);
      } else {
        pair.dualWaveOutcome = "retry";
        dualWaveRetryMessageUntil = elapsedTime + 1.5;
      }
    }
    return;
  }

  if (!isDestructivePhase()) {
    return;
  }

  interferenceNodes.forEach((node) => {
    if (node.activated || pair.nodesPassed.has(node.id)) {
      return;
    }

    const cyanDistance = Math.hypot(pair.cyan.x - node.x, pair.cyan.y - node.y);
    const purpleDistance = Math.hypot(pair.purple.x - node.x, pair.purple.y - node.y);
    if (cyanDistance <= node.radius + 8 || purpleDistance <= node.radius + 8) {
      pair.nodesPassed.add(node.id);
      node.readyUntil = elapsedTime + NODE_READY_DURATION;
    }
  });
}

function updateInterferenceNodes() {
  if (currentLevel === 3 || currentLevel === 4) {
    return;
  }
  if (currentLevel === 5 && (isPulseActive() || isPulseRecovering())) {
    return;
  }

  if (
    currentLevel === 5 &&
    interferenceNodes.every((node) => node.activated) &&
    energy > 0
  ) {
    completeCurrentLevel();
    return;
  }

  interferenceNodes.forEach((node) => {
    if (node.activated || elapsedTime >= node.readyUntil) {
      return;
    }

    const distance = Math.hypot(player.x - node.x, player.y - node.y);
    if (distance <= node.radius + player.size) {
      activateInterferenceNode(node);
    }
  });
}

function activateInterferenceNode(node) {
  if (node.activated || elapsedTime >= node.readyUntil || !isDestructivePhase()) {
    return;
  }

  node.activated = true;
  node.activatedAt = elapsedTime;
  score += NODE_SCORE;
  if (currentLevel === 2 || currentLevel === 5) {
    energy = Math.max(0, energy - NODE_ACTIVATION_ENERGY_COST);
    energy = Math.min(100, energy + NODE_ACTIVATION_RECHARGE);
  }
  nodeMessageUntil = elapsedTime + 1.2;
  updateHud();
  updateNodeProgressHud();
  if (
    interferenceNodes.every((interferenceNode) => interferenceNode.activated) &&
    (currentLevel !== 5 || energy > 0)
  ) {
    completeCurrentLevel();
  }
}

function updateNodeProgressHud() {
  const activatedCount = interferenceNodes.filter((node) => node.activated).length;
  const isSyncProgress = currentLevel === 4;
  const progressCount = isSyncProgress ? level4SuccessfulSyncs : activatedCount;
  const progressTotal = isSyncProgress ? LEVEL4_SYNC_GOAL : interferenceNodes.length;
  const progressLabel = isSyncProgress ? "SYNCS" : "NODES";
  nodeProgressValue.textContent = progressCount === progressTotal
    ? `${progressLabel} ${progressCount}/${progressTotal} · COMPLETE`
    : `${progressLabel} ${progressCount}/${progressTotal}`;
  nodeProgressMeter.setAttribute("aria-label", isSyncProgress
    ? "Successful dual-wave sync progress"
    : "Activated interference nodes");
  nodeProgressMeter.setAttribute("aria-valuemax", String(progressTotal));
  nodeProgressMeter.setAttribute("aria-valuenow", String(progressCount));
  nodeProgressFill.style.width = `${(progressCount / progressTotal) * 100}%`;
}

function awardDestructiveInterference(pair) {
  if (
    pair.scored ||
    !isDestructivePhase() ||
    (currentLevel === 4 && !pair.dualWaveTimingSuccess)
  ) {
    return;
  }

  pair.scored = true;
  score += 100;
  energy = Math.min(100, energy + 8);
  if (currentLevel === 4) {
    level4SuccessfulSyncs += 1;
    updateNodeProgressHud();
  }
  interceptionEffects.push(createInterferenceEffect(pair.meetingX, pair.meetingY));
  messageUntil = elapsedTime + 1.5;
  screenFeedbackUntil = Math.max(screenFeedbackUntil, elapsedTime + 0.45);
  interferenceOutcome = "DESTRUCTIVE";
  interferenceOutcomeUntil = elapsedTime + 1.5;
  updateHud();
  if (currentLevel === 4 && level4SuccessfulSyncs >= LEVEL4_SYNC_GOAL) {
    completeCurrentLevel();
  }
}

function spawnInterferencePair() {
  const targetX = player.x;
  const targetY = player.y;
  const deltaX = targetX - filament.x;
  const deltaY = targetY - filament.y;
  const distance = Math.hypot(deltaX, deltaY);

  if (distance < 80) {
    return;
  }

  const directionX = deltaX / distance;
  const directionY = deltaY / distance;
  const meetingX = (filament.x + targetX) / 2;
  const meetingY = (filament.y + targetY) / 2;
  const phaseRadians = (phaseDegrees * Math.PI) / 180;

  wavePairs.push({
    cyan: createWave(filament.x, filament.y, directionX, directionY, "102, 244, 241", "#66f4f1", 0),
    purple: createWave(targetX, targetY, -directionX, -directionY, "173, 122, 255", "#ad7aff", phaseRadians),
    meetingX,
    meetingY,
    meetingDistance: distance / 2,
    traveled: 0,
    speed: 180,
    nodesPassed: new Set(),
    scored: false,
    dualWaveHits: { cyan: false, purple: false },
    dualWaveHitAt: { cyan: 0, purple: 0 },
    dualWaveResolved: false,
    dualWaveTimingSuccess: false,
    dualWaveDetected: false,
    dualWaveOutcome: "",
    interferenceResolved: false
  });
}

function createWave(x, y, directionX, directionY, color, glow, phase) {
  return {
    startX: x,
    startY: y,
    x,
    y,
    directionX,
    directionY,
    traveled: 0,
    size: 8,
    color,
    glow,
    phase
  };
}

function updateWavePosition(wave, traveled) {
  wave.traveled = traveled;
  wave.x = wave.startX + wave.directionX * traveled;
  wave.y = wave.startY + wave.directionY * traveled;
}

function playerCrossedPoint(movement, pointX, pointY) {
  const moveX = player.x - movement.previousX;
  const moveY = player.y - movement.previousY;
  const moveLength = moveX ** 2 + moveY ** 2;
  let closestProgress = 0;

  if (moveLength > 0) {
    closestProgress = Math.max(0, Math.min(
      1,
      ((pointX - movement.previousX) * moveX + (pointY - movement.previousY) * moveY) / moveLength
    ));
  }

  const closestX = movement.previousX + moveX * closestProgress;
  const closestY = movement.previousY + moveY * closestProgress;
  return Math.hypot(pointX - closestX, pointY - closestY) <= player.size + 18;
}

function updateInterceptionEffects(deltaTime) {
  for (let index = interceptionEffects.length - 1; index >= 0; index -= 1) {
    const effect = interceptionEffects[index];
    effect.age += deltaTime;
    if (effect.age >= effect.lifetime) {
      interceptionEffects.splice(index, 1);
      continue;
    }

    effect.particles.forEach((particle) => {
      particle.x += particle.velocityX * deltaTime;
      particle.y += particle.velocityY * deltaTime;
      particle.velocityX *= 1 - deltaTime * 1.5;
      particle.velocityY *= 1 - deltaTime * 1.5;
    });
  }
}

function createInterferenceEffect(x, y) {
  const particles = [];
  const particleCount = 24;

  for (let index = 0; index < particleCount; index += 1) {
    const angle = (Math.PI * 2 * index) / particleCount + Math.random() * 0.15;
    const speed = 65 + Math.random() * 105;
    particles.push({
      x,
      y,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      size: 1.5 + Math.random() * 2,
      color: index % 2 === 0 ? "#66f4f1" : "#ad7aff"
    });
  }

  return { x, y, age: 0, lifetime: 0.72, particles };
}

function updateInterceptionMessage() {
  const nearHotAnode = anodes.some((anode) => {
    const distance = Math.hypot(player.x - anode.x, player.y - anode.y);
    return anode.overheated && distance <= anode.warningRadius + player.size;
  });
  const messageContainer = interceptionMessage.parentElement;

  messageContainer.classList.remove(
    "wave-success",
    "wave-retry",
    "wave-detected",
    "anode-warning",
    "node-success",
    "energy-recharge",
    "cooling-active"
  );
  if (currentLevel === 4 && elapsedTime < dualWaveRetryMessageUntil) {
    interceptionMessage.textContent = "RETRY: WAVES OUT OF SYNC";
    messageContainer.classList.add("wave-retry");
  } else if (currentLevel === 4 && elapsedTime < messageUntil) {
    interceptionMessage.textContent = "DUAL WAVE SYNC +100";
    messageContainer.classList.add("wave-success");
  } else if (nearHotAnode) {
    interceptionMessage.textContent = "WARNING: HOT ANODE NEARBY";
    messageContainer.classList.add("anode-warning");
  } else if (currentLevel === 4 && elapsedTime < dualWaveDetectedMessageUntil) {
    interceptionMessage.textContent = "Wave Detected!";
    messageContainer.classList.add("wave-detected");
  } else if (
    currentLevel === 3 &&
    (coolingStation.occupied || elapsedTime < coolingMessageUntil)
  ) {
    interceptionMessage.textContent = "Cooling Activated!";
    messageContainer.classList.add("cooling-active");
  } else if (elapsedTime < energyRechargeMessageUntil) {
    interceptionMessage.textContent = "Energy Recharged!";
    messageContainer.classList.add("energy-recharge");
  } else if (elapsedTime < nodeMessageUntil) {
    interceptionMessage.textContent = "Node Activated!";
    messageContainer.classList.add("node-success");
  } else if (elapsedTime < messageUntil) {
    interceptionMessage.textContent = currentLevel === 4
      ? "DUAL WAVE SYNC +100"
      : "DESTRUCTIVE INTERFERENCE +100";
    messageContainer.classList.add("wave-success");
  } else if (currentLevel === 4) {
    interceptionMessage.textContent = "AIM BOTH WAVES THROUGH THE DUAL TARGET";
  } else {
    interceptionMessage.textContent = "ALIGN AT MEETING POINT OR REACH CHARGED NODES";
  }
}

function updateInterferenceHud() {
  let status = "STANDBY";
  if (wavePairs.some((pair) => pair.interferenceResolved)) {
    status = isDestructivePhase() ? "ALIGN NOW" : "SET 180°";
  } else if (wavePairs.length > 0) {
    status = "WAVES INBOUND";
  } else if (elapsedTime < interferenceOutcomeUntil) {
    status = interferenceOutcome;
  }

  if (interferenceValue.textContent !== status) {
    interferenceValue.textContent = status;
  }

  interferenceCard.classList.toggle(
    "is-active",
    status === "WAVES INBOUND" || status === "ALIGN NOW" || status === "SET 180°"
  );
  interferenceCard.classList.toggle("is-success", status === "DESTRUCTIVE");
  interferenceCard.classList.toggle("is-missed", status === "MISSED");
  updateDualWaveIndicators();
  updatePulseStatus();
}

function updateDualWaveIndicators() {
  if (currentLevel !== 4) {
    return;
  }

  const pair = wavePairs[wavePairs.length - 1];
  const cyanReached = Boolean(pair && pair.dualWaveHits.cyan);
  const purpleReached = Boolean(pair && pair.dualWaveHits.purple);
  const timingSuccess = Boolean(pair && pair.dualWaveTimingSuccess);
  let bothWavesApproaching = false;
  let timingWindowOpen = false;

  if (pair && !pair.dualWaveResolved && !pair.interferenceResolved) {
    const approachRadius = dualWaveTarget.radius + DUAL_WAVE_APPROACH_DISTANCE;
    const cyanDistance = Math.hypot(
      pair.cyan.x - dualWaveTarget.x,
      pair.cyan.y - dualWaveTarget.y
    );
    const purpleDistance = Math.hypot(
      pair.purple.x - dualWaveTarget.x,
      pair.purple.y - dualWaveTarget.y
    );
    bothWavesApproaching =
      cyanDistance <= approachRadius && purpleDistance <= approachRadius;
    timingWindowOpen = bothWavesApproaching && isDestructivePhase();
    if (bothWavesApproaching && !pair.dualWaveDetected) {
      pair.dualWaveDetected = true;
      dualWaveDetectedMessageUntil = elapsedTime + 1.5;
    }
  }

  cyanWaveIndicator.textContent = pair
    ? `CYAN WAVE · ${cyanReached ? "TARGET HIT" : "INBOUND"}`
    : "CYAN WAVE · WAITING";
  purpleWaveIndicator.textContent = pair
    ? `PURPLE WAVE · ${purpleReached ? "TARGET HIT" : "INBOUND"}`
    : "PURPLE WAVE · WAITING";
  cyanWaveIndicator.classList.toggle("is-hit", cyanReached && timingSuccess);
  purpleWaveIndicator.classList.toggle("is-hit", purpleReached && timingSuccess);
  if (!pair) {
    dualWaveTiming.textContent = "TIMING · ALIGN BOTH WAVES";
  } else if (pair.dualWaveOutcome === "success") {
    dualWaveTiming.textContent = "SYNC SUCCESS · +100";
  } else if (pair.dualWaveOutcome === "retry") {
    dualWaveTiming.textContent = "OUT OF SYNC · RETRY";
  } else {
    dualWaveTiming.textContent = timingWindowOpen
      ? "SYNC WINDOW OPEN"
      : "TIMING · WAVES INBOUND";
  }
  dualWaveTiming.classList.toggle("is-open", timingWindowOpen);
  dualWaveTiming.classList.toggle(
    "is-success",
    Boolean(pair && pair.dualWaveOutcome === "success")
  );
  dualWaveTiming.classList.toggle(
    "is-retry",
    Boolean(pair && pair.dualWaveOutcome === "retry")
  );
}

function updatePulseStatus() {
  if (currentLevel !== 4 && currentLevel !== 5) {
    return;
  }

  const pulseWarning =
    level4PulseCycleTime >= LEVEL4_PULSE_INTERVAL - LEVEL4_PULSE_WARNING_DURATION;
  const pulseActive = isPulseActive();
  const pulseRecovering = isPulseRecovering();
  let statusText;
  if (pulseActive) {
    statusText = "PULSE ACTIVE · NODE LOCKED";
  } else if (pulseRecovering) {
    const recoveryRemaining = Math.ceil(
        LEVEL4_PULSE_DURATION + LEVEL4_PULSE_RECOVERY_DURATION - level4PulseCycleTime
    );
    statusText = `PULSE ENDED · NODE LOCKED ${recoveryRemaining}s`;
  } else if (pulseWarning) {
    statusText = `PULSE WARNING · ${Math.ceil(
        LEVEL4_PULSE_INTERVAL - level4PulseCycleTime
    )}s`;
  } else {
    statusText = `READY · NEXT PULSE IN ${Math.ceil(
        LEVEL4_PULSE_INTERVAL - level4PulseCycleTime
    )}s`;
  }
  if (level4PulseStatus.textContent !== statusText) {
    level4PulseStatus.textContent = statusText;
  }
  level4PulseStatus.classList.toggle("is-warning", pulseWarning);
  level4PulseStatus.classList.toggle("is-active", pulseActive);
  level4PulseStatus.classList.toggle("is-recovery", pulseRecovering);
  level4PulseStatus.classList.toggle(
    "is-ready",
    !pulseWarning && !pulseActive && !pulseRecovering
  );
}

function isPulseActive() {
  return (currentLevel === 4 || currentLevel === 5) &&
    level4PulseCycleTime < LEVEL4_PULSE_DURATION;
}

function isPulseRecovering() {
  return (currentLevel === 4 || currentLevel === 5) &&
    level4PulseCycleTime >= LEVEL4_PULSE_DURATION &&
    level4PulseCycleTime <
      LEVEL4_PULSE_DURATION + LEVEL4_PULSE_RECOVERY_DURATION;
}

function updateHud() {
  scoreValue.textContent = String(score).padStart(4, "0");
  energyValue.textContent = `${Math.round(energy)}%`;
  energyMeter.setAttribute("aria-valuenow", String(Math.round(energy)));
  energyFill.style.width = `${energy}%`;
  energyUsageIndicator.hidden = currentLevel !== 2 && currentLevel !== 5;
  energyUsageIndicator.textContent =
    `NODE COST -${NODE_ACTIVATION_ENERGY_COST}% / RECHARGE +${NODE_ACTIVATION_RECHARGE}%`;
  energyWarning.hidden = energy > LOW_ENERGY_THRESHOLD;
  energyCard.classList.toggle("is-low", energy <= LOW_ENERGY_THRESHOLD);
}

function drawArena() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#080d18";
  context.fillRect(0, 0, canvas.width, canvas.height);

  drawGrid();
  drawLevelTwoNodePath();
  drawWavePairs();
  drawInterferenceNodes();
  drawEnergyStation();
  drawCoolingStation();
  drawDualWaveTarget();
  drawAnodes();
  drawFilament();
  drawEnergyBeam();
  drawSplitter();
  drawInterceptionEffects();
}

function drawEnergyStation() {
  if (currentLevel !== 2) {
    return;
  }

  const isReady = elapsedTime >= energyStation.readyAt;
  const pulse = 0.5 + Math.sin(elapsedTime * 5) * 0.5;
  const color = isReady ? "#66f4f1" : "#ad7aff";

  context.save();
  context.beginPath();
  context.arc(
    energyStation.x,
    energyStation.y,
    energyStation.radius + (isReady ? pulse * 3 : 0),
    0,
    Math.PI * 2
  );
  context.fillStyle = isReady ? "rgba(102, 244, 241, 0.12)" : "rgba(173, 122, 255, 0.08)";
  context.strokeStyle = isReady
    ? `rgba(102, 244, 241, ${0.65 + pulse * 0.35})`
    : "rgba(173, 122, 255, 0.5)";
  context.lineWidth = 2;
  context.shadowBlur = isReady ? 18 : 8;
  context.shadowColor = color;
  context.fill();
  context.stroke();

  context.fillStyle = color;
  context.font = "bold 14px monospace";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("+", energyStation.x, energyStation.y);
  context.font = "8px monospace";
  context.textBaseline = "alphabetic";
  context.fillText(
    isReady ? "RECHARGE +25%" : "RECHARGING",
    energyStation.x,
    energyStation.y + energyStation.radius + 14
  );
  context.restore();
}

function drawCoolingStation() {
  if (currentLevel !== 3) {
    return;
  }

  const pulse = 0.5 + Math.sin(elapsedTime * 5) * 0.5;
  const color = "#66f4f1";
  const radius = coolingStation.radius + (coolingStation.occupied ? pulse * 5 : 0);

  context.save();
  context.beginPath();
  context.arc(coolingStation.x, coolingStation.y, radius, 0, Math.PI * 2);
  context.fillStyle = `rgba(102, 244, 241, ${coolingStation.occupied ? 0.2 : 0.08})`;
  context.strokeStyle = `rgba(102, 244, 241, ${0.5 + pulse * 0.5})`;
  context.lineWidth = 2;
  context.shadowBlur = coolingStation.occupied ? 20 : 10;
  context.shadowColor = color;
  context.fill();
  context.stroke();

  context.beginPath();
  context.moveTo(coolingStation.x - 8, coolingStation.y);
  context.lineTo(coolingStation.x + 8, coolingStation.y);
  context.moveTo(coolingStation.x, coolingStation.y - 8);
  context.lineTo(coolingStation.x, coolingStation.y + 8);
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.stroke();

  context.fillStyle = color;
  context.font = "8px monospace";
  context.textAlign = "center";
  context.fillText("COOLING STATION", coolingStation.x, coolingStation.y + coolingStation.radius + 14);
  context.restore();
}

function drawDualWaveTarget() {
  if (currentLevel !== 4) {
    return;
  }

  const pair = wavePairs[wavePairs.length - 1];
  const isAligned = Boolean(pair && pair.dualWaveOutcome === "success");
  const isOutOfSync = Boolean(pair && pair.dualWaveOutcome === "retry");
  const isDetected = Boolean(pair && pair.dualWaveDetected);
  const isPulseWarning =
    level4PulseCycleTime >= LEVEL4_PULSE_INTERVAL - LEVEL4_PULSE_WARNING_DURATION;
  const pulseActive = isPulseActive();
  const pulseRecovering = isPulseRecovering();
  const pulse = 0.5 + Math.sin(elapsedTime * 5) * 0.5;
  const color = isAligned
    ? "#69ed9b"
    : isOutOfSync || pulseActive
      ? "#ff6249"
      : isPulseWarning
        ? "#ffb54f"
        : pulseRecovering || isDetected
          ? "#66f4f1"
          : "#ad7aff";

  context.save();
  context.beginPath();
  context.arc(
    dualWaveTarget.x,
    dualWaveTarget.y,
    dualWaveTarget.radius + pulse * 3,
    0,
    Math.PI * 2
  );
  context.setLineDash([5, 4]);
  context.strokeStyle = isAligned
    ? "rgba(105, 237, 155, 0.9)"
    : isOutOfSync || pulseActive
      ? "rgba(255, 98, 73, 0.9)"
      : isPulseWarning
        ? "rgba(255, 181, 79, 0.9)"
        : pulseRecovering || isDetected
          ? "rgba(102, 244, 241, 0.9)"
          : "rgba(173, 122, 255, 0.75)";
  context.lineWidth = 2;
  context.shadowBlur = 14;
  context.shadowColor = color;
  context.stroke();
  context.setLineDash([]);

  context.beginPath();
  context.arc(dualWaveTarget.x, dualWaveTarget.y, 4 + pulse * 2, 0, Math.PI * 2);
  context.fillStyle = color;
  context.fill();
  context.font = "8px monospace";
  context.textAlign = "center";
  context.fillText(
    isAligned ? "TARGET ACTIVATED" : "DUAL WAVE TARGET",
    dualWaveTarget.x,
    dualWaveTarget.y - dualWaveTarget.radius - 9
  );
  context.restore();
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

function drawWavePairs() {
  wavePairs.forEach((pair) => {
    if (!pair.interferenceResolved) {
      drawWavePulse(pair.cyan);
      drawWavePulse(pair.purple);
    }

    const markerPulse = pair.interferenceResolved
      ? 17 + Math.sin(elapsedTime * 11) * 3
      : 12 + Math.sin(elapsedTime * 8) * 2;
    context.save();
    context.beginPath();
    context.arc(pair.meetingX, pair.meetingY, markerPulse, 0, Math.PI * 2);
    context.setLineDash(pair.interferenceResolved ? [] : [3, 5]);
    context.strokeStyle = pair.interferenceResolved && isDestructivePhase()
      ? "rgba(102, 244, 241, 0.9)"
      : "rgba(173, 122, 255, 0.6)";
    context.lineWidth = pair.interferenceResolved ? 2.5 : 1.5;
    context.shadowBlur = pair.interferenceResolved ? 24 : 10;
    context.shadowColor = pair.interferenceResolved && isDestructivePhase() ? "#66f4f1" : "#ad7aff";
    context.stroke();

    if (pair.interferenceResolved) {
      context.beginPath();
      context.arc(pair.meetingX, pair.meetingY, markerPulse * 0.55, 0, Math.PI * 2);
      context.strokeStyle = isDestructivePhase()
        ? "rgba(173, 122, 255, 0.85)"
        : "rgba(255, 160, 112, 0.8)";
      context.lineWidth = 2;
      context.shadowColor = isDestructivePhase() ? "#ad7aff" : "#ff9a4c";
      context.stroke();
    }

    context.restore();
  });
}

function drawLevelTwoNodePath() {
  if (currentLevel !== 2 && currentLevel !== 5) {
    return;
  }

  const route = [filament, ...interferenceNodes];
  const nextNodeIndex = interferenceNodes.findIndex((node) => !node.activated);
  const allNodesActive = nextNodeIndex === -1;
  const lastActivationTime = Math.max(...interferenceNodes.map((node) => node.activatedAt));
  const completionEffectAge = elapsedTime - lastActivationTime;

  context.save();
  context.beginPath();
  context.moveTo(route[0].x, route[0].y);
  route.slice(1).forEach((point) => context.lineTo(point.x, point.y));
  context.lineCap = "round";
  context.setLineDash([6, 7]);
  context.strokeStyle = "rgba(173, 122, 255, 0.32)";
  context.lineWidth = 2;
  context.shadowBlur = 8;
  context.shadowColor = "#ad7aff";
  context.stroke();
  context.setLineDash([]);

  if (allNodesActive) {
    if (completionEffectAge < 0.9) {
      const opacity = 1 - completionEffectAge / 0.9;
      context.beginPath();
      context.moveTo(route[0].x, route[0].y);
      route.slice(1).forEach((point) => context.lineTo(point.x, point.y));
      context.strokeStyle = `rgba(102, 244, 241, ${opacity})`;
      context.lineWidth = 3;
      context.shadowBlur = 22;
      context.shadowColor = "#66f4f1";
      context.stroke();
    }
  } else {
    const start = route[nextNodeIndex];
    const target = route[nextNodeIndex + 1];
    const pulse = 0.75 + Math.sin(elapsedTime * 7) * 0.25;
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.lineTo(target.x, target.y);
    context.strokeStyle = `rgba(102, 244, 241, ${pulse})`;
    context.lineWidth = 3;
    context.shadowBlur = 18;
    context.shadowColor = "#66f4f1";
    context.stroke();
  }

  context.restore();
}

function drawInterferenceNodes() {
  if (currentLevel === 3 || currentLevel === 4) {
    return;
  }

  interferenceNodes.forEach((node) => {
    const isReady = !node.activated && elapsedTime < node.readyUntil;
    const pulse = 0.5 + Math.sin(elapsedTime * 8 + node.id) * 0.5;
    const color = node.activated || isReady ? "#66f4f1" : "#ad7aff";

    context.save();
    const activationAge = elapsedTime - node.activatedAt;
    if (node.activated && activationAge < 0.65) {
      const activationProgress = activationAge / 0.65;
      context.beginPath();
      context.arc(
        node.x,
        node.y,
        node.radius + 3 + activationProgress * 20,
        0,
        Math.PI * 2
      );
      context.strokeStyle = `rgba(102, 244, 241, ${1 - activationProgress})`;
      context.lineWidth = 2.5 * (1 - activationProgress) + 0.5;
      context.shadowBlur = 16;
      context.shadowColor = "#66f4f1";
      context.stroke();
    }

    context.beginPath();
    context.arc(node.x, node.y, node.radius + (isReady ? pulse * 4 : 0), 0, Math.PI * 2);
    context.setLineDash(node.activated || isReady ? [] : [4, 5]);
    context.strokeStyle = node.activated
      ? "rgba(102, 244, 241, 0.95)"
      : isReady
        ? `rgba(102, 244, 241, ${0.65 + pulse * 0.35})`
        : "rgba(173, 122, 255, 0.55)";
    context.fillStyle = node.activated
      ? "rgba(102, 244, 241, 0.18)"
      : isReady
        ? `rgba(102, 244, 241, ${0.08 + pulse * 0.1})`
        : "rgba(173, 122, 255, 0.06)";
    context.lineWidth = node.activated || isReady ? 2.5 : 1.5;
    context.shadowBlur = node.activated || isReady ? 18 + pulse * 8 : 7;
    context.shadowColor = color;
    context.fill();
    context.stroke();
    context.setLineDash([]);

    context.fillStyle = color;
    context.font = "9px monospace";
    context.textAlign = "center";
    context.fillText(
      node.activated ? "ONLINE" : isReady ? "CHARGED" : `NODE 0${node.id}`,
      node.x,
      node.y - node.radius - 8
    );

    context.beginPath();
    if (node.activated) {
      context.moveTo(node.x - 5, node.y);
      context.lineTo(node.x - 1, node.y + 4);
      context.lineTo(node.x + 6, node.y - 5);
    } else {
      context.arc(node.x, node.y, isReady ? 4 + pulse * 2 : 3, 0, Math.PI * 2);
    }
    context.strokeStyle = color;
    context.lineWidth = 2;
    context.stroke();
    context.restore();
  });
}

function drawWavePulse(wave) {
  const trailLength = Math.min(wave.traveled, 48);
  const trailX = wave.x - wave.directionX * trailLength;
  const trailY = wave.y - wave.directionY * trailLength;
  const trail = context.createLinearGradient(trailX, trailY, wave.x, wave.y);
  const pulse = 1 + Math.sin(elapsedTime * 12 + wave.traveled * 0.04 + wave.phase) * 0.25;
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
    const progress = effect.age / effect.lifetime;
    const opacity = 1 - progress;

    effect.particles.forEach((particle) => {
      context.save();
      context.globalAlpha = opacity;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size * (1 - progress * 0.5), 0, Math.PI * 2);
      context.fillStyle = particle.color;
      context.shadowBlur = 10 * opacity;
      context.shadowColor = particle.color;
      context.fill();
      context.restore();
    });

    context.save();
    context.beginPath();
    context.arc(effect.x, effect.y, player.size + progress * 48, 0, Math.PI * 2);
    context.strokeStyle = `rgba(102, 244, 241, ${opacity})`;
    context.lineWidth = 3 * opacity + 1;
    context.shadowBlur = 16;
    context.shadowColor = "#66f4f1";
    context.stroke();

    context.beginPath();
    context.arc(effect.x, effect.y, player.size * 0.6 + progress * 30, 0, Math.PI * 2);
    context.strokeStyle = `rgba(173, 122, 255, ${opacity})`;
    context.lineWidth = 2;
    context.shadowColor = "#ad7aff";
    context.stroke();

    context.beginPath();
    context.arc(effect.x, effect.y, Math.max(1, 5 * (1 - progress)), 0, Math.PI * 2);
    context.fillStyle = "#f4ffff";
    context.fill();
    context.restore();
  });
}

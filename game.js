const canvas = document.getElementById("gameCanvas");
const context = canvas.getContext("2d");

// Draw a simple laboratory backdrop. Gameplay can be added here later.
const background = context.createLinearGradient(0, 0, 0, canvas.height);
background.addColorStop(0, "#0b202c");
background.addColorStop(1, "#071018");
context.fillStyle = background;
context.fillRect(0, 0, canvas.width, canvas.height);

// Add faint grid lines to suggest a futuristic lab display.
context.strokeStyle = "rgba(80, 190, 210, 0.12)";
context.lineWidth = 1;

for (let x = 0; x <= canvas.width; x += 48) {
  context.beginPath();
  context.moveTo(x, 0);
  context.lineTo(x, canvas.height);
  context.stroke();
}

for (let y = 0; y <= canvas.height; y += 48) {
  context.beginPath();
  context.moveTo(0, y);
  context.lineTo(canvas.width, y);
  context.stroke();
}

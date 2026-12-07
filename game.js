const startButton = document.getElementById("start-button");
const welcomePanel = document.getElementById("welcome-panel");

startButton.addEventListener("click", () => {
  welcomePanel.hidden = false;
  startButton.setAttribute("aria-expanded", "true");
});

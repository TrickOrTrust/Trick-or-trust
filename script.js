/* ===== ELEMENTS ===== */
const loadingPercent = document.getElementById("loadingPercent");
const loadingProgress = document.getElementById("loadingProgress");
const loadingScreen = document.getElementById("loadingScreen");
const gameContainer = document.getElementById("gameContainer");

const potEl = document.getElementById("pot");
const coinsEl = document.getElementById("coins");
const statusEl = document.getElementById("status");
const chatBox = document.getElementById("chatBox");
const chatInput = document.getElementById("chatInput");
const stolenEl = document.getElementById("aiStolen");

const splitBtn = document.getElementById("splitBtn");
const stealBtn = document.getElementById("stealBtn");
const getNowBtn = document.getElementById("getNowBtn");
const newRoundBtn = document.getElementById("newRoundBtn");

/* ===== LOADING ===== */
let load = 0;
const loadInt = setInterval(() => {
  load++;
  loadingProgress.style.width = load + "%";
  loadingPercent.textContent = load + "%";

  if (load >= 100) {
    clearInterval(loadInt);
    loadingScreen.style.display = "none";
    gameContainer.style.display = "block";
    newRound();
  }
}, 60);

/* ===== STATE ===== */
let coins = 0;
let pot = 0;
let aiChoice = null;
let phase = "idle";
let extraLuck = false;
let getNowUnlocked = false;
let aiCoins = 0; // Hoeveel de AI gestolen heeft

/* ===== AI ===== */
let aiNames = ["Alex", "Sam", "Jordan", "Morgan"];
let aiNameValue = aiNames[Math.floor(Math.random() * aiNames.length)];
document.getElementById("aiName").textContent = `AI: ${aiNameValue}`;

/* ===== GAME FLOW ===== */
function newRound() {
  phase = "vote";
  chatBox.innerHTML = "";
  pot = generatePot();
  potEl.textContent = pot;
  statusEl.textContent = "Make your choice.";

  splitBtn.disabled = false;
  stealBtn.disabled = false;

  // AI kiest willekeurig
  aiChoice = Math.random() < 0.5 ? "split" : "steal";

  updateGetNow();
}

/* ===== PLAYER ACTIONS ===== */
splitBtn.onclick = () => choose("split");
stealBtn.onclick = () => choose("steal");
newRoundBtn.onclick = newRound;

function choose(choice) {
  if (phase !== "vote") return;
  phase = "waiting";

  splitBtn.disabled = true;
  stealBtn.disabled = true;

  statusEl.textContent = "AI is thinking...";

  // AI reageert na 3 seconden
  setTimeout(() => {
    reveal(choice);
  }, 3000);
}

/* ===== ROUND RESULT ===== */
function reveal(playerChoice) {
  phase = "end";

  let gain = 0;
  if (playerChoice === "split" && aiChoice === "split") gain = pot / 2;
  if (playerChoice === "steal" && aiChoice === "split") gain = pot;
  if (playerChoice === "split" && aiChoice === "steal") {
    aiCoins += pot;
    stolenEl.textContent = `AI Coins Stolen: €${aiCoins}`;
  }

  coins += gain;
  coinsEl.textContent = `Coins: €${coins}`;

  let resultText = "";
  if (playerChoice === "split" && aiChoice === "split") {
    resultText = "Both split. You get half.";
  } else if (playerChoice === "steal" && aiChoice === "split") {
    resultText = "You stole the full pot!";
  } else if (playerChoice === "split" && aiChoice === "steal") {
    resultText = "AI stole everything.";
  } else {
    resultText = "Both stole. Nobody wins.";
  }

  statusEl.textContent = resultText;

  addChat(aiNameValue, aiChoice === "split"
    ? "I decided to play fair."
    : "I chose to steal."
  );

  aiChoice = null;
}

/* ===== GET IT NOW ===== */
getNowBtn.onclick = () => {
  if (!getNowUnlocked || phase !== "vote") return;

  phase = "end";
  coins += pot;
  coinsEl.textContent = `Coins: €${coins}`;
  statusEl.textContent = "You took the money instantly.";

  addChat(aiNameValue, "That was a bold move.");

  getNowUnlocked = false;
  updateGetNow();
  aiChoice = null;
};

function updateGetNow() {
  getNowBtn.classList.toggle(
    "locked",
    !getNowUnlocked || phase !== "vote"
  );
}

/* ===== POT SYSTEM ===== */
function generatePot() {
  let roll = Math.random();
  if (extraLuck) roll = roll / 2;

  if (roll < 0.60) return rand(100, 800);
  if (roll < 0.85) return rand(800, 6000);
  if (roll < 0.95) return rand(6000, 30000);
  if (roll < 0.99) return rand(30000, 120000);
  return rand(120000, 300000);
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/* ===== CHAT ===== */
document.getElementById("sendBtn").onclick = sendMessage;

function sendMessage() {
  const text = chatInput.value.trim();
  if (!text) return;
  chatInput.value = "";

  addChat("Me", text);

  // AI antwoord na 3 seconden
  setTimeout(() => {
    addChat(aiNameValue, randomAIResponse());
  }, 3000);
}

function randomAIResponse() {
  const responses = [
    "Interesting...",
    "I haven't decided yet.",
    "Trust is risky.",
    "We'll see.",
    "Money changes things."
  ];
  return responses[Math.floor(Math.random() * responses.length)];
}

function addChat(sender, text) {
  const div = document.createElement("div");
  div.textContent = `${sender}: ${text}`;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

/* ===== SHOP ===== */
shopBtn.onclick = () => shop.classList.toggle("hidden");
closeShop.onclick = () => shop.classList.toggle("hidden");

// Extra upgrades
buyLuck.onclick = () => {
  if (coins < 1200) return alert("Not enough coins");
  coins -= 1200;
  extraLuck = true;
  coinsEl.textContent = `Coins: €${coins}`;
};

buyGetNow.onclick = () => {
  if (coins < 750) return alert("Not enough coins");
  coins -= 750;
  getNowUnlocked = true;
  coinsEl.textContent = `Coins: €${coins}`;
  updateGetNow();
};

// AI naam kopen voor 100 coins
document.getElementById("buyAIName").onclick = () => {
  if (coins < 100) return alert("Not enough coins");
  const newName = prompt("Enter AI name:");
  if (!newName) return;
  coins -= 100;
  aiNameValue = newName;
  document.getElementById("aiName").textContent = `AI: ${aiNameValue}`;
  coinsEl.textContent = `Coins: €${coins}`;
};

// Achtergronden kopen
document.querySelectorAll("[data-bg]").forEach(btn => {
  btn.onclick = () => {
    let cost = 600;
    if (btn.dataset.bg === "gold") cost = 1500;
    if (btn.dataset.bg === "silver") cost = 1200;
    if (btn.dataset.bg === "rainbow") cost = 2500;

    if (coins < cost) return alert("Not enough coins");

    coins -= cost;
    coinsEl.textContent = `Coins: €${coins}`;

    document.body.className = "";
    document.body.style.background = "";

    if (btn.dataset.bg === "gold") document.body.classList.add("gold");
    else if (btn.dataset.bg === "silver") document.body.classList.add("silver");
    else if (btn.dataset.bg === "rainbow") document.body.classList.add("rainbow");
    else document.body.style.background = btn.dataset.bg;
  };
});

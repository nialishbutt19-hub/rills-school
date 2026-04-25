const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = innerWidth;
canvas.height = innerHeight;

/* =========================
   GAME STATE
========================= */
let snake = [];
let food = {};
let dir = { x: 1, y: 0 };
let score = 0;
let highScore = localStorage.getItem("hs") || 0;
let running = false;
let soundOn = true;

document.getElementById("highScore").innerText = highScore;

/* =========================
   INIT DRAGON
========================= */
function init() {
  snake = [];
  for (let i = 0; i < 35; i++) {
    snake.push({ x: 300 - i * 5, y: 300 });
  }
}

/* =========================
   FOOD
========================= */
function spawnFood() {
  food = {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height
  };
}

/* =========================
   START GAME
========================= */
document.getElementById("startBtn").onclick = () => {
  document.getElementById("menu").style.display = "none";
  running = true;
  score = 0;
  init();
  spawnFood();
  loop();
};

/* =========================
   SOUND SYSTEM
========================= */
function pop() {
  if (!soundOn) return;
  const a = new AudioContext();
  const o = a.createOscillator();
  const g = a.createGain();

  o.type = "triangle";
  o.frequency.value = 300 + Math.random() * 200;

  g.gain.value = 0.2;

  o.connect(g);
  g.connect(a.destination);

  o.start();
  o.stop(a.currentTime + 0.15);
}

function roar() {
  if (!soundOn) return;
  const a = new AudioContext();
  const o = a.createOscillator();
  o.type = "sine";
  o.frequency.value = 120;

  const g = a.createGain();
  g.gain.value = 0.1;

  o.connect(g);
  g.connect(a.destination);

  o.start();
  o.stop(a.currentTime + 0.3);
}

/* =========================
   UPDATE
========================= */
function update() {
  let head = snake[0];

  let newHead = {
    x: head.x + dir.x * 5,
    y: head.y + dir.y * 5
  };

  snake.unshift(newHead);
  snake.pop();

  let dx = newHead.x - food.x;
  let dy = newHead.y - food.y;

  if (Math.sqrt(dx*dx + dy*dy) < 25) {
    score++;
    document.getElementById("score").innerText = score;
    spawnFood();
    pop();

    if (score % 5 === 0) roar();
  }

  if (
    newHead.x < 0 || newHead.y < 0 ||
    newHead.x > canvas.width ||
    newHead.y > canvas.height
  ) endGame();
}

/* =========================
   DRAW WORLD (JUNGLE + DRAGON)
========================= */
function draw() {
  // 🌿 jungle base
  ctx.fillStyle = "#04140d";
  ctx.fillRect(0,0,canvas.width,canvas.height);

  // 🌿 fireflies
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = "rgba(124,255,178,0.2)";
    ctx.beginPath();
    ctx.arc(Math.random()*canvas.width, Math.random()*canvas.height, 2, 0, Math.PI*2);
    ctx.fill();
  }

  // 🍎 food
  ctx.fillStyle = "#7CFFB2";
  ctx.shadowBlur = 20;
  ctx.shadowColor = "#7CFFB2";
  ctx.beginPath();
  ctx.arc(food.x, food.y, 8, 0, Math.PI*2);
  ctx.fill();

  /* =========================
     DRAGON BODY (SMOOTH)
  ========================= */
  ctx.beginPath();
  ctx.lineWidth = 18;
  ctx.lineCap = "round";

  for (let i = 0; i < snake.length; i++) {
    let s = snake[i];

    ctx.strokeStyle = `rgba(124,255,178,${1 - i * 0.03})`;
    ctx.shadowBlur = 15;

    if (i === 0) ctx.moveTo(s.x, s.y);
    else ctx.lineTo(s.x, s.y);
  }

  ctx.stroke();

  /* 🐉 HEAD (cute dragon) */
  let h = snake[0];

  // eyes
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.arc(h.x+5, h.y-5, 3, 0, Math.PI*2);
  ctx.arc(h.x-5, h.y-5, 3, 0, Math.PI*2);
  ctx.fill();

  // horns
  ctx.fillStyle = "#7CFFB2";
  ctx.beginPath();
  ctx.moveTo(h.x-10, h.y-12);
  ctx.lineTo(h.x-18, h.y-22);
  ctx.lineTo(h.x-5, h.y-15);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(h.x+10, h.y-12);
  ctx.lineTo(h.x+18, h.y-22);
  ctx.lineTo(h.x+5, h.y-15);
  ctx.fill();
}

/* =========================
   LOOP
========================= */
function loop() {
  if (!running) return;
  update();
  draw();
  requestAnimationFrame(loop);
}

/* =========================
   GAME OVER
========================= */
function endGame() {
  running = false;

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("hs", highScore);
  }

  document.getElementById("highScore").innerText = highScore;

  document.getElementById("gameOver").style.display = "flex";
  document.getElementById("finalScore").innerText = "Score: " + score;
  document.getElementById("finalHigh").innerText = "High Score: " + highScore;
}

/* =========================
   RESTART SYSTEM (NO RELOAD)
========================= */
function restart() {
  document.getElementById("gameOver").style.display = "none";
  score = 0;
  dir = {x:1,y:0};
  init();
  spawnFood();
  running = true;
  loop();
}

document.getElementById("restartBtn").onclick = restart;

/* back to menu */
document.getElementById("menuBtn").onclick = () => {
  location.reload();
};

/* controls */
window.addEventListener("keydown", e => {
  if (e.key==="ArrowUp") dir={x:0,y:-1};
  if (e.key==="ArrowDown") dir={x:0,y:1};
  if (e.key==="ArrowLeft") dir={x:-1,y:0};
  if (e.key==="ArrowRight") dir={x:1,y:0};
  if (e.key===" " || e.key==="Enter") {
    if (!running) restart();
  }
});

window.setDir = d => {
  if (d==="up") dir={x:0,y:-1};
  if (d==="down") dir={x:0,y:1};
  if (d==="left") dir={x:-1,y:0};
  if (d==="right") dir={x:1,y:0};
};

/* sound toggle */
document.getElementById("soundBtn").onclick = () => {
  soundOn = !soundOn;
  document.getElementById("soundBtn").innerText = soundOn ? "🔊" : "🔇";
};

/* resize */
window.addEventListener("resize", () => {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
});
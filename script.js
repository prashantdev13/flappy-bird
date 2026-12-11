const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");

const GROUND_HEIGHT = 90;
const PLAY_HEIGHT = canvas.height - GROUND_HEIGHT;

let bestScore = Number(localStorage.getItem("flappy_best_score") || 0);
bestEl.textContent = bestScore;

let state = "ready";
let score = 0;
let frameCount = 0;

const bird = {
  x: 105,
  y: 230,
  radius: 15,
  vy: 0,
  gravity: 0.42,
  flapForce: -7.6,
  rotation: 0
};

const pipes = [];
const pipeWidth = 58;
const pipeGap = 148;
const pipeSpeed = 2.4;
const pipeSpawnInterval = 105;

function resetGame() {
  bird.x = 105;
  bird.y = 230;
  bird.vy = 0;
  bird.rotation = 0;
  pipes.length = 0;
  score = 0;
  frameCount = 0;
  scoreEl.textContent = score;
}

function flap() {
  if (state === "ready" || state === "gameover") {
    resetGame();
    state = "playing";
    bird.vy = bird.flapForce;
  } else if (state === "playing") {
    bird.vy = bird.flapForce;
  }
}

function spawnPipe() {
  const minTop = 55;
  const maxTop = PLAY_HEIGHT - pipeGap - 65;
  const topHeight = Math.floor(Math.random() * (maxTop - minTop + 1)) + minTop;

  pipes.push({
    x: canvas.width + 10,
    topHeight,
    bottomY: topHeight + pipeGap,
    passed: false
  });
}

function update() {
  if (state !== "playing") {
    if (state === "ready") {
      frameCount += 1;
      bird.y = 230 + Math.sin(frameCount * 0.07) * 8;
    }
    return;
  }

  frameCount += 1;
  bird.vy += bird.gravity;
  bird.y += bird.vy;
  bird.rotation = Math.max(-0.45, Math.min(Math.PI / 2.2, bird.vy * 0.06));

  if (bird.y - bird.radius < 0) {
    bird.y = bird.radius;
    bird.vy = 0;
  }

  if (bird.y + bird.radius >= PLAY_HEIGHT) {
    bird.y = PLAY_HEIGHT - bird.radius;
    state = "gameover";
    return;
  }

  if (frameCount % pipeSpawnInterval === 0) {
    spawnPipe();
  }

  for (let i = pipes.length - 1; i >= 0; i--) {
    const p = pipes[i];
    p.x -= pipeSpeed;

    if (!p.passed && p.x + pipeWidth < bird.x) {
      p.passed = true;
      score += 1;
      scoreEl.textContent = score;
      if (score > bestScore) {
        bestScore = score;
        localStorage.setItem("flappy_best_score", String(bestScore));
        bestEl.textContent = bestScore;
      }
    }

    const hitX = bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + pipeWidth;
    const hitTop = bird.y - bird.radius < p.topHeight;
    const hitBottom = bird.y + bird.radius > p.bottomY;

    if (hitX && (hitTop || hitBottom)) {
      state = "gameover";
      return;
    }

    if (p.x + pipeWidth < -20) {
      pipes.splice(i, 1);
    }
  }
}

function drawBackground() {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, PLAY_HEIGHT);
  skyGrad.addColorStop(0, "#0b1021");
  skyGrad.addColorStop(1, "#172554");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, canvas.width, PLAY_HEIGHT);

  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, PLAY_HEIGHT, canvas.width, GROUND_HEIGHT);

  ctx.fillStyle = "#22c55e";
  ctx.fillRect(0, PLAY_HEIGHT, canvas.width, 6);
}

function drawPipes() {
  for (const p of pipes) {
    ctx.fillStyle = "#16a34a";
    ctx.fillRect(p.x, 0, pipeWidth, p.topHeight);
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(p.x - 4, p.topHeight - 18, pipeWidth + 8, 18);

    ctx.fillStyle = "#16a34a";
    ctx.fillRect(p.x, p.bottomY, pipeWidth, PLAY_HEIGHT - p.bottomY);
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(p.x - 4, p.bottomY, pipeWidth + 8, 18);
  }
}

function drawBird() {
  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.rotate(bird.rotation);

  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.arc(0, 0, bird.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#09080d";
  ctx.beginPath();
  ctx.arc(6, -4, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f97316";
  ctx.beginPath();
  ctx.moveTo(13, -1);
  ctx.lineTo(22, 2);
  ctx.lineTo(13, 6);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawOverlay() {
  if (state === "ready") {
    ctx.fillStyle = "rgba(9, 8, 13, 0.52)";
    ctx.fillRect(0, 0, canvas.width, PLAY_HEIGHT);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("FLAPPY BIRD", canvas.width / 2, 190);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "13px 'JetBrains Mono', monospace";
    ctx.fillText("Click or press Space to start", canvas.width / 2, 226);
  } else if (state === "gameover") {
    ctx.fillStyle = "rgba(9, 8, 13, 0.72)";
    ctx.fillRect(0, 0, canvas.width, PLAY_HEIGHT);

    ctx.fillStyle = "#f87171";
    ctx.font = "bold 26px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", canvas.width / 2, 185);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "15px 'JetBrains Mono', monospace";
    ctx.fillText("Score: " + score + "  |  Best: " + bestScore, canvas.width / 2, 220);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "13px 'JetBrains Mono', monospace";
    ctx.fillText("Click or press Space to restart", canvas.width / 2, 255);
  }
}

function loop() {
  update();
  drawBackground();
  drawPipes();
  drawBird();
  drawOverlay();
  requestAnimationFrame(loop);
}

canvas.addEventListener("pointerdown", flap);
window.addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.code === "ArrowUp") {
    e.preventDefault();
    flap();
  }
});

loop();

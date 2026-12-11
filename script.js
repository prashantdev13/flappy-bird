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
  radius: 17,
  vy: 0,
  gravity: 0.42,
  flapForce: -7.6,
  rotation: 0,
  wingAngle: 0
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
  bird.wingAngle = 0;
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
    bird.wingAngle = -0.65;
  } else if (state === "playing") {
    bird.vy = bird.flapForce;
    bird.wingAngle = -0.65;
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
  frameCount += 1;

  if (state === "ready") {
    bird.y = 230 + Math.sin(frameCount * 0.08) * 8;
    bird.wingAngle = Math.sin(frameCount * 0.18) * 0.45;
    return;
  }

  if (state !== "playing") {
    return;
  }

  bird.vy += bird.gravity;
  bird.y += bird.vy;
  bird.rotation = Math.max(-0.48, Math.min(Math.PI / 2.2, bird.vy * 0.065));
  bird.wingAngle += (Math.sin(frameCount * 0.35) * 0.55 - bird.wingAngle) * 0.35;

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

    const hitX = bird.x + bird.radius - 2 > p.x && bird.x - bird.radius + 2 < p.x + pipeWidth;
    const hitTop = bird.y - bird.radius + 2 < p.topHeight;
    const hitBottom = bird.y + bird.radius - 2 > p.bottomY;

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

  ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
  const dots = [
    [55, 70], [160, 45], [275, 95], [365, 60],
    [90, 165], [220, 140], [340, 185], [130, 260]
  ];
  for (const [dx, dy] of dots) {
    ctx.beginPath();
    ctx.arc(dx, dy, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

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

  // Tail feathers
  ctx.fillStyle = "#eab308";
  ctx.beginPath();
  ctx.moveTo(-14, -2);
  ctx.lineTo(-24, -8);
  ctx.lineTo(-21, 1);
  ctx.lineTo(-24, 8);
  ctx.lineTo(-14, 5);
  ctx.closePath();
  ctx.fill();

  // Body gradient + crisp outline
  const bodyGrad = ctx.createRadialGradient(-4, -5, 3, 0, 0, bird.radius + 2);
  bodyGrad.addColorStop(0, "#fef08a");
  bodyGrad.addColorStop(0.65, "#facc15");
  bodyGrad.addColorStop(1, "#ca8a04");

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = "#09080d";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, bird.radius + 1, bird.radius - 1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cheek highlight
  ctx.fillStyle = "rgba(251, 113, 133, 0.55)";
  ctx.beginPath();
  ctx.ellipse(3, 4, 4.5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eye
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(7, -4, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#09080d";
  ctx.beginPath();
  ctx.arc(8.8, -4, 2.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(9.6, -5.2, 1, 0, Math.PI * 2);
  ctx.fill();

  // Upper & lower beak
  ctx.fillStyle = "#f97316";
  ctx.beginPath();
  ctx.moveTo(13, -2);
  ctx.lineTo(24, 1);
  ctx.lineTo(13, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#ea580c";
  ctx.beginPath();
  ctx.moveTo(13, 3);
  ctx.lineTo(22, 4);
  ctx.lineTo(13, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Animated wing
  ctx.save();
  ctx.translate(-4, 2);
  ctx.rotate(bird.wingAngle);
  ctx.fillStyle = "#fef9c3";
  ctx.beginPath();
  ctx.ellipse(-2, 0, 8.5, 5, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawOverlay() {
  if (state === "ready") {
    ctx.fillStyle = "rgba(9, 8, 13, 0.45)";
    ctx.fillRect(0, 0, canvas.width, PLAY_HEIGHT);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("FLAPPY BIRD", canvas.width / 2, 175);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "13px 'JetBrains Mono', monospace";
    ctx.fillText("Click or press Space to start", canvas.width / 2, 210);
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

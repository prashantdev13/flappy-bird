const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");

const GROUND_HEIGHT = 96;
const PLAY_HEIGHT = canvas.height - GROUND_HEIGHT;

let bestScore = Number(localStorage.getItem("flappy_best_score") || 0);
bestEl.textContent = bestScore;

let state = "ready";
let score = 0;
let frameCount = 0;
let groundOffset = 0;

const bird = {
  x: 112,
  y: 225,
  radius: 17,
  vy: 0,
  gravity: 0.44,
  flapForce: -7.8,
  rotation: 0,
  wingPhase: 0
};

const pipes = [];
const pipeWidth = 60;
const pipeGap = 146;
const pipeSpeed = 2.45;
const pipeSpawnInterval = 104;

function resetGame() {
  bird.x = 112;
  bird.y = 225;
  bird.vy = 0;
  bird.rotation = 0;
  bird.wingPhase = 0;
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
    bird.wingPhase = 0.6;
  } else if (state === "playing") {
    bird.vy = bird.flapForce;
    bird.wingPhase = 0.6;
  }
}

function spawnPipe() {
  const minTop = 56;
  const maxTop = PLAY_HEIGHT - pipeGap - 64;
  const topHeight = Math.floor(Math.random() * (maxTop - minTop + 1)) + minTop;

  pipes.push({
    x: canvas.width + 12,
    topHeight,
    bottomY: topHeight + pipeGap,
    passed: false
  });
}

function update() {
  frameCount += 1;

  if (state !== "gameover") {
    groundOffset = (groundOffset + pipeSpeed) % 24;
  }

  if (state === "ready") {
    bird.y = 225 + Math.sin(frameCount * 0.08) * 7;
    bird.rotation = Math.sin(frameCount * 0.08) * 0.08;
    bird.wingPhase += 0.22;
    return;
  }

  if (state !== "playing") {
    return;
  }

  bird.vy += bird.gravity;
  bird.y += bird.vy;

  if (bird.vy < 0) {
    bird.rotation += (-0.42 - bird.rotation) * 0.35;
    bird.wingPhase += 0.45;
  } else {
    const targetRot = bird.vy > 5 ? Math.min(Math.PI / 2.1, (bird.vy - 5) * 0.14) : 0.12;
    bird.rotation += (targetRot - bird.rotation) * 0.14;
    bird.wingPhase += 0.14;
  }

  if (bird.y - bird.radius < 0) {
    bird.y = bird.radius;
    bird.vy = 0;
  }

  if (bird.y + bird.radius >= PLAY_HEIGHT) {
    bird.y = PLAY_HEIGHT - bird.radius;
    bird.rotation = Math.PI / 2.2;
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

    const hitX = bird.x + bird.radius - 3 > p.x && bird.x - bird.radius + 3 < p.x + pipeWidth;
    const hitTop = bird.y - bird.radius + 3 < p.topHeight;
    const hitBottom = bird.y + bird.radius - 3 > p.bottomY;

    if (hitX && (hitTop || hitBottom)) {
      state = "gameover";
      return;
    }

    if (p.x + pipeWidth < -24) {
      pipes.splice(i, 1);
    }
  }
}

function drawBackground() {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, PLAY_HEIGHT);
  skyGrad.addColorStop(0, "#1d4ed8");
  skyGrad.addColorStop(0.65, "#38bdf8");
  skyGrad.addColorStop(1, "#bae6fd");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, canvas.width, PLAY_HEIGHT);

  // Soft clouds
  ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
  const clouds = [
    [65, 110, 26], [88, 102, 32], [114, 110, 24],
    [275, 145, 24], [298, 137, 30], [322, 145, 22]
  ];
  for (const [cx, cy, cr] of clouds) {
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();
  }

  // City skyline silhouette
  ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
  const buildings = [
    [0, 310, 48, 160], [52, 275, 56, 195], [114, 325, 44, 145],
    [164, 290, 60, 180], [230, 315, 52, 155], [288, 268, 64, 202],
    [358, 305, 62, 165]
  ];
  for (const [bx, by, bw, bh] of buildings) {
    ctx.fillRect(bx, by, bw, bh);
  }

  // Ground strip & scrolling chevrons
  ctx.fillStyle = "#84cc16";
  ctx.fillRect(0, PLAY_HEIGHT, canvas.width, 18);

  ctx.strokeStyle = "#4d7c0f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, PLAY_HEIGHT);
  ctx.lineTo(canvas.width, PLAY_HEIGHT);
  ctx.moveTo(0, PLAY_HEIGHT + 18);
  ctx.lineTo(canvas.width, PLAY_HEIGHT + 18);
  ctx.stroke();

  ctx.fillStyle = "#a3e635";
  for (let gx = -24 + groundOffset; gx < canvas.width + 24; gx += 24) {
    ctx.beginPath();
    ctx.moveTo(gx, PLAY_HEIGHT + 16);
    ctx.lineTo(gx + 10, PLAY_HEIGHT + 3);
    ctx.lineTo(gx + 16, PLAY_HEIGHT + 3);
    ctx.lineTo(gx + 6, PLAY_HEIGHT + 16);
    ctx.closePath();
    ctx.fill();
  }

  // Earth below grass
  ctx.fillStyle = "#d97706";
  ctx.fillRect(0, PLAY_HEIGHT + 18, canvas.width, GROUND_HEIGHT - 18);
}

function drawPipes() {
  for (const p of pipes) {
    ctx.strokeStyle = "#052e16";
    ctx.lineWidth = 2.5;

    // Top pipe shaft
    const topGrad = ctx.createLinearGradient(p.x, 0, p.x + pipeWidth, 0);
    topGrad.addColorStop(0, "#15803d");
    topGrad.addColorStop(0.35, "#4ade80");
    topGrad.addColorStop(1, "#166534");
    ctx.fillStyle = topGrad;
    ctx.fillRect(p.x, 0, pipeWidth, p.topHeight - 20);
    ctx.strokeRect(p.x, -2, pipeWidth, p.topHeight - 18);

    // Top pipe lip
    ctx.fillStyle = topGrad;
    ctx.fillRect(p.x - 4, p.topHeight - 22, pipeWidth + 8, 22);
    ctx.strokeRect(p.x - 4, p.topHeight - 22, pipeWidth + 8, 22);

    // Bottom pipe shaft
    ctx.fillStyle = topGrad;
    ctx.fillRect(p.x, p.bottomY + 22, pipeWidth, PLAY_HEIGHT - p.bottomY - 22);
    ctx.strokeRect(p.x, p.bottomY + 22, pipeWidth, PLAY_HEIGHT - p.bottomY - 20);

    // Bottom pipe lip
    ctx.fillStyle = topGrad;
    ctx.fillRect(p.x - 4, p.bottomY, pipeWidth + 8, 22);
    ctx.strokeRect(p.x - 4, p.bottomY, pipeWidth + 8, 22);
  }
}

function drawBird() {
  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.rotate(bird.rotation);

  const wag = Math.sin(bird.wingPhase) * 3.5;

  // Tail (moves with flap phase)
  ctx.strokeStyle = "#111827";
  ctx.lineWidth = 2.5;
  ctx.fillStyle = "#1f7a4c";
  ctx.beginPath();
  ctx.moveTo(-12, 1);
  ctx.lineTo(-27, -2 + wag);
  ctx.lineTo(-25, 5 + wag);
  ctx.lineTo(-12, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crocodile body
  const bodyGrad = ctx.createLinearGradient(0, -14, 0, 14);
  bodyGrad.addColorStop(0, "#34b36d");
  bodyGrad.addColorStop(1, "#18663f");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(-2, 1, 18, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Snout / jaw
  ctx.fillStyle = "#2ea062";
  ctx.beginPath();
  ctx.roundRect(6, -5, 19, 9, 4);
  ctx.fill();
  ctx.stroke();

  // White teeth
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(12, 2, 2.5, 3);
  ctx.fillRect(17, 2, 2.5, 3);

  // Back ridges / scales
  ctx.fillStyle = "#145332";
  ctx.beginPath();
  ctx.moveTo(-12, -8); ctx.lineTo(-9, -13); ctx.lineTo(-6, -8);
  ctx.moveTo(-4, -9);  ctx.lineTo(-1, -14); ctx.lineTo(2, -9);
  ctx.moveTo(4, -9);   ctx.lineTo(7, -13);  ctx.lineTo(10, -8);
  ctx.fill();

  // Eye
  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.arc(11, -6, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#111827";
  ctx.beginPath();
  ctx.arc(12, -6, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Little leg flap
  ctx.fillStyle = "#2ea062";
  ctx.beginPath();
  ctx.ellipse(-3, 5 + wag * 0.4, 7, 4.5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawOverlay() {
  if (state === "ready") {
    ctx.fillStyle = "rgba(9, 13, 22, 0.32)";
    ctx.fillRect(0, 0, canvas.width, PLAY_HEIGHT);

    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 4;
    ctx.font = "bold 28px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.strokeText("FLAPPY BIRD", canvas.width / 2, 135);
    ctx.fillText("FLAPPY BIRD", canvas.width / 2, 135);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 13px 'JetBrains Mono', monospace";
    ctx.strokeText("Tap to start", canvas.width / 2, 285);
    ctx.fillText("Tap to start", canvas.width / 2, 285);
  } else if (state === "gameover") {
    ctx.fillStyle = "rgba(9, 13, 22, 0.68)";
    ctx.fillRect(0, 0, canvas.width, PLAY_HEIGHT);

    ctx.fillStyle = "#f87171";
    ctx.font = "bold 28px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", canvas.width / 2, 175);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 15px 'JetBrains Mono', monospace";
    ctx.fillText("Score: " + score + "  |  Best: " + bestScore, canvas.width / 2, 212);

    ctx.fillStyle = "#fde047";
    ctx.font = "13px 'JetBrains Mono', monospace";
    ctx.fillText("Tap to restart", canvas.width / 2, 248);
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


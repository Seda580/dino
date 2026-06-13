const game = document.getElementById("game");
const dino = document.getElementById("dino");
const message = document.getElementById("message");
const scoreElement = document.getElementById("score");
const bestScoreElement = document.getElementById("bestScore");

const dinoBoxPadding = 8;
const gravity = 2600;
const jumpPower = 930;

let animationFrame = null;
let obstacleTimer = null;
let lastFrameTime = 0;
let score = 0;
let bestScore = Number(localStorage.getItem("dino-best-score")) || 0;
let speed = 360;
let isPlaying = false;
let dinoY = 0;
let dinoVelocity = 0;
let obstacles = [];

bestScoreElement.textContent = bestScore;

function startGame() {
  clearGame();
  isPlaying = true;
  score = 0;
  speed = 360;
  lastFrameTime = performance.now();
  message.classList.add("hidden");
  game.focus();
  scheduleObstacle();
  animationFrame = requestAnimationFrame(updateGame);
}

function clearGame() {
  cancelAnimationFrame(animationFrame);
  clearTimeout(obstacleTimer);
  obstacles.forEach((obstacle) => obstacle.element.remove());
  obstacles = [];
  dinoY = 0;
  dinoVelocity = 0;
  scoreElement.textContent = "0";
  dino.style.transform = "translateY(0)";
}

function scheduleObstacle() {
  const delay = 850 + Math.random() * 900;

  obstacleTimer = setTimeout(() => {
    if (!isPlaying) {
      return;
    }

    createObstacle();
    scheduleObstacle();
  }, delay);
}

function createObstacle() {
  const element = document.createElement("div");
  const height = 42 + Math.random() * 24;
  const x = game.clientWidth + 40;

  element.className = "obstacle";
  element.style.height = `${height}px`;
  element.style.transform = `translateX(${x}px)`;
  game.appendChild(element);

  obstacles.push({ element, x });
}

function jump() {
  if (!isPlaying) {
    startGame();
    dinoVelocity = jumpPower;
    return;
  }

  if (dinoY === 0) {
    dinoVelocity = jumpPower;
  }
}

function updateGame(currentTime) {
  const delta = Math.min((currentTime - lastFrameTime) / 1000, 0.033);
  lastFrameTime = currentTime;

  updateDino(delta, currentTime);

  score += delta * 10;
  speed += delta * 6;
  scoreElement.textContent = Math.floor(score);

  moveObstacles(delta);

  if (hasCollision()) {
    finishGame();
    return;
  }

  animationFrame = requestAnimationFrame(updateGame);
}

function updateDino(delta, currentTime) {
  if (dinoY > 0 || dinoVelocity > 0) {
    dinoVelocity -= gravity * delta;
    dinoY += dinoVelocity * delta;
  }

  if (dinoY < 0) {
    dinoY = 0;
    dinoVelocity = 0;
  }

  const runBounce = dinoY === 0 ? Math.sin(currentTime / 70) * 2 : 0;
  dino.style.transform = `translateY(${-dinoY + runBounce}px)`;
}

function moveObstacles(delta) {
  obstacles.forEach((obstacle) => {
    obstacle.x -= speed * delta;
    obstacle.element.style.transform = `translateX(${obstacle.x}px)`;
  });

  obstacles = obstacles.filter((obstacle) => {
    const isVisible = obstacle.x > -120;

    if (!isVisible) {
      obstacle.element.remove();
    }

    return isVisible;
  });
}

function hasCollision() {
  const dinoRect = dino.getBoundingClientRect();
  const dinoHitBox = {
    left: dinoRect.left + dinoBoxPadding,
    right: dinoRect.right - dinoBoxPadding,
    top: dinoRect.top + dinoBoxPadding,
    bottom: dinoRect.bottom,
  };

  return obstacles.some((obstacle) => {
    const rect = obstacle.element.getBoundingClientRect();
    const obstacleHitBox = {
      left: rect.left + 4,
      right: rect.right - 4,
      top: rect.top + 4,
      bottom: rect.bottom,
    };

    return (
      dinoHitBox.right > obstacleHitBox.left &&
      dinoHitBox.left < obstacleHitBox.right &&
      dinoHitBox.bottom > obstacleHitBox.top &&
      dinoHitBox.top < obstacleHitBox.bottom
    );
  });
}

function finishGame() {
  isPlaying = false;
  cancelAnimationFrame(animationFrame);
  clearTimeout(obstacleTimer);

  const finalScore = Math.floor(score);
  if (finalScore > bestScore) {
    bestScore = finalScore;
    localStorage.setItem("dino-best-score", String(bestScore));
    bestScoreElement.textContent = bestScore;
  }

  message.innerHTML =
    "<strong>Game Over</strong><span>&#1053;&#1072;&#1078;&#1084;&#1080; Space &#1080;&#1083;&#1080; &#1090;&#1072;&#1087;&#1085;&#1080;, &#1095;&#1090;&#1086;&#1073;&#1099; &#1085;&#1072;&#1095;&#1072;&#1090;&#1100; &#1079;&#1072;&#1085;&#1086;&#1074;&#1086;</span>";
  message.classList.remove("hidden");
}

function handleAction(event) {
  if (event.type === "keydown") {
    const isJumpKey = event.code === "Space" || event.code === "ArrowUp";

    if (!isJumpKey) {
      return;
    }

    event.preventDefault();
  }

  jump();
}

document.addEventListener("keydown", handleAction);
game.addEventListener("pointerdown", handleAction);

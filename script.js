const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const box = 20;
let snake, food, direction, score, speed, gameLoop;
let paused = false;

const eatSound = new Audio("sounds/eat.mp3");
const gameOverSound = new Audio("sounds/gameover.mp3");

let highScore = localStorage.getItem("snakeHighScore") || 0;
document.getElementById("highScore").innerText = highScore;

// ---------- INIT ----------
function init() {
  snake = [{ x: 200, y: 200 }];
  direction = "RIGHT";
  score = 0;
  speed = 120;
  food = randomFood();
  document.getElementById("score").innerText = score;
  clearInterval(gameLoop);
  gameLoop = setInterval(draw, speed);
}
init();

// ---------- GRID ----------
function drawGrid() {
  ctx.strokeStyle = "#ddd";
  for (let i = 0; i <= canvas.width; i += box) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, canvas.height);
    ctx.stroke();
  }
  for (let j = 0; j <= canvas.height; j += box) {
    ctx.beginPath();
    ctx.moveTo(0, j);
    ctx.lineTo(canvas.width, j);
    ctx.stroke();
  }
}

// ---------- FOOD ----------
function randomFood() {
  return {
    x: Math.floor(Math.random() * 20) * box,
    y: Math.floor(Math.random() * 20) * box
  };
}

// ---------- DRAW ----------
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();

  // Food
  ctx.fillStyle = "red";
  ctx.fillRect(food.x, food.y, box, box);

  // Snake
  snake.forEach((s, i) => {
    ctx.fillStyle = i === 0 ? "#333" : "green";
    ctx.fillRect(s.x, s.y, box, box);
  });

  moveSnake();
}

// ---------- MOVE ----------
function moveSnake() {
  let head = { ...snake[0] };

  if (direction === "LEFT") head.x -= box;
  if (direction === "RIGHT") head.x += box;
  if (direction === "UP") head.y -= box;
  if (direction === "DOWN") head.y += box;

  // Eat food
  if (head.x === food.x && head.y === food.y) {
    eatSound.play();
    score++;
    document.getElementById("score").innerText = score;
    food = randomFood();

    // Increase speed every 5 points
    if (score % 5 === 0 && speed > 50) {
      speed -= 10;
      clearInterval(gameLoop);
      gameLoop = setInterval(draw, speed);
    }
  } else {
    snake.pop();
  }

  // Collision
  if (
    head.x < 0 || head.y < 0 ||
    head.x >= canvas.width || head.y >= canvas.height ||
    snake.some(s => s.x === head.x && s.y === head.y)
  ) {
    endGame();
    return;
  }

  snake.unshift(head);
}

// ---------- GAME OVER ----------
function endGame() {
  clearInterval(gameLoop);
  gameOverSound.play();

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("snakeHighScore", highScore);
  }
  document.getElementById("highScore").innerText = highScore;
  alert("Game Over!");
}

// ---------- KEYBOARD ----------
document.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft" && direction !== "RIGHT") direction = "LEFT";
  if (e.key === "ArrowRight" && direction !== "LEFT") direction = "RIGHT";
  if (e.key === "ArrowUp" && direction !== "DOWN") direction = "UP";
  if (e.key === "ArrowDown" && direction !== "UP") direction = "DOWN";

  if (e.code === "Space") {
    paused = !paused;
    paused ? clearInterval(gameLoop) : gameLoop = setInterval(draw, speed);
  }
});

// ---------- MOBILE SWIPE ----------
let startX, startY;
canvas.addEventListener("touchstart", e => {
  startX = e.touches[0].clientX;
  startY = e.touches[0].clientY;
});

canvas.addEventListener("touchend", e => {
  let dx = e.changedTouches[0].clientX - startX;
  let dy = e.changedTouches[0].clientY - startY;

  if (Math.abs(dx) > Math.abs(dy)) {
    direction = dx > 0 ? "RIGHT" : "LEFT";
  } else {
    direction = dy > 0 ? "DOWN" : "UP";
  }
});

// ---------- BUTTONS ----------
document.getElementById("restartBtn").onclick = init;

document.getElementById("darkToggle").onclick = () => {
  document.body.classList.toggle("dark");
  document.body.classList.toggle("light");
};

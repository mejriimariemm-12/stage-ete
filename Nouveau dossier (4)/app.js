const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const restartButton = document.getElementById("restartButton");

const crashSound = new Audio("crash.mp3");
const rewardSound = new Audio("reward.mp3");
const gameoverSound = new Audio("gameover.mp3");

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);
let lifes = 10;
let left = false;
let right = false;
let forward = false;
let backward = false;
let speed = 4;
let enemySpeed = 2;
let score = 0;
let stop = false;

let lastUpdateTime = Date.now();

function updateSpeed() {
  if (!stop) {
    const currentTime = Date.now();
    const elapsedTime = currentTime - lastUpdateTime;
    if (elapsedTime >= 3000) {
      speed *= 1.2;
      enemySpeed *= 1.1;
      lastUpdateTime = currentTime;
    }
  }
}

class Explosion {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.spriteWidth = 200;
    this.spriteHeight = 179;
    this.width = this.spriteWidth / 2;
    this.height = this.spriteHeight / 2;
    this.image = new Image();
    this.image.src = "boom.png";
    this.frame = 0;
    this.maxFrames = 8;
    this.frameSpeed = 5;
    this.frameCount = 0;
    this.finished = false;
  }

  update() {
    if (this.finished) return;
    this.frameCount++;
    if (this.frameCount >= this.frameSpeed) {
      this.frame++;
      this.frameCount = 0;
      if (this.frame >= this.maxFrames) {
        this.finished = true;
      }
    }
  }

  draw(ctx) {
    if (this.finished) return;
    ctx.drawImage(
      this.image,
      this.spriteWidth * this.frame,
      0,
      this.spriteWidth,
      this.spriteHeight,
      this.x - this.width / 2,
      this.y - this.height / 2,
      this.width,
      this.height
    );
  }
}

const explosions = [];

function addExplosion(x, y) {
  explosions.push(new Explosion(x, y));
}

class Fire {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.spriteWidth = 130;
    this.spriteHeight = 179;
    this.width = this.spriteWidth / 2;
    this.height = this.spriteHeight / 2;
    this.image = new Image();
    this.image.src = "fire.png";
    this.frame = 0;
    this.maxFrames = 7;
    this.frameSpeed = 5;
    this.frameCount = 0;
    this.finished = false;
  }

  update() {
    if (this.finished) return;
    this.frameCount++;
    if (this.frameCount >= this.frameSpeed) {
      this.frame++;
      this.frameCount = 0;
      if (this.frame >= this.maxFrames) {
        this.finished = true;
      }
    }
  }

  draw(ctx) {
    if (this.finished) return;
    ctx.drawImage(
      this.image,
      this.spriteWidth * this.frame,
      0,
      this.spriteWidth,
      this.spriteHeight,
      this.x - this.width / 2,
      this.y - this.height / 2,
      this.width,
      this.height
    );
  }
}

const fires = [];

function addFire(x, y) {
  fires.push(new Fire(x, y));
}

const line = new Image();
line.src = "./line.png";
line.X = canvas.width / 2 - 10;
line.Y = -140;
line.width = 20;
line.height = canvas.height;

const line2 = new Image();
line2.src = "./line.png";
line2.X = canvas.width / 2 - 10;
line2.Y = 160;
line2.width = 20;
line2.height = canvas.height;

const myCar = new Image();
myCar.src = "car2.png";
myCar.X = canvas.width / 2 - 32;
myCar.Y = canvas.height - 80;

const enemyCars = [];

function loadCarImages() {
  return fetch("cars.json")
    .then((response) => response.json())
    .then((data) => {
      return data.cars.map((car) => {
        const image = new Image();
        image.src = car.src;
        return image;
      });
    });
}

function initializeEnemyCars() {
  loadCarImages().then((images) => {
    images.forEach((image) => {
      const enemyCar = {
        image: image,
        X: Math.floor(Math.random() * (canvas.width - image.width)),
        Y: -Math.floor(Math.random() * 1000),
        width: image.width,
        height: image.height,
      };
      enemyCars.push(enemyCar);
    });
  });
}

initializeEnemyCars();

function coloringRectangle() {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawLifes() {
  ctx.font = "30px Serif";
  ctx.fillStyle = "White";
  ctx.fillText("Lifes : " + lifes, canvas.width - 150, 40);
}

function drawScore() {
  ctx.font = "30px Serif";
  ctx.fillStyle = "White";
  ctx.fillText("Score : " + score, canvas.width - 150, 80);
}

function drawLines() {
  ctx.drawImage(line, line.X, line.Y, line.width, line.height);
  line.Y += speed * 0.5;
  if (line.Y > canvas.height) {
    line.Y = -140;
  }
  ctx.drawImage(line2, line2.X, line2.Y, line2.width, line2.height);
  line2.Y += speed * 0.5;
  if (line2.Y > canvas.height) {
    line2.Y = -140;
  }
}

function stopGame() {
  ctx.font = "60px Serif";
  ctx.fillStyle = "red";
  ctx.fillText("Game Over", canvas.width / 2 - 150, canvas.height / 2 - 30);
  ctx.font = "40px Serif";
  ctx.fillStyle = "#c0c0c0";
  ctx.fillText(
    `Your speed was: ${Math.round(speed)}`,
    canvas.width / 2 - 150,
    canvas.height / 2 + 30
  );
  ctx.fillText(
    `Your score was: ${score}`,
    canvas.width / 2 - 150,
    canvas.height / 2 + 80
  );

  gameoverSound.play();

  restartButton.classList.remove("hidden");
}

function restartGame() {
  lifes = 5;
  left = false;
  right = false;
  forward = false;
  backward = false;
  speed = 1;
  enemySpeed = 1;
  score = 0;
  stop = false;
  lastUpdateTime = Date.now();

  myCar.X = canvas.width / 2 - 32;
  myCar.Y = canvas.height - 80;

  enemyCars.forEach((enemyCar) => {
    enemyCar.X = Math.floor(Math.random() * (canvas.width - enemyCar.width));
    enemyCar.Y = -Math.floor(Math.random() * 1000);
  });

  restartButton.classList.add("hidden");
  render();
}

function drawMyCar() {
  if (left === true && myCar.X > 0) {
    myCar.X -= 7;
  }
  if (right === true && myCar.X < canvas.width - myCar.width) {
    myCar.X += 7;
  }
  if (forward === true && myCar.Y > 0) {
    myCar.Y -= 7;
  }
  if (backward === true && myCar.Y < canvas.height - myCar.height) {
    myCar.Y += 7;
  }
  ctx.drawImage(myCar, myCar.X, myCar.Y);
}

function detectCollision(car1, car2) {
  return (
    car1.X < car2.X + car2.width &&
    car1.X + car1.width > car2.X &&
    car1.Y < car2.Y + car2.height &&
    car1.Y + car1.height > car2.Y
  );
}
function drawEnemyCars() {
  enemyCars.forEach((enemyCar) => {
    ctx.drawImage(enemyCar.image, enemyCar.X, enemyCar.Y);
    enemyCar.Y += enemySpeed;

    if (enemyCar.Y > canvas.height) {
      enemyCar.Y = -Math.floor(Math.random() * 1000);
      enemyCar.X = Math.floor(Math.random() * (canvas.width - enemyCar.width));
    }

    if (detectCollision(myCar, enemyCar)) {
      lifes--;
      score = Math.max(0, score - 10);
      addExplosion(
        enemyCar.X + enemyCar.width / 2,
        enemyCar.Y + enemyCar.height / 2
      );
      crashSound.play();

      enemyCar.Y = -Math.floor(Math.random() * 1000);
      enemyCar.X = Math.floor(Math.random() * (canvas.width - enemyCar.width));
    }
  });
}

const rewards = [];

const rewardImages = [
  { type: "apple", image: new Image(), src: "apple.png" },
  { type: "pear", image: new Image(), src: "pear.png" },
  { type: "banana", image: new Image(), src: "rem.png" },
];

rewardImages.forEach((reward) => {
  reward.image.src = reward.src;
});

function initializeRewards() {
  for (let i = 0; i < 5; i++) {
    const reward = {
      X: Math.floor(Math.random() * (canvas.width - 50)),
      Y: -Math.floor(Math.random() * 1000),
      width: 50,
      height: 50,
      type:
        Math.random() < 0.5
          ? "apple"
          : Math.random() < 0.75
          ? "pear"
          : "banana",
    };
    rewards.push(reward);
  }
}

initializeRewards();
function drawRewards() {
  rewards.forEach((reward) => {
    const rewardType = reward.type;
    ctx.drawImage(
      rewardImages.find((r) => r.type === rewardType).image,
      reward.X,
      reward.Y,
      reward.width,
      reward.height
    );

    reward.Y += enemySpeed;

    if (reward.Y > canvas.height) {
      reward.Y = -Math.floor(Math.random() * 1000);
      reward.X = Math.floor(Math.random() * (canvas.width - reward.width));
      reward.type =
        Math.random() < 0.5
          ? "banana"
          : Math.random() < 0.85
          ? "pear"
          : "apple";
    }

    if (
      reward.X < myCar.X + myCar.width &&
      reward.X + reward.width > myCar.X &&
      reward.Y < myCar.Y + myCar.height &&
      reward.Y + reward.height > myCar.Y
    ) {
      if (rewardType === "pear") {
        score += 30;
      } else if (rewardType === "banana") {
        score += 50;
      } else {
        score += 20;
      }
      addFire(reward.X + reward.width / 2, reward.Y + reward.height / 2);
      rewardSound.play();

      reward.Y = -Math.floor(Math.random() * 1000);
      reward.X = Math.floor(Math.random() * (canvas.width - reward.width));
      reward.type =
        Math.random() < 0.5
          ? "banana"
          : Math.random() < 0.85
          ? "banana"
          : "apple";
    }
  });
}

function drawExplosions() {
  for (let i = 0; i < explosions.length; i++) {
    explosions[i].update();
    explosions[i].draw(ctx);
    if (explosions[i].finished) {
      explosions.splice(i, 1);
      i--;
    }
  }
}

function drawFires() {
  for (let i = 0; i < fires.length; i++) {
    fires[i].update();
    fires[i].draw(ctx);
    if (fires[i].finished) {
      fires.splice(i, 1);
      i--;
    }
  }
}
function drawBorder(ctx) {
  const borderWidth = 20;
  const borderColor = "#c4a89e";

  ctx.fillStyle = borderColor;

  ctx.fillRect(0, 0, borderWidth, canvas.height);

  ctx.fillRect(canvas.width - borderWidth, 0, borderWidth, canvas.height);
}

function restartGame() {
  lifes = 10;
  left = false;
  right = false;
  forward = false;
  backward = false;
  speed = 4;
  enemySpeed = 2;
  score = 0;
  stop = false;
  lastUpdateTime = Date.now();

  myCar.X = canvas.width / 2 - 32;
  myCar.Y = canvas.height - 80;

  enemyCars.forEach((enemyCar) => {
    enemyCar.X = Math.floor(Math.random() * (canvas.width - enemyCar.width));
    enemyCar.Y = -Math.floor(Math.random() * 1000);
  });

  rewards.forEach((reward) => {
    reward.Y = -Math.floor(Math.random() * 1000);
    reward.X = Math.floor(Math.random() * (canvas.width - reward.width));
    reward.type =
      Math.random() < 0.5
        ? "banana"
        : Math.random() < 0.85
        ? "banana"
        : "apple";
  });

  crashSound.pause();
  crashSound.currentTime = 0;
  rewardSound.pause();
  rewardSound.currentTime = 0;
  gameoverSound.pause();
  gameoverSound.currentTime = 0;

  restartButton.classList.add("hidden");
  render();
}

function render() {
  if (lifes <= 0) {
    stopGame();
    return;
  }

  coloringRectangle();
  drawLifes();
  drawScore();
  drawLines();
  drawMyCar();
  drawEnemyCars();
  drawRewards();
  drawExplosions();
  drawFires();
  updateSpeed();
  drawBorder(ctx);

  if (!stop) {
    requestAnimationFrame(render);
  }
}

document.addEventListener("keydown", function (event) {
  if (event.key === "ArrowLeft") left = true;
  if (event.key === "ArrowRight") right = true;
  if (event.key === "ArrowUp") forward = true;
  if (event.key === "ArrowDown") backward = true;
  if (event.key === "s" || event.key === "S") {
    stop = true;
  }

  if (event.key === "r" || event.key === "R") {
    if (stop) {
      stop = false;
      requestAnimationFrame(render);
    }
  }
});

document.addEventListener("keyup", function (event) {
  if (event.key === "ArrowLeft") left = false;
  if (event.key === "ArrowRight") right = false;
  if (event.key === "ArrowUp") forward = false;
  if (event.key === "ArrowDown") backward = false;
});

restartButton.addEventListener("click", restartGame);

render();


const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startScreen = document.getElementById("startScreen");
const resultScreen = document.getElementById("resultScreen");
const startButton = document.getElementById("startButton");
const nextButton = document.getElementById("nextButton");
const retryButton = document.getElementById("retryButton");

let level = 1;
let score = 0;
let combo = 0;
let timer = 60;
let water = 0;
let running = false;
let lastTime = 0;
let animationId;
let targets = [];
let targetIndex = 0;
let pulse = 0;
let message = "Watch the water level and align the vessels!";

const levelData = {
    1: {
        targets: [30, 55, 80, 35, 65],
        instruction: "LEVEL 1: Align the basic glacier water clock. Press SPACE when both vessels match."
    },
    2: {
        targets: [25, 70, 40, 85, 30, 65, 45],
        instruction: "LEVEL 2: Dual-target split lanes. Match both vessel levels before the icebergs block the route."
    }
};

function updateHUD() {
    document.getElementById("waterLevel").textContent = water + "%";
    document.getElementById("timer").textContent = Math.ceil(timer);
    document.getElementById("combo").textContent = combo;
    document.getElementById("score").textContent = score;
    document.getElementById("levelBadge").textContent = "LEVEL " + level;
    document.getElementById("instructionText").textContent =
        levelData[level].instruction;
}

function createTargets() {
    targets = [...levelData[level].targets];
    targetIndex = 0;
    water = 0;
}

function startGame() {
    cancelAnimationFrame(animationId);

    score = 0;
    combo = 0;
    timer = 60;
    running = true;

    createTargets();

    startScreen.classList.add("hidden");
    resultScreen.classList.add("hidden");

    lastTime = performance.now();
    updateHUD();
    animationId = requestAnimationFrame(gameLoop);
}

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 560);
    gradient.addColorStop(0, "#0c3047");
    gradient.addColorStop(1, "#071725");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1000, 560);

    // Fjord mountains
    ctx.fillStyle = "#193f55";
    ctx.beginPath();
    ctx.moveTo(0, 250);
    ctx.lineTo(150, 75);
    ctx.lineTo(300, 250);
    ctx.lineTo(470, 95);
    ctx.lineTo(650, 260);
    ctx.lineTo(820, 90);
    ctx.lineTo(1000, 245);
    ctx.lineTo(1000, 560);
    ctx.lineTo(0, 560);
    ctx.fill();

    // Frozen water
    ctx.fillStyle = "#174b68";
    ctx.fillRect(0, 350, 1000, 210);

    ctx.strokeStyle = "#60d9f5";
    ctx.lineWidth = 2;

    for (let i = 0; i < 5; i++) {
        const y = 380 + i * 35;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(1000, y);
        ctx.stroke();
    }
}

function drawIcebergs() {
    const positions = [
        [100, 420], [290, 470], [730, 420], [890, 485]
    ];

    positions.forEach(([x, y], i) => {
        ctx.fillStyle = "#b9f0ff";
        ctx.beginPath();
        ctx.moveTo(x - 45, y + 35);
        ctx.lineTo(x - 20, y - 25 - i * 3);
        ctx.lineTo(x + 5, y + 5);
        ctx.lineTo(x + 35, y - 15);
        ctx.lineTo(x + 55, y + 35);
        ctx.closePath();
        ctx.fill();
    });
}

function drawVessel(x, y, value, label) {
    ctx.save();

    ctx.fillStyle = "#0b1c2a";
    ctx.fillRect(x, y, 155, 185);

    ctx.strokeStyle = "#8deaff";
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, 155, 185);

    const fillHeight = 150 * value / 100;

    ctx.fillStyle = "#25c8ed";
    ctx.fillRect(
        x + 5,
        y + 180 - fillHeight,
        145,
        fillHeight
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 17px Arial";
    ctx.textAlign = "center";
    ctx.fillText(label, x + 77, y - 15);

    ctx.font = "bold 22px Arial";
    ctx.fillText(value + "%", x + 77, y + 100);

    ctx.restore();
}

function drawGame() {
    drawBackground();
    drawIcebergs();

    ctx.fillStyle = "#d9f7ff";
    ctx.font = "bold 22px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GLACIER WATER CLOCK", 500, 45);

    const target = targets[targetIndex] || 0;

    drawVessel(280, 165, water, "SOURCE");
    drawVessel(565, 165, target, "TARGET");

    // Connecting siphon
    ctx.strokeStyle = "#67e4ff";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(435, 250);
    ctx.lineTo(565, 250);
    ctx.stroke();

    // Water alignment marker
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 18px Arial";
    ctx.fillText(
        running ? "PRESS SPACE TO ALIGN" : "READY",
        500,
        390
    );

    ctx.fillStyle = "#75e6ff";
    ctx.font = "16px Arial";
    ctx.fillText(message, 500, 525);
}

function alignWater() {
    if (!running) return;

    const target = targets[targetIndex];

    if (Math.abs(water - target) <= 8) {
        combo++;
        score += 100 * combo;
        targetIndex++;

        if (targetIndex >= targets.length) {
            finishLevel(true);
            return;
        }

        water = 0;
        timer = Math.min(90, timer + 5);
        message = "PERFECT ALIGNMENT! +5 SECONDS";
    } else {
        combo = 0;
        timer -= 4;
        message = "MISALIGNED! TRY AGAIN";
    }

    updateHUD();
}

function gameLoop(time) {
    if (!running) return;

    const delta = Math.min((time - lastTime) / 1000, 0.1);
    lastTime = time;

    timer -= delta;

    if (timer <= 0) {
        timer = 0;
        finishLevel(false);
        return;
    }

    water += delta * (level === 1 ? 15 : 20);

    if (water > 100) water = 0;

    drawGame();
    updateHUD();

    animationId = requestAnimationFrame(gameLoop);
}

function finishLevel(won) {
    running = false;
    cancelAnimationFrame(animationId);

    resultScreen.classList.remove("hidden");

    const title = document.getElementById("resultTitle");
    const msg = document.getElementById("resultMessage");

    if (won && level === 1) {
        title.textContent = "LEVEL 1 COMPLETE!";
        msg.textContent = "Basic clepsydra alignment mastered! Score: " + score;
        nextButton.style.display = "inline-block";
    } else if (won) {
        title.textContent = "MISSION COMPLETE!";
        msg.textContent = "Both glacier clock challenges completed! Score: " + score;
        nextButton.style.display = "none";
    } else {
        title.textContent = "TIME EXPIRED!";
        msg.textContent = "The glacier route was blocked. Try again!";
        nextButton.style.display = "none";
    }

    updateHUD();
    drawGame();
}

startButton.addEventListener("click", startGame);

retryButton.addEventListener("click", startGame);

nextButton.addEventListener("click", () => {
    level = 2;
    startGame();
});

document.addEventListener("keydown", event => {
    if (event.code === "Space" || event.code === "Enter") {
        event.preventDefault();
        alignWater();
    }

    if (event.key.toLowerCase() === "r") {
        startGame();
    }
});

drawGame();

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const gameOverScreen = document.getElementById('gameOverScreen');
const finalScoreElement = document.getElementById('finalScore');
const startButton = document.getElementById('startButton');

// ゲームの状態
let isGameRunning = true;
let score = 0;
let frames = 0; // ゲームループの回数カウント
let difficulty = 1; // 難易度
startButton.addEventListener("click", () => {
    startButton.style.display = "none"; // ボタンを消す
    startGame(); // ゲーム開始
});

function startGame() {
    player.x = canvas.width / 2 - 15;
    enemies = [];
    score = 0;
    frames = 0;
    difficulty = 1;
    isGameRunning = true;

    gameOverScreen.style.display = 'none';
    scoreElement.innerText = score;

    startButton.style.display = "none"; 

    update();
}


// プレイヤー設定
const player = {
    x: canvas.width / 2 - 15,
    y: canvas.height - 50,
    w: 30,
    h: 30,
    speed: 8,
    dx: 0,
    color: '#00ffff'
};

// 障害物の配列
let enemies = [];

// キー操作の監視
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'Right') player.dx = player.speed;
    if (e.key === 'ArrowLeft' || e.key === 'Left') player.dx = -player.speed;
});

document.addEventListener('keyup', (e) => {
    if (
        (e.key === 'ArrowRight' || e.key === 'Right') && player.dx > 0 ||
        (e.key === 'ArrowLeft' || e.key === 'Left') && player.dx < 0
    ) {
        player.dx = 0;
    }
});

// 障害物クラス
class Enemy {
    constructor() {
        this.w = Math.random() * 100 + 40; // 幅は40〜100のランダム
        this.h = 20;
        this.x = Math.random() * (canvas.width - this.w);
        this.y = -this.h; // 画面の上外からスタート
        this.speed = Math.random() * 4 + 4 + difficulty; // 難易度で速度アップ
        this.color = '#ff0055'; // ネオンピンク
    }

    update() {
        this.y += this.speed;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.w, this.h);

        // 少し立体感を出す装飾
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x, this.y, this.w, this.h);
    }
}

// 衝突判定
function checkCollision(rect1, rect2) {
    return (
        rect1.x < rect2.x + rect2.w &&
        rect1.x + rect1.w > rect2.x &&
        rect1.y < rect2.y + rect2.h &&
        rect1.y + rect1.h > rect2.y
    );
}

// ゲームオーバー処理
function gameOver() {
    isGameRunning = false;
    gameOverScreen.style.display = 'flex';
    finalScoreElement.innerText = 'Score: ' + score;
}

// ゲームリセット＆スタート
function startGame() {
    // リセット処理
    player.x = canvas.width / 2 - 15;
    enemies = [];
    score = 0;
    frames = 0;
    difficulty = 1;
    isGameRunning = true;
    gameOverScreen.style.display = 'none';
    scoreElement.innerText = score;

    update();
}

// メインループ
function update() {
    if (!isGameRunning) return;

    // 画面クリア
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // プレイヤー移動
    player.x += player.dx;

    // 壁の衝突判定（画面外に出ないように）
    if (player.x < 0) player.x = 0;
    if (player.x + player.w > canvas.width) player.x = canvas.width - player.w;

    // プレイヤー描画
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.w, player.h);
    ctx.shadowBlur = 15;

    // 障害物の生成（約40フレームに1回、スコアが上がると頻度アップ）
    if (frames % Math.max(30, 20 - Math.floor(score / 50)) === 0) {
        enemies.push(new Enemy());
    }

    // 障害物の更新と描画
    enemies.forEach((enemy, index) => {
        enemy.update();
        enemy.draw();

        // 衝突チェック
        if (checkCollision(player, enemy)) {
            gameOver();
        }

        // 画面外に出たら削除してスコア加算
        if (enemy.y > canvas.height) {
            enemies.splice(index, 1);
            score += 10;
            scoreElement.innerText = score;

            // 200点ごとに難易度（落下速度）アップ
            if (score % 200 === 0) {
                difficulty += 3.0;
            }
        }
    });

    frames++;
    requestAnimationFrame(update);
}


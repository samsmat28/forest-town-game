const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const TILE = 32;
const HOME = { x: 18, y: 15 };
const WORLD_SIZE = 36;
let viewW = innerWidth;
let viewH = innerHeight;
let scale = 1;
let cameraX = 0;
let cameraY = 0;
let wood = 0;
let stone = 0;
let indoors = false;
let storyPage = 0;
let lastMove = 0;
const player = { x: 18, y: 10, targetX: 18, targetY: 10, moving: false };
const keys = {};
const trees = [
[3,3],[7,2],[13,3],[24,4],[29,3],
[2,8],[6,9],[22,8],[28,10],
[4,17],[9,20],[20,18],[27,21],[31,16],
[14,25],[24,27],[5,28],[17,12],[30,25]
];
const rocks = [[11,5],[25,13],[8,24],[19,7],[30,19]];
function resizeCanvas() {
const dpr = Math.min(window.devicePixelRatio || 1, 2);
viewW = window.innerWidth;
viewH = window.innerHeight;
canvas.width = Math.floor(viewW * dpr);
canvas.height = Math.floor(viewH * dpr);
canvas.style.width = viewW + "px";
canvas.style.height = viewH + "px";
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
scale = Math.max(0.7, Math.min(1.7, Math.min(viewW / 900, viewH / 620)));
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
function say(text) {
const element = document.getElementById("message");
if (element) element.textContent = text;
}
function updateStatus() {
const element = document.getElementById("status");
if (element) {
element.textContent = "Дерево: " + wood + " · Камень: " + stone + " · Домов: 1";
}
}
function distance(x1, y1, x2, y2) {
return Math.hypot(x1 - x2, y1 - y2);
}
function worldToScreen(x, y) {
return {
x: (x - cameraX) * TILE * scale,
y: (y - cameraY) * TILE * scale
};
}
function screenToWorld(x, y) {
return {
x: x / (TILE * scale) + cameraX,
y: y / (TILE * scale) + cameraY
};
}
function drawGrass() {
const cols = Math.ceil(viewW / (TILE * scale)) + 3;
const rows = Math.ceil(viewH / (TILE * scale)) + 3;
const startX = Math.floor(cameraX);
const startY = Math.floor(cameraY);
for (let gy = startY; gy < startY + rows; gy++) {
for (let gx = startX; gx < startX + cols; gx++) {
const p = worldToScreen(gx, gy);
const size = TILE * scale;
ctx.fillStyle = "#3e6847";
ctx.fillRect(p.x, p.y, size + 1, size + 1);
  let seed = ((gx * 73856093) ^ (gy * 19349663)) >>> 0;
  for (let i = 0; i < 5; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const dx = (seed % 30 + 1) * scale;
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const dy = (seed % 30 + 1) * scale;
    ctx.fillStyle = i % 2 === 0 ? "#66874d" : "#547b49";
    ctx.fillRect(p.x + dx, p.y + dy, 2 * scale, 2 * scale);
  }
}

}
ctx.fillStyle = "#927b56";
const roadWidth = 5 * TILE * scale;
const roadX = worldToScreen(HOME.x, 0).x;
const roadY = worldToScreen(0, HOME.y).y;
ctx.fillRect(roadX - roadWidth / 2, 0, roadWidth, viewH);
ctx.fillRect(0, roadY - roadWidth / 2, viewW, roadWidth);
}
function drawTree(tileX, tileY) {
const p = worldToScreen(tileX + 0.5, tileY + 0.5);
const s = scale;
ctx.fillStyle = "#493b2c";
ctx.fillRect(p.x - 5*s, p.y + 3*s, 10*s, 17*s);
ctx.fillStyle = "#254734";
ctx.fillRect(p.x - 14*s, p.y - 10*s, 28*s, 23*s);
ctx.fillStyle = "#315b3c";
ctx.fillRect(p.x - 10*s, p.y - 16*s, 20*s, 12*s);
ctx.fillStyle = "#66804a";
ctx.fillRect(p.x - 6*s, p.y - 12*s, 4*s, 4*s);
}
function drawRock(tileX, tileY) {
const p = worldToScreen(tileX + 0.5, tileY + 0.5);
const s = scale;
ctx.fillStyle = "#777b75";
ctx.fillRect(p.x - 10s, p.y - 7s, 20s, 15s);
ctx.fillStyle = "#a5a69a";
ctx.fillRect(p.x - 6s, p.y - 7s, 8s, 4s);
}
function drawMainHouse() {
const p = worldToScreen(HOME.x, HOME.y);
const s = scale;
const x = p.x;
const y = p.y;
// Крыльцо и тень
ctx.fillStyle = "#806044";
ctx.fillRect(x - 20s, y + 40s, 40s, 22s);
ctx.fillStyle = "rgba(20,25,20,0.35)";
ctx.fillRect(x - 74s, y + 38s, 148s, 12s);
// Каменные стены
ctx.fillStyle = "#687071";
ctx.fillRect(x - 64s, y - 10s, 128s, 54s);
for (let row = 0; row < 5; row++) {
for (let col = 0; col < 8; col++) {
const bx = x + (-60 + col15 + (row%2)4) * s;
const by = y + (-7 + row10) * s;
ctx.fillStyle = (row+col)%3 === 0 ? "#aaa69a" : "#85877f";
ctx.fillRect(bx, by, 11s, 6s);
ctx.fillStyle = "#555d5e";
ctx.fillRect(bx, by + 6s, 11s, 2s);
}
}
// Двускатная крыша
ctx.fillStyle = "#382922";
ctx.beginPath();
ctx.moveTo(x - 76s, y - 8s);
ctx.lineTo(x, y - 78s);
ctx.lineTo(x + 76s, y - 8*s);
ctx.closePath();
ctx.fill();
ctx.fillStyle = "#9b5b3e";
ctx.beginPath();
ctx.moveTo(x - 68s, y - 11s);
ctx.lineTo(x, y - 70s);
ctx.lineTo(x + 68s, y - 11*s);
ctx.closePath();
ctx.fill();
// Черепичные ряды
ctx.lineWidth = 2s;
for (let row = 1; row <= 7; row++) {
const yy = y - 11s - row7s;
const half = 68 - row7;
ctx.strokeStyle = row%2 ? "#c78359" : "#75432f";
ctx.beginPath();
ctx.moveTo(x - halfs, yy);
ctx.lineTo(x + half*s, yy);
ctx.stroke();
}
// Конёк крыши
ctx.strokeStyle = "#422d24";
ctx.lineWidth = 7s;
ctx.beginPath();
ctx.moveTo(x, y - 77s);
ctx.lineTo(x, y - 9*s);
ctx.stroke();
// Чердачный фронтон и окно
ctx.fillStyle = "#664432";
ctx.fillRect(x - 23s, y - 37s, 46s, 27s);
for (let i = 0; i < 3; i++) {
ctx.fillStyle = i%2 ? "#b17a55" : "#8d6045";
ctx.fillRect(x - 21s, y + (-34 + i8)s, 42s, 4s);
}
ctx.fillStyle = "#382a24";
ctx.fillRect(x - 10s, y - 34s, 20s, 18s);
ctx.fillStyle = "#73908e";
ctx.fillRect(x - 6s, y - 30s, 12s, 10*s);
// Труба
ctx.fillStyle = "#4d5557";
ctx.fillRect(x + 34s, y - 67s, 18s, 36s);
ctx.fillStyle = "#323b3d";
ctx.fillRect(x + 31s, y - 71s, 24s, 7s);
ctx.fillStyle = "#89918b";
ctx.fillRect(x + 38s, y - 63s, 10s, 5s);
// Окна
for (const wx of [-42, 42]) {
ctx.fillStyle = "#392c26";
ctx.fillRect(x + (wx-13)s, y + 5s, 26s, 25s);
ctx.fillStyle = "#8aa9a5";
ctx.fillRect(x + (wx-9)s, y + 9s, 18s, 17s);
ctx.fillStyle = "#42332a";
ctx.fillRect(x + (wx-1)s, y + 9s, 3s, 17s);
ctx.fillRect(x + (wx-9)s, y + 16s, 18s, 3s);
}
// Красная дверь и ступенька
ctx.fillStyle = "#372921";
ctx.fillRect(x - 16s, y + 9s, 32s, 35s);
ctx.fillStyle = "#a74036";
ctx.fillRect(x - 12s, y + 12s, 24s, 32s);
ctx.fillStyle = "#e0b76b";
ctx.fillRect(x + 7s, y + 27s, 3s, 3s);
ctx.fillStyle = "#555b59";
ctx.fillRect(x - 19s, y + 43s, 38s, 5s);
}
function drawPlayer() {
const p = worldToScreen(player.x, player.y);
const s = scale;
ctx.fillStyle = "#252c30";
ctx.fillRect(p.x - 7s, p.y + 2s, 14s, 11s);
ctx.fillStyle = "#d6b98b";
ctx.fillRect(p.x - 6s, p.y - 10s, 12s, 12s);
ctx.fillStyle = "#394a4e";
ctx.fillRect(p.x - 7s, p.y - 12s, 14s, 5s);
}
function drawInterior() {
ctx.fillStyle = "#59483a";
ctx.fillRect(0, 0, viewW, viewH);
const m = Math.min(70, viewW * 0.08);
ctx.fillStyle = "#755e49";
ctx.fillRect(m, m, viewW - 2m, viewH - 2m);
ctx.strokeStyle = "#9a7a58";
ctx.lineWidth = 2;
for (let y = m + 35; y < viewH - m; y += 38) {
ctx.beginPath();
ctx.moveTo(m, y);
ctx.lineTo(viewW - m, y);
ctx.stroke();
}
ctx.fillStyle = "#43372f";
ctx.fillRect(m, m, viewW - 2m, 22);
ctx.fillRect(m, m, 22, viewH - 2m);
ctx.fillRect(viewW - m - 22, m, 22, viewH - 2m);
ctx.fillRect(m, viewH - m - 22, viewW - 2m, 22);
for (const x of [m + 75, viewW - m - 120]) {
ctx.fillStyle = "#302d2b";
ctx.fillRect(x, m + 55, 52, 64);
ctx.fillStyle = "#78928e";
ctx.fillRect(x + 6, m + 61, 40, 52);
ctx.fillStyle = "#59483a";
ctx.fillRect(x + 24, m + 61, 4, 52);
ctx.fillRect(x + 6, m + 84, 40, 4);
}
ctx.fillStyle = "#493329";
ctx.fillRect(viewW0.65, viewH0.48, 110, 16);
ctx.fillRect(viewW0.67, viewH0.48 + 16, 12, 45);
ctx.fillRect(viewW0.79, viewH0.48 + 16, 12, 45);
ctx.fillStyle = "#8a493d";
ctx.fillRect(viewW0.36, viewH0.6, 150, 72);
ctx.strokeStyle = "#c09369";
ctx.lineWidth = 3;
ctx.strokeRect(viewW0.36, viewH0.6, 150, 72);
ctx.fillStyle = "#3b2b22";
ctx.fillRect(viewW/2 - 26, viewH - m - 67, 52, 67);
ctx.fillStyle = "#a84037";
ctx.fillRect(viewW/2 - 21, viewH - m - 62, 42, 62);
ctx.fillStyle = "#eee4ce";
ctx.font = "16px system-ui";
ctx.textAlign = "center";
ctx.fillText("Нажми E, чтобы выйти", viewW/2, m + 35);
ctx.textAlign = "left";
drawPlayer();
}
function collectResources() {
for (let i = trees.length - 1; i >= 0; i--) {
const [x,y] = trees[i];
if (distance(player.x,player.y,x+0.5,y+0.5) < 0.8) {
trees.splice(i,1);
wood += 2;
say("Ты собрал дерево.");
updateStatus();
}
}
for (let i = rocks.length - 1; i >= 0; i--) {
const [x,y] = rocks[i];
if (distance(player.x,player.y,x+0.5,y+0.5) < 0.8) {
rocks.splice(i,1);
stone++;
say("Ты нашёл камень среди папоротников.");
updateStatus();
}
}
}
function enterOrExit() {
if (indoors) {
indoors = false;
player.x = HOME.x;
player.y = HOME.y + 2;
player.moving = false;
say("Ты вышел из дома на лесную поляну.");
} else if (distance(player.x,player.y,HOME.x,HOME.y) < 3.2) {
indoors = true;
player.moving = false;
say("Внутри тихо. Пахнет деревом и дымом.");
}
}
function draw() {
if (indoors) {
drawInterior();
return;
}
cameraX = player.x - viewW / (2TILEscale);
cameraY = player.y - viewH / (2TILEscale);
drawGrass();
for (const [x,y] of trees) drawTree(x,y);
for (const [x,y] of rocks) drawRock(x,y);
drawMainHouse();
drawPlayer();
if (distance(player.x,player.y,HOME.x,HOME.y) < 3.2) {
ctx.fillStyle = "rgba(20,26,23,0.94)";
ctx.fillRect(viewW/2 - 145, viewH - 88, 290, 42);
ctx.fillStyle = "#f0eadc";
ctx.font = "16px system-ui";
ctx.textAlign = "center";
ctx.fillText("Нажми E, чтобы войти в дом", viewW/2, viewH - 61);
ctx.textAlign = "left";
}
}
function gameLoop(time) {
if (!indoors && time - lastMove > 120) {
let dx = 0;
let dy = 0;
if (keys.arrowleft || keys.a) dx = -0.18;
else if (keys.arrowright || keys.d) dx = 0.18;
else if (keys.arrowup || keys.w) dy = -0.18;
else if (keys.arrowdown || keys.s) dy = 0.18;

if (dx || dy) {
  player.moving = false;
  player.x = Math.max(0.5, Math.min(WORLD_SIZE - 0.5, player.x + dx));
  player.y = Math.max(0.5, Math.min(WORLD_SIZE - 0.5, player.y + dy));
  collectResources();
}
lastMove = time;

}
if (!indoors && player.moving) {
player.x += (player.targetX - player.x) * 0.08;
player.y += (player.targetY - player.y) * 0.08;
if (distance(player.x,player.y,player.targetX,player.targetY) < 0.04) {
player.x = player.targetX;
player.y = player.targetY;
player.moving = false;
collectResources();
}
}
draw();
requestAnimationFrame(gameLoop);
}
window.addEventListener("keydown",event => {
const key = event.key.toLowerCase();
keys[key] = true;
if (["arrowup","arrowdown","arrowleft","arrowright"," "].includes(key)) {
event.preventDefault();
}
if (key === "e" && (indoors || distance(player.x,player.y,HOME.x,HOME.y) < 3.2)) {
enterOrExit();
}
});
window.addEventListener("keyup",event => {
keys[event.key.toLowerCase()] = false;
});
canvas.addEventListener("click",event => {
if (indoors) {
if (event.clientY > viewH*0.72 &&
Math.abs(event.clientX - viewW/2) < 100) {
enterOrExit();
}
return;
}
const rect = canvas.getBoundingClientRect();
const point = screenToWorld(event.clientX - rect.left,event.clientY - rect.top);
if (distance(point.x,point.y,HOME.x,HOME.y) < 2.8) {
if (distance(player.x,player.y,HOME.x,HOME.y) < 3.2) {
enterOrExit();
} else {
say("Подойди к дому, чтобы войти.");
}
return;
}
player.targetX = Math.max(0.5,Math.min(WORLD_SIZE-0.5,point.x));
player.targetY = Math.max(0.5,Math.min(WORLD_SIZE-0.5,point.y));
player.moving = true;
});
const storyLines = [
"Записка: «Если ночью услышишь колокольчик — не иди за огнями в лес».",
"На обороте: «Долина помнит каждого, кто назвал её домом».",
"Между деревьями на миг вспыхнул тёплый свет."
];
const storyButton = document.getElementById("story");
if (storyButton) {
storyButton.addEventListener("click",() => {
say(storyLines[storyPage % storyLines.length]);
storyPage++;
});
}
updateStatus();
requestAnimationFrame(gameLoop);

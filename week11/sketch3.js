// Hand Flappy Bird — move your hand up and down in front of the webcam

let video, handPose;
let hands = [];

let birdY = 240;
let pipes = [];
let score = 0;
let gameOver = false;

function preload() {
  handPose = ml5.handPose({ flipped: true });
}

function setup() {
  createCanvas(640, 480);
  video = createCapture(VIDEO, { flipped: true });
  video.size(640, 480);
  video.hide();
  handPose.detectStart(video, results => hands = results);
}

function draw() {
  background(110, 200, 240); // sky

  // --- Move the bird with your hand ---
  if (hands.length > 0) {
    let handY = hands[0].keypoints[9].y;         // middle of the palm
    let target = map(handY, 80, 400, 20, height - 20, true);
    birdY = lerp(birdY, target, 0.2);            // smooth movement
  }

  if (!gameOver) {
    // New pipe every 90 frames
    if (frameCount % 90 === 0) {
      pipes.push({ x: width, gapY: random(100, height - 100), passed: false });
    }

    // Move pipes, check score and crashes
    for (let p of pipes) {
      p.x -= 3 + score * 0.1;

      if (!p.passed && p.x + 60 < 150) {
        p.passed = true;
        score++;
        beep(900, 0.1);
      }

      let hitX = 150 + 15 > p.x && 150 - 15 < p.x + 60;
      let hitY = birdY - 15 < p.gapY - 75 || birdY + 15 > p.gapY + 75;
      if (hitX && hitY) {
        gameOver = true;
        beep(150, 0.4);
      }
    }
    pipes = pipes.filter(p => p.x > -60);
  }

  // --- Draw pipes ---
  fill(80, 190, 60);
  stroke(30, 100, 20);
  strokeWeight(3);
  for (let p of pipes) {
    rect(p.x, 0, 60, p.gapY - 75);                 // top pipe
    rect(p.x, p.gapY + 75, 60, height);            // bottom pipe
  }

  // --- Draw bird ---
  stroke(0);
  strokeWeight(2);
  fill(255, 210, 50);
  ellipse(150, birdY, 36, 30);   // body
  fill(255);
  ellipse(158, birdY - 6, 12);   // eye
  fill(0);
  ellipse(160, birdY - 6, 4);    // pupil
  fill(255, 120, 30);
  triangle(166, birdY, 180, birdY + 4, 166, birdY + 8); // beak

  // --- Webcam preview in the corner ---
  image(video, width - 160, height - 120, 160, 120);

  // --- Text ---
  noStroke();
  fill(255);
  textAlign(CENTER);
  textSize(40);
  text(score, width / 2, 50);

  if (hands.length === 0) {
    textSize(18);
    text("Show your hand to the camera", width / 2, 85);
  }

  if (gameOver) {
    textSize(48);
    text("GAME OVER", width / 2, height / 2);
    textSize(20);
    text("Click to play again", width / 2, height / 2 + 40);
  }
}

function mousePressed() {
  if (!audioCtx) audioCtx = new AudioContext(); // turns sound on
  audioCtx.resume();
  if (gameOver) {
    pipes = [];
    score = 0;
    gameOver = false;
  }
}

// Simple sound effect (works after your first click)
let audioCtx;
function beep(freq, time) {
  if (!audioCtx) audioCtx = new AudioContext();
  let osc = audioCtx.createOscillator();
  let gain = audioCtx.createGain();
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + time);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + time);
}
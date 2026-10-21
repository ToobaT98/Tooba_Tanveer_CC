// cheshire cat eyes tunnel
// pink + blue tunnel with sleepy cat eyes floating out of the middle

let eyes = [];    // all the pairs of eyes on screen
let offset = 0;   // how far the tunnel has moved
let shift = 0;    // counts how many rings have gone by

function setup() {
  createCanvas(windowWidth, windowHeight);

  // start with some eyes already on screen (biggest first)
  for (let i = 7; i >= 0; i--) {
    eyes.push(makeEyes(i * 0.13));
  }
}

function draw() {
  drawTunnel();

  // add a new pair every so often
  if (frameCount % 52 == 0) {
    eyes.push(makeEyes(0));
  }

  // go backwards so the biggest eyes get drawn last (on top)
  for (let i = eyes.length - 1; i >= 0; i--) {
    let e = eyes[i];
    e.p += 0.0025;
    drawEyes(e);
  }

  // remove the oldest pair once it's gone off screen
  if (eyes[0].p >= 1) {
    eyes.shift();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// ---------- the tunnel ----------

function drawTunnel() {
  background(143, 216, 228); // blue
  noStroke();

  // move the tunnel forward
  offset += 0.007;
  if (offset >= 1) {
    offset -= 1;
    shift++;
  }

  let t = frameCount * 0.012;

  // draw big rings first, small ones on top
  for (let i = 18; i >= 0; i--) {
    let r = 6 * pow(1.38, i + offset);
    let ring = i - shift;

    // every other ring is pink
    if (ring % 2 == 0) {
      fill(244, 169, 221);
    } else {
      fill(143, 216, 228);
    }

    // wobbly circle
    beginShape();
    for (let a = 0; a < TWO_PI; a += 0.07) {
      let wobble = 0.12 * sin(a * 5 + ring * 0.9 + t) + 0.05 * sin(a * 3 - ring * 0.6 - t * 1.3);
      let rr = r * (1 + wobble);
      vertex(width / 2 + cos(a) * rr, height / 2 + sin(a) * rr);
    }
    endShape(CLOSE);
  }
}

// ---------- the eyes ----------

function makeEyes(p) {
  return {
    p: p,                      // 0 = middle of the screen, 1 = off the edge
    angle: random(TWO_PI),     // which way it flies out
    tilt: random(-0.3, 0.3),
    seed: random(100),
  };
}

function drawEyes(e) {
  let maxDist = dist(0, 0, width / 2, height / 2) * 0.75;
  let d = pow(e.p, 1.9) * maxDist;
  let x = width / 2 + cos(e.angle) * d;
  let y = height / 2 + sin(e.angle) * d;
  let size = 0.03 + pow(e.p, 1.7) * 1.5;   // make this number bigger for bigger eyes

  // sleepy eyelids that slowly droop up and down
  let lid = 0.35 + 0.2 * sin(frameCount * 0.03 + e.seed);

  // every now and then do a slow blink
  let k = (frameCount + floor(e.seed * 10)) % 220;
  if (k < 20) {
    lid = lerp(lid, HALF_PI, sin((k / 20) * PI));
  }

  push();
  translate(x, y);
  rotate(e.tilt);
  scale(size);

  // left eye (-1) and right eye (1)
  push();
  translate(-70, 0);
  drawOneEye(lid, -1);
  pop();

  push();
  translate(70, 0);
  drawOneEye(lid, 1);
  pop();

  pop();
}

function drawOneEye(lid, side) {
  // glow around the eye
  noStroke();
  fill(220, 255, 60, 60);
  ellipse(0, 0, 170, 140);

  // squash the circles sideways so the eye is wider than it is tall
  push();
  scale(1.2, 1);

  // big yellow-green eye
  stroke(42, 16, 56);
  strokeWeight(4);
  fill(214, 234, 40);
  circle(0, 0, 90);

  // yellower iris
  noStroke();
  fill(244, 226, 40);
  circle(0, 0, 62);

  // thin cat pupil (goes almost all the way up and down)
  fill(20, 8, 30);
  ellipse(0, 0, 7, 76);

  // little shine
  fill(255, 255, 220);
  circle(-14, -12, 8);

  // lower lid, a thin purple bit at the bottom
  stroke(42, 16, 56);
  strokeWeight(4);
  fill(140, 50, 140);
  arc(0, 0, 90, 90, 0.85, PI - 0.85, CHORD);

  // heavy purple upper lid, tilted so it looks sly
  // (lower on the side closest to the nose)
  push();
  rotate(-side * 0.2);
  fill(140, 50, 140);
  arc(0, 0, 90, 90, PI - lid, TWO_PI + lid, CHORD);
  pop();

  // outline on top
  noFill();
  circle(0, 0, 90);

  pop();
}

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
  if (frameCount % 130 == 0) {
    eyes.push(makeEyes(0));
  }


  for (let i = eyes.length - 1; i >= 0; i--) {
    let e = eyes[i];
    e.p += 0.001;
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


function drawTunnel() {
  background(22, 6, 38); // almost black purple
  noStroke();

  offset += 0.007;
  if (offset >= 1) {
    offset -= 1;
    shift++;
  }

  let t = frameCount * 0.012;

  for (let i = 18; i >= 0; i--) {
    let r = 6 * pow(1.38, i + offset);
    let ring = i - shift;

    if (ring % 2 == 0) {
      fill(110, 8, 28);   // dark blood red
    } else {
      fill(22, 6, 38);    // almost black purple
    }

    beginShape();
    for (let a = 0; a < TWO_PI; a += 0.07) {
      let wobble = 0.12 * sin(a * 5 + ring * 0.9 + t) + 0.05 * sin(a * 3 - ring * 0.6 - t * 1.3);
      let rr = r * (1 + wobble);
      vertex(width / 2 + cos(a) * rr, height / 2 + sin(a) * rr);
    }
    endShape(CLOSE);
  }
}

function makeEyes(p) {
  return {
    p: p,                      // 0 = middle of the screen, 1 = off the edge
    angle: random(TWO_PI),     // which way it flies out
    tilt: random(-0.3, 0.3),
    seed: random(100),
  };
}

function drawEyes(e) {
  let maxDist = dist(0, 0, width / 2, height / 2) + 150;   // far enough that they leave the screen completely
  let d = pow(e.p, 1.9) * maxDist;
  let x = width / 2 + cos(e.angle) * d;
  let y = height / 2 + sin(e.angle) * d;
  let size = 0.02 + pow(e.p, 1.7) * 0.6;   // make this number bigger for bigger eyes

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

  fill(20, 8, 30);
  ellipse(0, 0, 7, 76);


  fill(255, 255, 220);
  circle(-14, -12, 8);

  stroke(42, 16, 56);
  strokeWeight(4);
  fill(140, 50, 140);
  arc(0, 0, 90, 90, 0.85, PI - 0.85, CHORD);

  push();
  rotate(-side * 0.2);
  fill(140, 50, 140);
  arc(0, 0, 90, 90, PI - lid, TWO_PI + lid, CHORD);
  pop();

  noFill();
  circle(0, 0, 90);

  pop();
}
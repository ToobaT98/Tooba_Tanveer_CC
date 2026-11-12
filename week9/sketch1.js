let cam;
let handPose;
let hands = [];
let modelReady = false;

let scl = 16;      
let mode = 0;      
let trail = [];    


function hsbFill(h, s, b, a = 100) {
  colorMode(HSB, 360, 100, 100, 100);
  fill(h % 360, s, b, a);
  colorMode(RGB, 255);
}

function hsbStroke(h, s, b) {
  colorMode(HSB, 360, 100, 100, 100);
  stroke(h % 360, s, b);
  colorMode(RGB, 255);
}

function setup() {
  pixelDensity(1);
  createCanvas(windowWidth, windowHeight);

  cam = createCapture(VIDEO);
  cam.size(640, 480);
  cam.hide();

  handPose = ml5.handPose({ maxHands: 2, flipped: true }, () => {
    modelReady = true;
    handPose.detectStart(cam, gotHands);
  });

  noStroke();
  textAlign(CENTER, CENTER);
}

function gotHands(results) {
  hands = results;
}

function draw() {
  background(10);

  if (!modelReady) {
    fill(255);
    textSize(20);
    text("Loading model...", width / 2, height / 2);
    return;
  }

  let lenses = [];
  for (let h of hands) {
    let thumb = h.keypoints[4];
    let tip = h.keypoints[8];
    let pinch = dist(thumb.x, thumb.y, tip.x, tip.y);
    lenses.push({
      x: map(tip.x, 0, cam.width, 0, width),
      y: map(tip.y, 0, cam.height, 0, height),
      size: map(constrain(pinch, 0, 200), 0, 200, 0.5, 1.9),
    });
  }

  if (lenses.length > 0) {
    trail.push({ x: lenses[0].x, y: lenses[0].y });
  }
  if (trail.length > 30 || (lenses.length === 0 && trail.length > 0)) {
    trail.shift();
  }

  cam.loadPixels();
  if (cam.pixels.length === 0) return;

  for (let y = 0; y < height; y += scl) {
    for (let x = 0; x < width; x += scl) {
      let camX = cam.width - 1 - floor(map(x, 0, width, 0, cam.width - 1));
      let camY = floor(map(y, 0, height, 0, cam.height - 1));
      let i = (camX + camY * cam.width) * 4;

      let r = cam.pixels[i];
      let g = cam.pixels[i + 1];
      let b = cam.pixels[i + 2];
      let bright = (r + g + b) / 3;

      // is this cell near a fingertip?
      let nearest = null;
      for (let l of lenses) {
        if (dist(x, y, l.x, l.y) < 120) nearest = l;
      }

      if (nearest) {

        let pulse = 1 + 0.25 * sin(frameCount * 0.2 + x * 0.05);
        let hue = (frameCount * 4 + dist(x, y, nearest.x, nearest.y) * 3) % 360;
        hsbFill(hue, 90, 100, 90);
        circle(x, y, scl * nearest.size * pulse);
      } else if (mode === 0) {

        let hue = (bright * 1.2 + x * 0.15 + y * 0.1 + frameCount * 2) % 360;
        hsbFill(hue, 85, 100);
        circle(x, y, scl * (0.3 + bright / 255) * 0.9);
      } else if (mode === 1) {
        
        let boost = (v) => constrain((v - 128) * 1.7 + 128, 0, 255);
        let avg = (r + g + b) / 3;
        let sat = (v) => constrain(avg + (boost(v) - avg) * 1.6, 0, 255);
        fill(sat(r), sat(g), sat(b));
        circle(x, y, scl * (0.5 + bright / 255) * 0.9);
      } else {

        let hue = map(bright, 0, 255, 320, 60);
        hsbFill(hue < 0 ? hue + 360 : hue, 100, 100);
        circle(x, y, scl * (0.3 + bright / 255) * 0.9);
      }
    }
  }


  noFill();
  strokeWeight(4);
  for (let t = 1; t < trail.length; t++) {
    hsbStroke((frameCount * 4 + t * 12) % 360, 90, 100);
    line(trail[t - 1].x, trail[t - 1].y, trail[t].x, trail[t].y);
  }
  noStroke();


  fill(255);
  for (let h of hands) {
    for (let k of h.keypoints) {
      circle(map(k.x, 0, cam.width, 0, width), map(k.y, 0, cam.height, 0, height), 6);
    }
  }

}

function mousePressed() {
  mode = (mode + 1) % 3;
}

function keyPressed() {
  if (keyCode === UP_ARROW) scl = min(scl + 2, 40);
  if (keyCode === DOWN_ARROW) scl = max(scl - 2, 6);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
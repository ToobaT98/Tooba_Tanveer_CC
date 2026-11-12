
let handPose;
let video;
let hands = [];

let corners = [];   // corners of the mosaic shape
let held = -1;      // which corner is being held (-1 = none)
let tile = 14;      // mosaic tile size

async function setup() {
  createCanvas(640, 480);

  handPose = await ml5.handPose({ flipped: true });

  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();

  handPose.detectStart(video, (results) => (hands = results));

  // start with a hexagon in the middle
  for (let i = 0; i < 6; i++) {
    let angle = (TWO_PI / 6) * i;
    corners.push(createVector(width / 2 + cos(angle) * 120, height / 2 + sin(angle) * 120));
  }
}

function draw() {
  background(0);

  push();
  scale(-1, 1);
  image(video, -width, 0, width, height);
  pop();

  if (hands.length > 0) {
    let thumb = hands[0].keypoints[4];
    let index = hands[0].keypoints[8];
    let pinchPoint = createVector((thumb.x + index.x) / 2, (thumb.y + index.y) / 2);
    let pinching = dist(thumb.x, thumb.y, index.x, index.y) < 35;

    if (pinching) {

      if (held === -1) {
        for (let i = 0; i < corners.length; i++) {
          if (pinchPoint.dist(corners[i]) < 45) held = i;
        }
      }
      if (held !== -1) corners[held].set(pinchPoint);
    } else {
      held = -1;
    }

    noStroke();
    fill(0, 255, 0);
    circle(thumb.x, thumb.y, 12);
    circle(index.x, index.y, 12);
  } else {
    held = -1;
  }

  video.loadPixels();
  noStroke();
  for (let y = 0; y < height; y += tile) {
    for (let x = 0; x < width; x += tile) {
      let cx = x + tile / 2;
      let cy = y + tile / 2;
      if (!insideShape(cx, cy)) continue;

      let i = (floor(video.width - 1 - cx) + floor(cy) * video.width) * 4; // mirrored
      fill(video.pixels[i], video.pixels[i + 1], video.pixels[i + 2]);
      rect(x, y, tile - 1, tile - 1);
    }
  }

  noFill();
  stroke(255);
  strokeWeight(2);
  beginShape();
  for (let c of corners) vertex(c.x, c.y);
  endShape(CLOSE);

  noStroke();
  fill(255);
  for (let c of corners) circle(c.x, c.y, 10);
}

// is the pnt inside the shape?
function insideShape(px, py) {
  let inside = false;
  for (let i = 0, j = corners.length - 1; i < corners.length; j = i++) {
    let a = corners[i];
    let b = corners[j];
    if (a.y > py !== b.y > py && px < ((b.x - a.x) * (py - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
  }
  return inside;
}
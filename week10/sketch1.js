
let video, handPose, fft;
let hands = [];
let flowers = [];
let voices = []; 
let nextVoice = 0;
let ready = false;

const EMOJIS = ["🌸", "🌹", "🌻", "🌷", "💐", "🌼"];
const NOTES = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];

function setup() {
  createCanvas(640, 480);
  textAlign(CENTER, CENTER);
  fft = new p5.FFT();

  // piano - each has an oscillator + a quick-attack, slow-fade envelope
  for (let i = 0; i < 4; i++) {
    let osc = new p5.Oscillator("triangle");
     let env = new p5.Envelope();
    env.setADSR(0.005, 0.5, 0.05, 1.0);
     env.setRange(0.25, 0);
    osc.amp(env);
      osc.start(); 
      voices.push({ osc: osc, env: env });
  }
  userStartAudio(); // asks the browser to allow sound

  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();
  handPose = ml5.handPose(() => {
  ready = true;
  handPose.detectStart(video, (results) => (hands = results));
  });
}

function mousePressed() {
userStartAudio();
}
function keyPressed() {
userStartAudio();
}

function playNote(x) {
  let i = floor(map(x, 0, width, 0, NOTES.length));
  let v = voices[nextVoice];
  v.osc.freq(NOTES[constrain(i, 0, NOTES.length - 1)]);
  v.env.play(v.osc);
  nextVoice = (nextVoice + 1) % voices.length;
}

function draw() {
  if (!ready) {
    background(0); 
    return;
  }

  // mirrored webcam
  push();
  translate(width, 0);
  scale(-1, 1);
  image(video, 0, 0, width, height);
  pop();

  // sound
  fft.analyze();
  let bass = fft.getEnergy("bass"); // 0 to 255
  let mid = fft.getEnergy("mid"); // 0 to 255
  let wave = fft.waveform();

  // pinching
  for (let hand of hands) {
    let thumb = hand.keypoints.find((k) => k.name === "thumb_tip");
    let index = hand.keypoints.find((k) => k.name === "index_finger_tip");
     if (thumb && index && dist(thumb.x, thumb.y, index.x, index.y) < 40) {
      let x = width - (thumb.x + index.x) / 2; // mirror
      let y = (thumb.y + index.y) / 2;
      if (frameCount % 10 === 0) {
        flowers.push({ x: x, y: y, emoji: random(EMOJIS), age: 0 });
        playNote(x);
      }
      
      noFill();
      stroke(255, 255, 255, 180);
      strokeWeight(2);
      beginShape();
      for (let i = 0; i < wave.length; i++) {
        let angle = map(i, 0, wave.length, 0, TWO_PI);
       let r = 30 + wave[i] * 60;
        vertex(x + cos(angle) * r, y + sin(angle) * r);
      }

      endShape(CLOSE);
    }
  }

  if (flowers.length > 100) flowers.shift();
  for (let f of flowers) {
    f.age++;
    let grow = min(f.age / 40, 1); // 0 to 1
    let topY = lerp(height, f.y, grow);
    let sway = sin(frameCount * 0.05 + f.x) * (mid / 10) * grow;
     stroke(60, 180, 80);
    strokeWeight(2);
    line(f.x, height, f.x + sway, topY);
    noStroke();
    fill(255);
    textSize((24 + bass / 8) * grow);
    text(f.emoji, f.x + sway, topY);
  }
}
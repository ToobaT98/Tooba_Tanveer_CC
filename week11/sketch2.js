// girlzz world - my y2k photo booth

let photoW = 360, photoH = 270;   // size of one photo
let side = 30, gap = 12;           // space around and between the photos
let stripW = photoW + side * 2;
let stripH = side + photoH * 3 + gap * 2 + 90;

let numberOfStickers = 49;   // stickers folder: sticker1.png, sticker2.png ...
let words = ['xoxo', 'babe', 'bff', 'cutie', 'angel', 'luv u'];
let tints = ['none', '#ff4fa0', '#c2185b', '#b38cff', '#6fb3ff', '#9acd32', '#ffd34d', '#aaaaaa'];
let textColours = ['#ff4fa0', '#ffffff', '#1f1020', '#b98cff', '#ffd34d', '#7fd0ff', '#7ee07e', '#ff3b3b'];
let doodleShapes = ['✩', '♡', '✿', '☼', '✦', '❀', '☆', '✧'];
let crayons = ['#e8323c', '#ff5fa2', '#ffc21a', '#3fb950', '#3d9bff', '#a663ff', '#ff8a2a'];
let numberWords = ['', 'one', 'two', 'three'];

//  variables 
let video, shutterSound, sizeSlider;
let mode = 'camera';   // 'camera' or 'edit'
let zoom = 0.62;       // the strip is shown smaller so it fits  screen
let photos = [], looks = [], stickerPics = [], items = [], doodles = [];
let tintNumber = 0, brightness = 0;
let selected = null, dragging = false, offsetX = 0, offsetY = 0;
let shooting = false, countStart = 0, lastNumber = 0, flash = 0, fade = 0;
let fontName = 'Chewy', textColour = '#ff4fa0';
let tintButtons = [];

    function setup() {
  buildPage();   // makes the pink window (at the bottom of this file)
  createCanvas(560, 420).parent('canvas-holder');
  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();
  for (let i = 1; i <= numberOfStickers; i++) {
    stickerPics.push(loadImage('stickers/sticker' + i + '.png'));
  }
  shutterSound = new Audio('sounds/shutter.wav');
  makeButtons();
  showTool('edits');
}

function draw() {
  if (mode == 'camera') drawCamera();
  else drawStrip();
}

function drawCamera() {
  background('#8a1456');
  if (video.loadedmetadata == false) return;

  let frame = video.get();
  frame.resize(photoW, photoH);
  drawPhoto(applyTint(frame), 0, 0, width, height);
  if (shooting) countdown();

  noStroke();   // white flash
  fill(255, flash);
  rect(0, 0, width, height);
  flash = max(flash - 20, 0);

  fill(0, 120);       // photo counter
  rect(12, 12, 100, 30, 15);
  fill(255);
  textFont('VT323');
  textSize(24);
  textAlign(LEFT, CENTER);
  text('● ' + photos.length + ' / 3', 24, 26);
}

function startPhotos() {
   if (mode == 'camera' && !shooting) {
    photos = [];
    shooting = true;
    countStart = millis();
  }
}

function countdown() {
 let timePassed = millis() - countStart;
 let number = 3 - floor(timePassed / 1000);
   if (timePassed >= 0 && number > 0) {
    if (number != lastNumber) say(numberWords[number]);
    lastNumber = number;
    fill(255);
    stroke('#ff2d87');
    strokeWeight(10);
    textFont('Chewy');
    textSize(170);
    textAlign(CENTER, CENTER);
    text(number, width / 2, height / 2);
  }
    if (timePassed >= 3000) takePhoto();
}

function takePhoto() {
  let photo = video.get();
  photo.resize(photoW, photoH);
  photos.push(photo);
  flash = 230;
  lastNumber = 0;
  say('cheese!');
  shutterSound.currentTime = 0;
  shutterSound.play();
  if (photos.length < 3) {
    countStart = millis() + 700;   // little break before the next photo
  } else {
    shooting = false;
    setTimeout(goToEdit, 500);
  }
}

function goToEdit() {
  items = [];
  doodles = [];
  makeLooks();
  mode = 'edit';
  resizeCanvas(stripW * zoom, stripH * zoom);
  fade = 255;
  select('#start').hide();
  select('#save').show();
  showTool('stickers');
}

function drawStrip() {
  background('#fcf8f2');
  push();
  scale(zoom);
  for (let i = 0; i < 3; i++) drawPhoto(looks[i], side, side + i * (photoH + gap), photoW, photoH);
  drawDoodles();
  for (let item of items) drawItem(item);
  if (selected != null) {   // outline around the sticker I picked
    let s = getSize(selected);
    noFill();
    stroke('#ff2d87');
    strokeWeight(3);
    rect(selected.x - s.w, selected.y - s.h, s.w * 2, s.h * 2);
  }
  pop();   
  noStroke();
  fill(252, 248, 242, fade);
  rect(0, 0, width, height);
  fade = max(fade - 3, 0);
}

function drawPhoto(img, x, y, w, h) {
  push();
  if (tintNumber > 0) tint(tints[tintNumber]);
  translate(x + w, y);
  scale(-1, 1);
  image(img, 0, 0, w, h);
  pop();
  noStroke();
  if (brightness > 0) fill(255, brightness * 1.5);
  else fill(0, -brightness * 1.5);
  rect(x, y, w, h);
}

function makeLooks() {
  looks = [];
  for (let photo of photos) looks.push(applyTint(photo));
}

function applyTint(img) {
  let result = img.get();
  if (tintNumber > 0) result.filter(GRAY);
  return result;
}

function setTint(number) {
  tintNumber = number;
  highlight(tintButtons, number);
  if (mode == 'edit') makeLooks();
}

// stickers + text
function addItem(kind, content) {
  if (mode != 'edit') return;
  let size = (kind == 'text') ? 44 : 150;
  selected = { kind: kind, content: content, x: stripW / 2 + random(-80, 80), y: random(100, stripH - 150),
      size: size, font: fontName, colour: textColour };
  items.push(selected);
  updateSelectedBox();
}

      function addText() {
  let message = select('#text-input').value();
  addItem('text', message || 'hey cutie');
  select('#text-input').value('');
}

function drawItem(item) {
  push();
  translate(item.x, item.y);
  if (item.kind == 'sticker') {
    let s = getSize(item);
    imageMode(CENTER);
    image(stickerPics[item.content], 0, 0, s.w * 2, s.h * 2);
  } else {
    textFont(item.font);
    textSize(item.size);
    textAlign(CENTER, CENTER);
    fill(item.colour);
    stroke(255);
    strokeWeight(item.size * 0.12);
    text(item.content, 0, 0);
  }
  pop();
}

function getSize(item) {
  if (item.kind == 'sticker') {
    let pic = stickerPics[item.content];
    let scaleBy = item.size / max(pic.width, pic.height);
    return { w: pic.width * scaleBy / 2, h: pic.height * scaleBy / 2 };
  }
  textFont(item.font);
  textSize(item.size);
  return { w: textWidth(item.content) / 2 + 8, h: item.size * 0.6 };
}

function deleteSelected() {
  if (selected == null) return;
  items.splice(items.indexOf(selected), 1);
  selected = null;
  updateSelectedBox();
}

function setFont(name) {
  fontName = name;
  if (selected != null && selected.kind == 'text') selected.font = name;
}

function setTextColour(colour) {
  textColour = colour;
  if (selected != null && selected.kind == 'text') selected.colour = colour;
}

function newDoodles() {
  doodles = [];
  for (let i = 0; i < 26; i++) {
    let x = random(5, side + 5);                     // left side...
    if (i % 2 == 1) x = random(stripW - side - 5, stripW - 5);   // ...or right side
    doodles.push({ shape: random(doodleShapes), x: x, y: random(10, stripH - 10),
size: random(26, 44), colour: random(crayons), angle: random(-0.5, 0.5) });
  }
}

function drawDoodles() {
  noStroke();
  textAlign(CENTER, CENTER);
  for (let d of doodles) {
    push();
    translate(d.x, d.y);
    rotate(d.angle);
    fill(d.colour);
    textSize(d.size);
    text(d.shape, 0, 0);
    pop();
  }
}

function mousePressed() {
  if (mode != 'edit' || mouseX < 0 || mouseY < 0 || mouseX > width || mouseY > height) return;
  let x = mouseX / zoom, y = mouseY / zoom;
  selected = null;
  for (let item of items) {   // the last one I find is the one on top
    let s = getSize(item);
    if (abs(x - item.x) < s.w && abs(y - item.y) < s.h) selected = item;
  }
  if (selected != null) {
    dragging = true;
    offsetX = x - selected.x;
    offsetY = y - selected.y;
  }
  updateSelectedBox();
}

function mouseDragged() {
  if (dragging && selected != null) {
    selected.x = mouseX / zoom - offsetX;
    selected.y = mouseY / zoom - offsetY;
  }
}

function mouseReleased() {
  dragging = false;
}

function makeButton(label, place, kind, whenClicked) {
  let button = createButton(label).addClass(kind).parent(place);
  button.mousePressed(whenClicked);
  return button;
}

function makeButtons() {
  for (let i = 0; i < numberOfStickers; i++) {
    makeButton('<img src="stickers/sticker' + (i + 1) + '.png">', 'sticker-grid', 'item', function () { addItem('sticker', i); });
  }
  for (let w of words) makeButton(w, 'word-grid', 'item word', function () { addItem('text', w); });
  for (let i = 0; i < tints.length; i++) {
    let swatch = makeButton('', 'palette', 'swatch', function () { setTint(i); });
    if (i == 0) swatch.addClass('rainbow');   // the first one means no tint
    else swatch.style('background', tints[i]);
    tintButtons.push(swatch);
  }
  for (let c of textColours) makeButton('', 'text-colours', 'dot', function () { setTextColour(c); }).style('background', c);

  sizeSlider = createSlider(20, 300, 150).parent('size-holder');
  sizeSlider.input(function () { if (selected != null) selected.size = sizeSlider.value(); });
  select('#brightness').input(function () { brightness = int(select('#brightness').value()); });
  highlight(tintButtons, 0);
}

// shows one part of the closet and hides the rest
function showTool(name) {
  for (let section of selectAll('.section')) section.hide();
  for (let tool of selectAll('.tool')) tool.removeClass('on');
  select('#' + name).show();
  select('#btn-' + name).addClass('on');
}

// makes the chosen button look pressed
function highlight(buttons, number) {
  for (let button of buttons) button.removeClass('on');
  buttons[number].addClass('on');
}

function updateSelectedBox() {
  if (selected == null) return select('#selected-box').hide();
  select('#selected-box').show();
  sizeSlider.value(selected.size);
}

function saveStrip() {
  if (mode != 'edit') return;
  selected = null;
  updateSelectedBox();
  fade = 0;
  zoom = 1;                     
  resizeCanvas(stripW, stripH);
  redraw();
  saveCanvas('girlzz-world', 'png');
  zoom = 0.62;
  resizeCanvas(stripW * zoom, stripH * zoom);
}

function newPhotos() {
  mode = 'camera';
  resizeCanvas(560, 420);
  items = [];
  selected = null;
  updateSelectedBox();
  setTint(0);                       
  brightness = 0;
  select('#brightness').value(0);
  select('#start').show();
  select('#save').hide();
  showTool('edits');
}

function enterSite() {
  select('#splash').hide();
  shutterSound.muted = true;   
  shutterSound.play();
  setTimeout(function () { shutterSound.pause(); shutterSound.muted = false; }, 300);
  say('Welcome to girls world!');
}

function say(words) {
  let voice = new SpeechSynthesisUtterance(words);
  voice.pitch = 1.8;
  speechSynthesis.speak(voice);
}

// the page 

function buildPage() {
  let fonts = createElement('link');
  fonts.attribute('rel', 'stylesheet');
  fonts.attribute('href', 'https://fonts.googleapis.com/css2?family=Chewy&family=Pacifico&family=Rubik+Bubbles&family=VT323&display=swap');
  fonts.parent(select('head'));

  let style = createElement('link');
  style.attribute('rel', 'stylesheet');
  style.attribute('href', 'style.css');
  style.parent(select('head'));

  createDiv(`
  <!-- the "click to enter" screen (browsers only allow sound after a click) -->
  <div id="splash" onclick="enterSite()">
    <h1>girlzz world</h1>
    <p>♡ click to enter ♡</p>
  </div>

  <h1 class="title">girlzz world</h1>

  <div class="window">
    <div class="titlebar">🖍 untitled - girlzz world <span>_ □ ×</span></div>
    <div class="menubar">
      <span onclick="saveStrip()">File</span>
      <span>Edit</span>
      <span>View</span><span>Image</span><span>Colors</span><span>Help</span>
    </div>

    <div class="workspace">
      <!-- the toolbox -->
      <div class="toolbox">
        <button class="tool" id="btn-stickers" onclick="showTool('stickers')">🦋<br>stickers</button>
        <button class="tool" id="btn-edits" onclick="showTool('edits')">🎚️<br>edits</button>
        <button class="tool" id="btn-text" onclick="showTool('text')"><b>A</b><br>text</button>
        <button class="tool" onclick="saveStrip()">💾<br>save</button>
        <button class="tool" onclick="newPhotos()">📷<br>new</button>
      </div>

      <!-- the closet: shows whichever tool you picked -->
      <div class="closet">
        <div class="section" id="stickers">
          <h2>🦋 stickers</h2>
          <div class="grid" id="sticker-grid"></div>
        </div>

        <div class="section" id="edits">
          <h2>🎚️ edits</h2>
          <label>Brightness <input type="range" id="brightness" min="-100" max="100" value="0"></label>
          <button class="btn" onclick="newDoodles()">🎲 New doodles</button>
          <p class="hint">Click a colour at the bottom to tint your photos.</p>
        </div>


        <div class="section" id="text">
          <h2>A text</h2>
          <input type="text" id="text-input" placeholder="hey cutie" maxlength="24">
          <button class="btn" onclick="addText()">+ Add text</button>
          <div class="row">
            <button class="btn" onclick="setFont('Pacifico')">Script</button>
            <button class="btn" onclick="setFont('Chewy')">Bubble</button>
            <button class="btn" onclick="setFont('VT323')">Pixel</button>
          </div>
          <div class="row" id="text-colours"></div>
          <div class="grid" id="word-grid"></div>
        </div>

        <div class="footer">
          <button class="btn big" id="start" onclick="startPhotos()">● Start</button>
          <div id="selected-box">
            <h2>♡ selected</h2>
            <div id="size-holder">Size</div>
            <button class="btn" onclick="deleteSelected()">🗑 Delete</button>
          </div>
          <button class="btn big" id="save" onclick="saveStrip()">💾 Save</button>
        </div>
      </div>

      <div class="canvas-area">
        <div id="canvas-holder"></div>
      </div>
    </div>

    <div class="bottom-row">
      <b>TINT:</b>
      <div id="palette"></div>
      <p class="tagline">STRIKE A POSE, PLAY DRESS UP, BEDAZZLE EVERY CORNER, THEN SAVE IT FOREVER ♡</p>
    </div>
    <div class="statusbar"></div>
  </div>


  
  `);
}
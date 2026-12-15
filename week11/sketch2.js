// girlzz world - my y2k photo booth
// take 3 photos, then add filters, stickers, doodles and text and save it


// ---------- settings ----------
let photoW = 360;      // size of one photo
let photoH = 270;
let side = 30;         // space around the photos
let topSpace = 30;
let gap = 12;
let bottom = 90;
let stripW = photoW + side * 2;
let stripH = topSpace + photoH * 3 + gap * 2 + bottom;

let numberOfStickers = 49;   // stickers are in the stickers folder: sticker1.png, sticker2.png ...
let words = ['xoxo', 'babe', 'bff', 'cutie', 'angel', 'luv u'];
let filters = ['normal', 'pixel', 'comic', 'b&w', 'x-ray', 'pop art', 'glitch', 'dreamy'];
let tints = ['none', '#ff4fa0', '#c2185b', '#b38cff', '#6fb3ff', '#9acd32', '#ffd34d', '#aaaaaa'];
let popColours = ['#ff4fa0', '#2ad4ff', '#ffd400', '#a0ff70'];
let doodleShapes = ['✩', '♡', '✿', '☼', '✦', '❀', '☆', '✧'];
let crayons = ['#e8323c', '#ff5fa2', '#ffc21a', '#3fb950', '#3d9bff', '#a663ff', '#ff8a2a'];
let textColours = ['#ff4fa0', '#ffffff', '#1f1020', '#b98cff', '#ffd34d', '#7fd0ff', '#7ee07e', '#ff3b3b'];


// ---------- variables ----------
let video;
let buffer;              // extra drawing space for some of the filters
let mode = 'camera';     // 'camera' or 'edit'
let zoom = 0.62;         // the strip is shown smaller so it fits on the screen

let photos = [];         // the 3 photos
let looks = [];          // the photos with the filter on
let filterName = 'normal';
let tintNumber = 0;
let brightness = 0;

let stickerPics = [];
let items = [];          // the stickers and text on the strip
let doodles = [];
let selected = null;     // the sticker I clicked on
let dragging = false;
let offsetX = 0;
let offsetY = 0;

let shooting = false;
let countStart = 0;
let lastNumber = 0;
let flash = 0;
let fade = 0;

let fontName = 'Chewy';
let textColour = '#ff4fa0';
let filterButtons = [];
let tintButtons = [];
let sizeSlider;

let numberWords = ['', 'one', 'two', 'three'];
let shutterSound;


// ---------- setup and draw ----------
function setup() {
  buildPage();   // makes the pink window (at the bottom of this file)
  let canvas = createCanvas(560, 420);
  canvas.parent('canvas-holder');

  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();

  buffer = createGraphics(photoW, photoH);
  buffer.pixelDensity(1);

  for (let i = 1; i <= numberOfStickers; i++) {
    stickerPics.push(loadImage('stickers/sticker' + i + '.png'));
  }
  shutterSound = new Audio('sounds/shutter.wav');

  makeButtons();
  showTool('filters');
}

function draw() {
  if (mode == 'camera') {
    drawCamera();
  } else {
    drawStrip();
  }
}


// ---------- camera ----------
function drawCamera() {
  background('#8a1456');

  if (video.loadedmetadata == false) {
    fill(255);
    textAlign(CENTER, CENTER);
    textFont('VT323');
    textSize(30);
    text('waiting for the camera...', width / 2, height / 2);
    return;
  }

  // live picture with the filter on
  let frame = video.get();
  frame.resize(photoW, photoH);
  drawPhoto(applyFilter(frame), 0, 0, width, height);

  if (shooting == true) {
    countdown();
  }

  // white flash
  if (flash > 0) {
    noStroke();
    fill(255, flash);
    rect(0, 0, width, height);
    flash = flash - 20;
  }

  // photo counter
  noStroke();
  fill(0, 120);
  rect(12, 12, 100, 30, 15);
  fill(255);
  textFont('VT323');
  textSize(24);
  textAlign(LEFT, CENTER);
  text('● ' + photos.length + ' / 3', 24, 26);
}

function startPhotos() {
  if (mode == 'camera' && shooting == false) {
    photos = [];
    shooting = true;
    countStart = millis();
    lastNumber = 0;
  }
}

function countdown() {
  let timePassed = millis() - countStart;
  let number = 3 - floor(timePassed / 1000);

  if (timePassed >= 0 && number > 0) {
    if (number != lastNumber) {
      say(numberWords[number]);
      lastNumber = number;
    }
    fill(255);
    stroke('#ff2d87');
    strokeWeight(10);
    textFont('Chewy');
    textSize(170);
    textAlign(CENTER, CENTER);
    text(number, width / 2, height / 2);
    noStroke();
  }

  if (timePassed >= 3000) {
    say('cheese!');
    takePhoto();
  }
}

function takePhoto() {
  let photo = video.get();
  photo.resize(photoW, photoH);
  photos.push(photo);
  flash = 230;
  lastNumber = 0;
  playSound(shutterSound);

  if (photos.length < 3) {
    countStart = millis() + 700;   // little break before the next photo
  } else {
    shooting = false;
    setTimeout(goToEdit, 500);
  }
}


// ---------- the photo strip ----------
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
  for (let i = 0; i < 3; i++) {
    drawPhoto(looks[i], side, topSpace + i * (photoH + gap), photoW, photoH);
  }
  drawDoodles();
  for (let i = 0; i < items.length; i++) {
    drawItem(items[i]);
  }
  if (selected != null) {
    let size = getSize(selected);
    noFill();
    stroke('#ff2d87');
    strokeWeight(3);
    rect(selected.x - size.w, selected.y - size.h, size.w * 2, size.h * 2);
  }
  pop();

  // fade in like a polaroid developing
  if (fade > 0) {
    noStroke();
    fill(252, 248, 242, fade);
    rect(0, 0, width, height);
    fade = fade - 3;
  }
}

// draws a photo flipped like a mirror, with the tint and brightness on
function drawPhoto(img, x, y, w, h) {
  push();
  if (tints[tintNumber] != 'none') {
    tint(tints[tintNumber]);
  }
  translate(x + w, y);
  scale(-1, 1);
  image(img, 0, 0, w, h);
  pop();

  noStroke();
  if (brightness > 0) {
    fill(255, brightness * 1.5);
  } else {
    fill(0, -brightness * 1.5);
  }
  rect(x, y, w, h);
}


// ---------- filters ----------
function makeLooks() {
  looks = [];
  for (let i = 0; i < photos.length; i++) {
    looks.push(applyFilter(photos[i]));
  }
}

// gives back a copy of the picture with the filter on it
function applyFilter(img) {
  let result = img.get();

  if (filterName == 'pixel') {
    let small = img.get();
    small.resize(36, 27);
    buffer.noSmooth();
    buffer.image(small, 0, 0, photoW, photoH);
    buffer.smooth();
    result = buffer.get();
  }
  if (filterName == 'comic') {
    result.filter(POSTERIZE, 3);
  }
  if (filterName == 'b&w') {
    result.filter(GRAY);
  }
  if (filterName == 'x-ray') {
    result.filter(GRAY);
    result.filter(INVERT);
  }
  if (filterName == 'dreamy') {
    result.filter(BLUR, 2);
  }
  if (filterName == 'pop art') {
    let small = img.get();
    small.filter(POSTERIZE, 3);
    for (let i = 0; i < 4; i++) {
      let x = (i % 2) * photoW / 2;
      let y = floor(i / 2) * photoH / 2;
      buffer.tint(popColours[i]);
      buffer.image(small, x, y, photoW / 2, photoH / 2);
    }
    buffer.noTint();
    result = buffer.get();
  }
  if (filterName == 'glitch') {
    buffer.image(img, 0, 0);
    for (let i = 0; i < 10; i++) {
      // move random stripes to the side
      let y = random(photoH);
      let h = random(5, 25);
      buffer.copy(img, 0, y, photoW, h, random(-30, 30), y, photoW, h);
    }
    buffer.tint(255, 0, 200, 80);
    buffer.image(img, 6, 0);
    buffer.noTint();
    result = buffer.get();
  }

  // tints look better on black and white
  if (tints[tintNumber] != 'none') {
    result.filter(GRAY);
  }
  return result;
}

function setFilter(number) {
  filterName = filters[number];
  highlight(filterButtons, number);
  if (mode == 'edit') {
    makeLooks();
  }
}

function setTint(number) {
  tintNumber = number;
  highlight(tintButtons, number);
  if (mode == 'edit') {
    makeLooks();
  }
}


// ---------- stickers and text ----------
function addItem(kind, content) {
  if (mode != 'edit') {
    return;
  }
  let item = {
    kind: kind,           // 'sticker' or 'text'
    content: content,     // the sticker number or the words
    x: stripW / 2 + random(-80, 80),
    y: random(100, stripH - 150),
    size: 150,
    font: fontName,
    colour: textColour
  };
  if (kind == 'text') {
    item.size = 44;
  }
  items.push(item);
  selected = item;
  updateSelectedBox();
}

function addText() {
  let message = select('#text-input').value();
  if (message == '') {
    message = 'hey cutie';
  }
  addItem('text', message);
  select('#text-input').value('');
}

function drawItem(item) {
  push();
  translate(item.x, item.y);
  if (item.kind == 'sticker') {
    let size = getSize(item);
    imageMode(CENTER);
    image(stickerPics[item.content], 0, 0, size.w * 2, size.h * 2);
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

// half the width and height of a sticker or text
function getSize(item) {
  if (item.kind == 'sticker') {
    let pic = stickerPics[item.content];
    let scaleBy = item.size / max(pic.width, pic.height);
    return { w: pic.width * scaleBy / 2, h: pic.height * scaleBy / 2 };
  } else {
    textFont(item.font);
    textSize(item.size);
    return { w: textWidth(item.content) / 2 + 8, h: item.size * 0.6 };
  }
}

function deleteSelected() {
  if (selected != null) {
    let index = items.indexOf(selected);
    items.splice(index, 1);
    selected = null;
    updateSelectedBox();
  }
}

function setFont(name) {
  fontName = name;
  if (selected != null && selected.kind == 'text') {
    selected.font = name;
  }
}

function setTextColour(colour) {
  textColour = colour;
  if (selected != null && selected.kind == 'text') {
    selected.colour = colour;
  }
}


// ---------- doodles ----------
function newDoodles() {
  if (mode != 'edit') {
    return;
  }
  doodles = [];
  for (let i = 0; i < 26; i++) {
    let x, y;
    if (i % 3 == 0) {             // left side
      x = random(5, side + 5);
      y = random(10, stripH - 10);
    } else if (i % 3 == 1) {      // right side
      x = random(stripW - side - 5, stripW - 5);
      y = random(10, stripH - 10);
    } else {                      // bottom
      x = random(stripW);
      y = random(stripH - bottom + 10, stripH - 10);
    }
    let doodle = {
      shape: random(doodleShapes),
      x: x,
      y: y,
      size: random(26, 44),
      colour: random(crayons),
      angle: random(-0.5, 0.5)
    };
    doodles.push(doodle);
  }
}

function drawDoodles() {
  noStroke();
  textAlign(CENTER, CENTER);
  textFont('sans-serif');
  for (let i = 0; i < doodles.length; i++) {
    let d = doodles[i];
    push();
    translate(d.x, d.y);
    rotate(d.angle);
    fill(d.colour);
    textSize(d.size);
    text(d.shape, 0, 0);
    pop();
  }
}


// ---------- mouse ----------
function mousePressed() {
  // only works on the strip
  if (mode != 'edit' || mouseX < 0 || mouseY < 0 || mouseX > width || mouseY > height) {
    return;
  }
  let x = mouseX / zoom;
  let y = mouseY / zoom;

  // check from the top sticker down
  selected = null;
  for (let i = items.length - 1; i >= 0; i--) {
    let size = getSize(items[i]);
    if (abs(x - items[i].x) < size.w && abs(y - items[i].y) < size.h) {
      selected = items[i];
      break;
    }
  }

  if (selected != null) {
    dragging = true;
    offsetX = x - selected.x;
    offsetY = y - selected.y;
  }
  updateSelectedBox();
}

function mouseDragged() {
  if (dragging == true && selected != null) {
    selected.x = mouseX / zoom - offsetX;
    selected.y = mouseY / zoom - offsetY;
  }
}

function mouseReleased() {
  dragging = false;
}


// ---------- buttons ----------
function makeButtons() {
  // sticker buttons
  for (let i = 0; i < numberOfStickers; i++) {
    let button = createButton('<img src="stickers/sticker' + (i + 1) + '.png">');
    button.addClass('item');
    button.parent('sticker-grid');
    button.mousePressed(function () {
      addItem('sticker', i);
    });
  }

  // word buttons
  for (let i = 0; i < words.length; i++) {
    let button = createButton(words[i]);
    button.addClass('item word');
    button.parent('word-grid');
    button.mousePressed(function () {
      addItem('text', words[i]);
    });
  }

  // filter buttons
  for (let i = 0; i < filters.length; i++) {
    let button = createButton(filters[i]);
    button.addClass('item filter');
    button.parent('filter-grid');
    button.mousePressed(function () {
      setFilter(i);
    });
    filterButtons.push(button);
  }

  // tint colours at the bottom
  for (let i = 0; i < tints.length; i++) {
    let button = createButton('');
    button.addClass('swatch');
    button.parent('palette');
    if (tints[i] == 'none') {
      button.addClass('rainbow');
    } else {
      button.style('background', tints[i]);
    }
    button.mousePressed(function () {
      setTint(i);
    });
    tintButtons.push(button);
  }

  // text colours
  for (let i = 0; i < textColours.length; i++) {
    let button = createButton('');
    button.addClass('dot');
    button.style('background', textColours[i]);
    button.parent('text-colours');
    button.mousePressed(function () {
      setTextColour(textColours[i]);
    });
  }

  sizeSlider = createSlider(20, 300, 150);
  sizeSlider.parent('size-holder');
  sizeSlider.input(changeSize);

  select('#brightness').input(changeBrightness);

  highlight(filterButtons, 0);
  highlight(tintButtons, 0);
}

function changeSize() {
  if (selected != null) {
    selected.size = sizeSlider.value();
  }
}

function changeBrightness() {
  brightness = int(select('#brightness').value());
}

// shows one part of the closet and hides the rest
function showTool(name) {
  let sections = selectAll('.section');
  for (let i = 0; i < sections.length; i++) {
    sections[i].hide();
  }
  let tools = selectAll('.tool');
  for (let i = 0; i < tools.length; i++) {
    tools[i].removeClass('on');
  }
  select('#' + name).show();
  select('#btn-' + name).addClass('on');
}

// makes the chosen button look pressed
function highlight(buttons, number) {
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].removeClass('on');
  }
  buttons[number].addClass('on');
}

function updateSelectedBox() {
  if (selected != null) {
    select('#selected-box').show();
    sizeSlider.value(selected.size);
  } else {
    select('#selected-box').hide();
  }
}

function saveStrip() {
  if (mode != 'edit') {
    return;
  }
  selected = null;
  updateSelectedBox();
  fade = 0;

  // draw it full size, save it, then make it small again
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
  photos = [];
  items = [];
  doodles = [];
  selected = null;
  brightness = 0;
  select('#brightness').value(0);
  setFilter(0);
  setTint(0);
  updateSelectedBox();
  select('#start').show();
  select('#save').hide();
  showTool('filters');
}


// ---------- welcome screen ----------
function enterSite() {
  select('#splash').hide();

  // browsers only let sounds play after a click, so play it once now (silently)
  shutterSound.muted = true;
  shutterSound.play();
  setTimeout(unmuteSounds, 300);

  say('Welcome to girls world!');
}

// the computer says the words out loud in a high voice
function say(words) {
  let voice = new SpeechSynthesisUtterance(words);
  voice.pitch = 1.8;
  speechSynthesis.speak(voice);
}

function unmuteSounds() {
  shutterSound.pause();
  shutterSound.muted = false;
}

// start a sound from the beginning
function playSound(sound) {
  sound.currentTime = 0;
  sound.play();
}


// ---------- the page ----------
// adds the fonts, the style and the pink window to the page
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
        <button class="tool" id="btn-filters" onclick="showTool('filters')">🌀<br>filters</button>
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

        <div class="section" id="filters">
          <h2>🌀 filters</h2>
          <div class="grid" id="filter-grid"></div>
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
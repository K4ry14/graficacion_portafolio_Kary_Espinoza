function setup() {
  createCanvas(400, 400);
  angleMode(DEGREES);
  noLoop();
}

function draw() {
  background(240);

  //oso bebé
  push();
  translate(40, 200);
  scale(0.5);
  rotate(-10);
  drawBebe();
  pop();

  // oso niño
  push();
  translate(100, 200);
  scale(0.7);
  rotate(0);
  drawNino();
  pop();

  // oso joven
  push();
  translate(180, 200);
  scale(0.9);
  rotate(-8);
  drawJoven();
  pop();

  // oso adulto
  push();
  translate(265, 200);
  scale(1.1);
  rotate(10);
  drawAdulto();
  pop();

  // oso viejo
  push();
  translate(360, 200);
  scale(1.25);
  rotate(12);
  drawAnciano();
  pop();
}

function drawBaseHead(colorPelaje) {
  stroke(0);
  strokeWeight(2);

  // Orejas
  fill(colorPelaje);
  ellipse(-22, -22, 22, 22);
  ellipse(22, -22, 22, 22);

  // Cabeza
  ellipse(0, 0, 50, 46);

  // Hocico
  fill(250, 240, 210);
  ellipse(0, 8, 24, 18);

  // Nariz
  fill(0);
  ellipse(0, 4, 10, 6);
}

function drawEyes() {
  fill(0);
  noStroke();
  ellipse(-10, -4, 5, 5);
  ellipse(10, -4, 5, 5);
  stroke(0);
}
// accesorios

function drawBebe() {
  drawBaseHead(color(240, 220, 180));
  drawEyes();

  // Chupón
  fill(255, 105, 180);
  ellipse(0, 12, 10, 10);
  fill(255);
  ellipse(0, 12, 4, 4);
}

function drawNino() {
  drawBaseHead(color(200, 180, 140));
  drawEyes();

  // Moño 
  fill(220, 20, 60);
  triangle(0, 20, -12, 28, -12, 12);
  triangle(0, 20, 12, 28, 12, 12);
  ellipse(0, 20, 6, 6);
}

function drawJoven() {
  drawBaseHead(color(160, 120, 70));
  drawEyes();

  // Gorra 
  fill(30, 144, 255);
  arc(0, -14, 42, 30, 180, 360, CHORD);
  fill(20, 100, 200);
  rect(-28, -16, 24, 6, 4);
}

function drawAdulto() {
  drawBaseHead(color(100, 60, 20));
  drawEyes();

  // Bigote
  fill(50, 25, 0);
  ellipse(-5, 10, 12, 5);
  ellipse(5, 10, 12, 5);
}

function drawAnciano() {
  // Bastón 
  stroke(139, 69, 19);
  strokeWeight(6);
  noFill();
  beginShape();
  vertex(15, 15);
  vertex(28, 18);
  endShape();
  line(28, 18, 22, 60);

  // Cabeza gris
  drawBaseHead(color(160, 160, 160));

  // Ojos entrecerrados
  strokeWeight(2.5);
  line(-12, -4, -6, -4);
  line(6, -4, 12, -4);

  // Cejas 
  stroke(255);
  line(-12, -10, -6, -8);
  line(6, -8, 12, -10);
}
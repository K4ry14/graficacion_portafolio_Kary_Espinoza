function setup() {
  createCanvas(800, 650);
  angleMode(DEGREES);
}

function draw() {
  background(5, 3, 10);
  dibujarLuzCursor();
  dibujarAltar();
  dibujarNiveles();
  dibujarPantallaAltar();
  dibujarVelas();

  // Esqueleto 
  push();
  translate(640, 430);
  dibujarCalaverita();
  pop();

  // mascota
  push();
  translate(95, 430);
  dibujarTigrillo();
  pop();
}

//efectos visuales

function dibujarLuzCursor() {
  push();
  noStroke();
  fill(150, 50, 255, 12);
  ellipse(mouseX, mouseY, 400, 400);
  fill(255, 140, 0, 18);
  ellipse(mouseX, mouseY, 200, 200);
  pop();
}

function dibujarAltar() {
  // Postes
  fill(40, 25, 60);
  noStroke();
  rect(80, 310, 18, 300, 3);
  rect(680, 310, 18, 300, 3);

  // Techo 
  fill(25, 15, 40);
  triangle(60, 220, 370, 110, 690, 220);
  
  stroke(255, 0, 128);
  strokeWeight(2.5);
  line(60, 220, 690, 220);

  // Banderitas 
  noStroke();
  fill(255, 0, 128);
  triangle(100, 220, 125, 220, 112, 245);
  fill(0, 255, 200);
  triangle(135, 220, 160, 220, 147, 245);
  fill(255, 204, 0);
  triangle(170, 220, 195, 220, 182, 245);
  fill(140, 0, 255);
  triangle(205, 220, 230, 220, 217, 245);
  fill(255, 0, 128);
  triangle(240, 220, 265, 220, 252, 245);
  fill(0, 255, 200);
  triangle(275, 220, 300, 220, 287, 245);
  fill(255, 204, 0);
  triangle(310, 220, 335, 220, 322, 245);
  fill(140, 0, 255);
  triangle(345, 220, 370, 220, 357, 245);
  fill(255, 0, 128);
  triangle(380, 220, 405, 220, 392, 245);
  fill(0, 255, 200);
  triangle(415, 220, 440, 220, 427, 245);
  fill(255, 204, 0);
  triangle(450, 220, 475, 220, 462, 245);
  fill(140, 0, 255);
  triangle(485, 220, 510, 220, 497, 245);
  fill(255, 0, 128);
  triangle(520, 220, 545, 220, 532, 245);
  fill(0, 255, 200);
  triangle(555, 220, 580, 220, 567, 245);
  fill(255, 204, 0);
  triangle(590, 220, 615, 220, 602, 245);
  fill(140, 0, 255);
  triangle(625, 220, 650, 220, 637, 245);
}

//flores 
function dibujarFlor(x, y) {
  push();
  translate(x, y);
  noStroke();
  fill(255, 110, 0);
  ellipse(0, 0, 28, 28);
  fill(255, 140, 0);
  ellipse(-7, -5, 18, 18);
  ellipse(7, -5, 18, 18);
  ellipse(-7, 5, 18, 18);
  ellipse(7, 5, 18, 18);
  fill(255, 185, 0);
  ellipse(0, -8, 14, 14);
  ellipse(0, 8, 14, 14);
  ellipse(-8, 0, 14, 14);
  ellipse(8, 0, 14, 14);
  fill(255, 220, 50);
  ellipse(0, 0, 10, 10);
  pop();
}

function dibujarNiveles() {
  rectMode(CENTER);
  stroke(100, 50, 180);
  strokeWeight(2.5);

  let centroX = 380;

  // nivel de arriba
  fill(45, 20, 70);
  rect(centroX, 320, 440, 32, 4);

  // nivel del medio
  fill(55, 25, 85);
  rect(centroX, 405, 520, 32, 4);

  // nivel de abajo
  fill(65, 30, 100);
  rect(centroX, 490, 600, 32, 4);

  // Base del altar
  fill(75, 35, 115);
  rect(centroX, 570, 640, 28, 4);

  // flores 
  dibujarFlor(185, 295);
  dibujarFlor(210, 295);
  dibujarFlor(550, 295);
  dibujarFlor(575, 295);

  dibujarFlor(150, 380);
  dibujarFlor(173, 375);
  dibujarFlor(585, 380);
  dibujarFlor(608, 375);

  noStroke();
  fill(80, 40, 60);
  rect(155, 468, 42, 35, 2);
  rect(600, 468, 42, 35, 2);

  dibujarFlor(155, 438);
  dibujarFlor(143, 425);
  dibujarFlor(167, 425);

  dibujarFlor(600, 438);
  dibujarFlor(588, 425);
  dibujarFlor(612, 425);

  // Ofrendas 
  fill(245);
  ellipse(centroX, 392, 70, 22);
  fill(220, 220, 220);
  ellipse(centroX, 390, 54, 14);

  // Pan de muerto 
  fill(215, 140, 80);
  ellipse(centroX, 382, 44, 24);
  fill(185, 115, 55);
  ellipse(centroX, 378, 18, 9); 

  // agua
  fill(255, 255, 255, 180);
  rect(260, 390, 18, 24, 2);
  fill(0, 180, 255, 150);
  rect(260, 392, 14, 18);

  fill(245);
  ellipse(490, 392, 35, 12);
  fill(255);
  ellipse(490, 390, 22, 6);
}

function dibujarPantallaAltar() {
  rectMode(CENTER);

  // Marco Izquierdo
  stroke(255, 0, 128);
  strokeWeight(2);
  fill(30, 15, 45);
  rect(235, 275, 52, 62, 3);
  
  noStroke();
  fill(15);
  rect(235, 272, 38, 44, 2);
  
  fill(240);
  ellipse(235, 268, 20, 22); 
  fill(15);
  ellipse(238, 269, 4, 6);    
  ellipse(230, 269, 4, 6);    

  // Marco Derecho
  stroke(255, 0, 128);
  strokeWeight(2);
  fill(30, 15, 45);
  rect(525, 275, 52, 62, 3);
  
  noStroke();
  fill(15);
  rect(525, 272, 38, 44, 2);
  fill(240);
  ellipse(525, 268, 20, 22); 
  fill(15);
  ellipse(521, 269, 4, 6);    
  ellipse(529, 269, 4, 6);    
  
  // Pantalla 
  fill(10, 20, 30);
  stroke(0, 255, 200);
  strokeWeight(3);
  rect(380, 275, 150, 52, 6);

  noStroke();
  fill(0, 255, 150);
  textSize (8);
  textAlign(CENTER, CENTER);
  text("\n ING.SISTEMAS COMPUTACIONALES", 380, 275);

  fill(20, 110, 75);
  rect(300, 468, 38, 38, 4);
  fill(255, 215, 0);
  textSize(8);
  textStyle(BOLD);
  text("CPU", 300, 468);

  // Disco Duro
  fill(50, 50, 60);
  stroke(100, 110, 120);
  strokeWeight(1.5);
  rect(440, 468, 64, 32, 3); 
  
  noStroke();
  fill(20, 20, 25);
  rect(440, 462, 48, 14, 2); 
  
  fill(255);
  textSize(7);
  textAlign(CENTER, CENTER);
  text("DISCO DURO", 440, 462);

  // Copal con humo 
  fill(40);
  ellipse(185, 470, 24, 18);
  rect(185, 480, 12, 10);
  noStroke();
  fill(255, 255, 255, 75);
  ellipse(185, 445 - (frameCount % 22), 14, 14);
}

function dibujarVela(xv, yv) {
  rectMode(CENTER);
  noStroke();
  
  fill(235, 230, 215);
  rect(xv, yv, 12, 24, 2);

  let distancia = dist(mouseX, mouseY, xv, yv - 16);
  let tamFlama = 16;
  let brillo = 120;
  if (distancia < 45) {
    tamFlama = 30;
    brillo = 255;
  }

  push();
  translate(xv, yv - 15);
  fill(255, 120, 0, brillo);
  ellipse(0, 0, tamFlama + 6, tamFlama + 10);
  fill(255, 230, 80, brillo);
  ellipse(0, 2, tamFlama * 0.5, tamFlama);
  pop();
}

function dibujarVelas() {
  // Velas arriba
  dibujarVela(305, 302);
  dibujarVela(455, 302);

  // Velas del medio
  dibujarVela(210, 387);
  dibujarVela(300, 387);
  dibujarVela(460, 387);
  dibujarVela(550, 387);

  // Velas abajo
  dibujarVela(210, 550);
  dibujarVela(280, 550);
  dibujarVela(350, 550);
  dibujarVela(420, 550);
  dibujarVela(490, 550);
  dibujarVela(560, 550);
}

function dibujarCalaverita() {
  noStroke();

  fill(245);
  rect(0, 75, 62, 95, 4);

  // Corbata roja
  fill(235, 40, 40);
  rect(0, 43, 10, 44);
  triangle(-11, 26, 11, 26, 0, 37);

  // Pantalones 
  fill(110, 120, 130);
  rect(-14, 143, 18, 54, 2);
  rect(14, 143, 18, 54, 2);

  // Zapatos 
  fill(30);
  rect(-15, 172, 24, 10, 2);
  rect(15, 172, 24, 10, 2);

  // Cabeza 
  fill(250);
  ellipse(0, -15, 48, 52);

  // Sombrero 
  fill(45);
  rect(0, -46, 62, 8, 3);
  rect(0, -64, 38, 28, 4);
  fill(235, 60, 60);
  rect(0, -52, 38, 5);

  // Ojos y boca
  fill(20);
  ellipse(-8, -18, 10, 14);
  ellipse(8, -18, 10, 14);
  
  stroke(20);
  strokeWeight(2);
  line(-10, -4, 10, -4);
  line(-5, -7, -5, -1);
  line(0, -7, 0, -1);
  line(5, -7, 5, -1);

  // brazo sin mover
  push();
  noStroke();
  fill(250);
  rect(-31, 58, 8, 44, 3);
  fill(20);
  ellipse(-30, 90, 12, 12);
  pop();

  //movimiento de brazo
  push();
  noStroke();
  fill(20);
  ellipse(30, 32, 12, 12);

  translate(30, 32);
  
  let anguloSaludo = -15 + sin(frameCount * 4) * 20; 
  if (mouseIsPressed) {
    anguloSaludo = frameCount * 12; 
  }
  rotate(anguloSaludo);

  fill(250);
  rect(10, -12, 8, 42, 3);
  fill(20);
  ellipse(10, 10, 9, 8); 
  ellipse(10, 1, 10, 10);
  pop();
}

function dibujarTigrillo() {
  noStroke();

  // Cuerpo mascota
  fill(20, 100, 200);
  rect(0, 75, 56, 95, 4);

  // Pantalones
  fill(80, 80, 90);
  rect(-14, 143, 18, 54, 2);
  rect(14, 143, 18, 54, 2);

  // Zapatos
  fill(30);
  rect(-15, 172, 24, 10, 2);
  rect(15, 172, 24, 10, 2);

  fill(220, 140, 40);
  ellipse(0, -10, 54, 48);

  
  triangle(-22, -27, -28, -43, -12, -31);
  triangle(22, -27, 28, -43, 12, -31);
  fill(245, 210, 150);
  triangle(-20, -29, -24, -38, -14, -31);
  triangle(20, -29, 24, -38, 14, -31);

  // Rostro 
  fill(245, 210, 150);
  ellipse(0, 0, 36, 28);

  // Ojos
  fill(20);
  ellipse(-9, -11, 8, 10);
  ellipse(9, -11, 8, 10);
  fill(255);
  ellipse(-10, -13, 3, 3);
  ellipse(8, -13, 3, 3);

  // Nariz y boca 
  fill(40, 20, 10);
  triangle(-3, -2, 3, -2, 0, 2);
  noFill();
  stroke(40, 20, 10);
  strokeWeight(2);
  arc(-6, 4, 8, 8, 0, 180);
  arc(6, 4, 8, 8, 0, 180);

  // Brazo izquierdo 
  push();
  noStroke();
  fill(240, 140, 40);
  rect(-31, 58, 8, 44, 3);
  fill(20);
  ellipse(-30, 90, 12, 12);
  pop();

  // Brazo derecho 
  push();
  noStroke();
  fill(240, 140, 40);
  ellipse(30, 32, 12, 12);

  translate(30, 32);
  
  let anguloSaludo = -15 + sin(frameCount * 4) * 20; 
  if (mouseIsPressed) {
    anguloSaludo = frameCount * 12; 
  }
  rotate(anguloSaludo);

  fill(240, 140, 40);
  rect(10, -12, 8, 42, 3);
  fill(20);
  ellipse(10, 10, 9, 8); 
  ellipse(10, 1, 10, 10);
  pop();
}
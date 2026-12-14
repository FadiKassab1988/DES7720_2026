
 // DES7720 — EXERCICE 1 — Introduction à p5.js

let couleurs = [
  "#FF4B32",
  "#2448FF",
  "#F9D83B",
  "#FF77B7",
  "#46C78A",
  "#151515"
];

let couleurActive;
let tailleCercle = 60;

// Charger les fichiers avant de commencer.
function preload() {
}

// Préparer le sketch une seule fois.
function setup() {
  createCanvas(windowWidth, windowHeight);
  clear();

  couleurActive = random(couleurs);
}

// Dessiner en boucle.
function draw() {
  if (mouseX !== pmouseX || mouseY !== pmouseY) {
    fill(couleurActive);
    stroke(255);
    strokeWeight(3);

    let distance = dist(mouseX, mouseY, pmouseX, pmouseY);
    let etapes = max(1, ceil(distance / 20));

    for (let i = 0; i <= etapes; i++) {
      let x = lerp(pmouseX, mouseX, i / etapes);
      let y = lerp(pmouseY, mouseY, i / etapes);

      circle(x, y, tailleCercle);
    }
  }
}

function keyPressed() {
  if (key === "r" || key === "R") {
    clear();
  }

  if (key === "c" || key === "C") {
    couleurActive = random(couleurs);
  }

  if (key === "s" || key === "S") {
    saveCanvas("mon-dessin", "png");
  }
}

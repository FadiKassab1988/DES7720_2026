// DES7720 — EXERCICE 1 — Introduction à p5.js

const lignes = ["Make me bigger", "with your fingers?"];
const phrase = lignes.join("\n");
const instruction =
  "Pinch the text to grab it. Spread or pinch to resize. Move your hand away to release.";

let taille = 40;
let tailleMax;
let prise = null;
let pinceArmee = false;
let videoTypographie;
let pointsMain = null;
let derniereDetection = -Infinity;
let consigne;

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont("Helvetica");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  strokeJoin(ROUND);
  calculerTailleMax();

  consigne = createP(instruction).id("gesture-hint");
  consigne.attribute("lang", "en");
  demarrerSuivi();
}

function draw() {
  background("#202020");
  const cadrage = dessinerCamera();
  let pouce;
  let index;

  if (cadrage && pointsMain && millis() - derniereDetection < 250) {
    pouce = positionCanvas(pointsMain[4], cadrage);
    index = positionCanvas(pointsMain[8], cadrage);
    gererPrise(pouce, index);
  } else {
    prise = null;
    pinceArmee = false;
  }

  textSize(taille);
  textLeading(taille);
  stroke("#151515");
  strokeWeight(3);
  fill(prise ? "#F9D83B" : "#FFFFFF");
  text(phrase, width / 2, height / 2);

  if (pouce && index) {
    dessinerRepere(pouce, "#FF4B32");
    dessinerRepere(index, "#2448FF");
  }
}

function gererPrise(pouce, index) {
  const x = (pouce.x + index.x) / 2;
  const y = (pouce.y + index.y) / 2;
  const paume = max(1, distancePoints(pointsMain[0], pointsMain[9]));
  const ecart = distancePoints(pointsMain[4], pointsMain[8]) / paume;

  if (prise) {
    const distancePourLacher = max(110, min(width, height) * 0.29);

    if (dist(x, y, prise.x, prise.y) > distancePourLacher) {
      prise = null;
      return;
    }

    const facteur = Math.pow(2, (ecart - prise.ecart) * 2.6);
    const cible = constrain(prise.taille * facteur, min(20, tailleMax), tailleMax);
    taille = lerp(taille, cible, 0.22);
    return;
  }

  if (ecart >= 0.76) pinceArmee = true;
  if (!pinceArmee || ecart > 0.52) return;
  pinceArmee = false;

  textSize(taille);
  const demiLargeur = max(...lignes.map((ligne) => textWidth(ligne))) / 2;
  const surTexte =
    abs(x - width / 2) <= demiLargeur + 18 &&
    abs(y - height / 2) <= taille + 18;

  if (surTexte) prise = { x, y, ecart, taille };
}

function dessinerCamera() {
  if (!videoTypographie?.videoWidth || videoTypographie.readyState < 2) {
    return null;
  }

  const echelle = max(
    width / videoTypographie.videoWidth,
    height / videoTypographie.videoHeight
  );
  const largeur = videoTypographie.videoWidth * echelle;
  const hauteur = videoTypographie.videoHeight * echelle;
  const x = (width - largeur) / 2;
  const y = (height - hauteur) / 2;

  push();
  translate(width, 0);
  scale(-1, 1);
  drawingContext.drawImage(videoTypographie, x, y, largeur, hauteur);
  pop();

  return { x, y, echelle };
}

function positionCanvas(point, cadrage) {
  return {
    x: width - (cadrage.x + point.x * cadrage.echelle),
    y: cadrage.y + point.y * cadrage.echelle
  };
}

function dessinerRepere(point, couleur) {
  stroke(255);
  strokeWeight(2);
  fill(couleur);
  circle(point.x, point.y, 16);
}

function distancePoints(a, b) {
  return dist(a.x, a.y, b.x, b.y);
}

function calculerTailleMax() {
  textSize(100);
  const largeur = max(...lignes.map((ligne) => textWidth(ligne)));
  tailleMax = min(180, 100 * (width * 0.86) / largeur, height * 0.34);
  taille = min(taille, tailleMax);
}

async function demarrerSuivi() {
  let flux;

  try {
    flux = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" },
      audio: false
    });

    videoTypographie = document.createElement("video");
    videoTypographie.muted = true;
    videoTypographie.playsInline = true;
    videoTypographie.hidden = true;
    videoTypographie.srcObject = flux;
    document.body.append(videoTypographie);
    await videoTypographie.play();

    window.addEventListener("pagehide", () => {
      flux.getTracks().forEach((piste) => piste.stop());
    }, { once: true });
  } catch (erreur) {
    flux?.getTracks().forEach((piste) => piste.stop());
    consigne.html("Allow camera access to show your hand.");
    console.error(erreur);
    return;
  }

  try {
    await chargerMl5();
    const modele = await window.ml5.handPose({ maxHands: 1, modelType: "lite" });
    await modele.ready;

    modele.detectStart(videoTypographie, (mains) => {
      if (mains[0]) {
        pointsMain = mains[0].keypoints;
        derniereDetection = millis();
      }
    });

    window.addEventListener("pagehide", () => modele.detectStop(), { once: true });
  } catch (erreur) {
    consigne.html("Camera is on. Hand tracking is unavailable.");
    console.error(erreur);
  }
}

async function chargerMl5() {
  if (window.ml5?.handPose) return;

  await new Promise((resoudre, rejeter) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/ml5@1.4.0/dist/ml5.min.js";
    script.onload = resoudre;
    script.onerror = rejeter;
    document.head.append(script);
  });
}

function windowResized() {
  prise = null;
  pinceArmee = false;
  resizeCanvas(windowWidth, windowHeight);
  calculerTailleMax();
}

function keyPressed() {
  if (key === "s" || key === "S") {
    saveCanvas("typographie-interactive", "png");
  }
}
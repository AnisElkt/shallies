"use strict";

const shops = ["Atelier Ambre", "Maison Sauge", "Studio Cobalt"];
const steps = ["idee", "maquette", "echanges", "devis"];
const query = new URLSearchParams(location.search);
const stageFromUrl = query.get("etape");
let stage = steps.includes(stageFromUrl) ? stageFromUrl : "maquette";
let shop = 0;
let coloris = false;
let messagesShown = 1;
let partnersJoined = false;
const views = {
  libre: [0.58, 0.39],
  face: [0, 0],
  profil: [Math.PI / 2, 0.12],
  dessus: [0, Math.PI / 2],
  arriere: [Math.PI, 0.2]
};
let [angle, elevation] = views.libre;
let zoom = 1;
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
let rotating = !motionPreference.matches;
const canvas = document.getElementById("model");
const threeCanvas = document.getElementById("model-three");
const finishLabel = document.querySelector(".model-finish");
let drawThree;
const pane = document.getElementById("step-content");
const motionButton = document.getElementById("motion");
const viewSelect = document.getElementById("model-view");
const zoomIn = document.getElementById("zoom-in");
const zoomOut = document.getElementById("zoom-out");
const messages = [
  ["LA","Lina · Atelier Ambre","J’aimerais que mes clients puissent comparer les coloris d’une même monture.",""],
  ["MS","Malo · Maison Sauge","La rotation à 360°, j’en ai besoin aussi. Pour ma boutique, je garderais simplement la finition d’origine.","partner"],
  ["EC","Équipe Cobalt","On est donc trois pour la vue à 360°. Si vous validez ce cahier des charges, on peut demander le chiffrage à Inès et Noé.","partner"],
  ["ND","Noé · Designer 3D","Nous avons essayé la maquette ensemble. J’ai repris la liste de vos montures et les finitions que chaque boutique veut présenter.","tech"],
  ["ID","Inès · Développeuse","Chacun recevra un devis pour sa part de la visionneuse et ses options. Avant de commencer, convenons de qui gardera le code et de qui assurera la maintenance.","tech"],
  ["LA","Lina · Atelier Ambre","Ça nous va. Gardons le changement de coloris pour ma boutique. On regarde les trois devis ?",""]
];
const chatActions = ["Lire la réponse de Maison Sauge","Solliciter l’équipe technique","Lire la réponse du designer","Lire la proposition d’Inès","Confirmer les options","Ouvrir les trois devis"];
const action = (id,label) => '<div class="action"><button type="button" class="btn primary" data-action="'+id+'">'+label+'</button></div>';
const optButton = () => '<button type="button" class="check-option" aria-pressed="'+coloris+'" data-action="coloris">Coloris supplémentaires chez Ambre<span class="switch" aria-hidden="true"></span></button>';

if (query.get("cadre") === "film") document.body.classList.add("capture");

function renderModel() {
  const options = { angle, elevation, zoom, boutique: shop, coloris: shop === 0 && coloris, brouillon: stage === "idee" };
  let finish = null;
  if (!options.brouillon) {
    try {
      if (drawThree === undefined) drawThree = window.creerMontureThree?.(threeCanvas) ?? null;
      if (drawThree) {
        const { width, height } = canvas.getBoundingClientRect();
        finish = drawThree({ ...options, width, height });
      }
    } catch (error) {
      drawThree = null;
      console.warn("Aperçu WebGL indisponible.", error);
    }
  }
  threeCanvas.hidden = !finish;
  finishLabel.hidden = !finish;
  if (finish) {
    if (finishLabel.textContent !== finish) finishLabel.textContent = finish;
  } else {
    window.dessinerMonture(canvas, options);
  }
}
function renderShop() {
  document.getElementById("shop-name").textContent=shops[shop];
  document.getElementById("model-state").textContent=stage==="idee"?"Plan d’intention":(shop===0 && coloris?"Coloris supplémentaire":"Maquette 3D");
  for (const btn of document.querySelectorAll("[data-shop]")) btn.setAttribute("aria-pressed",String(Number(btn.dataset.shop)===shop));
  document.querySelector(".model-controls").hidden=stage==="idee";
  canvas.tabIndex=stage==="idee"?-1:0;
  canvas.setAttribute("aria-label",stage==="idee"?"Croquis de face d’une paire de lunettes.":"Monture 3D. Faites glisser dans les deux axes ou utilisez les flèches du clavier. Les touches plus et moins règlent le zoom.");
  renderModel();
}
function renderPane(focusTarget) {
  let html;
  if(stage==="idee") {
    html='<h3>Le projet de Lina</h3><blockquote>« J’aimerais que mes clients puissent examiner mes montures en trois dimensions sur mon site. »</blockquote><p>Deux confrères veulent aussi montrer leurs montures en ligne.</p>'+(
      partnersJoined
        ? '<ul class="brief-list"><li>Maison Sauge <b>A rejoint le projet</b></li><li>Studio Cobalt <b>A rejoint le projet</b></li></ul>'+action("visualiser","Voir la maquette commune")
        : action("rejoindre","Réunir les trois opticiens")
    );
  } else if(stage==="maquette") {
    html='<h3>Essayez la monture.</h3><p>Faites glisser la monture sur le plateau pour l’examiner sous tous les angles. Choisissez une boutique pour voir sa collection.</p>'+optButton()+'<p class="option-note">Essayez la finition bleu cobalt sur la monture d’Atelier Ambre.</p>'+action("discuter","Ouvrir la discussion");
  } else if(stage==="echanges") {
    const thread=messages.slice(0,messagesShown).map(([initials,name,line,kind])=>'<li class="'+kind+'"><span class="avatar" aria-hidden="true">'+initials+'</span><div><strong>'+name+'</strong><p>'+line+'</p></div></li>').join("");
    html='<h3>La négociation</h3><p class="option-note">Conversation simulée dans Shallies</p><ol class="chat" aria-label="Messages du projet">'+thread+'</ol>'+action("message",chatActions[messagesShown-1]);
  } else {
    const scopes = [
      coloris ? "Montures d’Atelier Ambre et comparaison des coloris." : "Montures d’Atelier Ambre dans leur finition d’origine.",
      "Collection de Maison Sauge en rotation à 360°, dans la finition d’origine.",
      "Intégration de la collection 3D aux fiches produit de Studio Cobalt."
    ];
    const quotes = shops.map((name, i) => `<details class="shop-quote" name="devis" data-quote="${i}" ${i === shop ? "open" : ""}>
      <summary><span>${name}</span><span class="quote-open" aria-hidden="true"></span></summary>
      <p><strong>Part commune</strong> Développement de la visionneuse 3D, réparti entre les trois opticiens.</p>
      <p><strong>Pour la boutique</strong> ${scopes[i]}</p>
    </details>`).join("");
    html='<h3>Un devis par opticien.</h3><p>Les trois boutiques partagent le développement. Chacune peut vérifier sa part et ses options avant de donner son accord.</p><div class="quotes">'+quotes+'</div><div class="action"><a class="btn primary" href="index.html#soutenir">Soutenir Shallies</a><button type="button" class="replay" data-action="replay">Revoir le scénario</button></div>';
  }
  pane.innerHTML=html;
  for (const btn of document.querySelectorAll("[data-step]")) {
    if(btn.dataset.step===stage)btn.setAttribute("aria-current","step");
    else btn.removeAttribute("aria-current");
  }
  const thread=pane.querySelector(".chat");
  if(thread)thread.scrollTop=thread.scrollHeight;
  if(focusTarget)pane.querySelector(focusTarget)?.focus({preventScroll:true});
  renderShop();
}
function switchStage(next,focusInside=false) {
  stage=next;
  renderPane(focusInside?"button, a":null);
}
function syncMotion() {
  motionButton.textContent=rotating?"Pause":"Rotation";
  motionButton.setAttribute("aria-pressed",String(rotating));
  motionButton.setAttribute("aria-label",rotating?"Mettre la rotation en pause":"Démarrer la rotation");
}
function setCamera(horizontal, vertical, view = "libre") {
  rotating = false;
  angle = horizontal;
  elevation = Math.max(0, Math.min(Math.PI / 2, vertical));
  viewSelect.value = view;
  syncMotion();
  renderModel();
}
function setZoom(next) {
  zoom = Math.max(0.7, Math.min(1.65, next));
  zoomIn.disabled = zoom >= 1.65;
  zoomOut.disabled = zoom <= 0.7;
  renderModel();
}
function resetCamera() {
  [angle, elevation] = views.libre;
  viewSelect.value = "libre";
  setZoom(1);
}
for (const btn of document.querySelectorAll("[data-step]")) btn.addEventListener("click",()=>switchStage(btn.dataset.step));
for (const btn of document.querySelectorAll("[data-shop]")) btn.addEventListener("click",()=>{
  shop=Number(btn.dataset.shop);
  if(stage==="devis") pane.querySelector(`[data-quote="${shop}"]`).open = true;
  renderShop();
});
pane.addEventListener("toggle", event => {
  const quote = event.target.closest("[data-quote]");
  if (quote?.open && pane.contains(quote)) {
    shop = Number(quote.dataset.quote);
    renderShop();
  }
}, true);
pane.addEventListener("click", event => {
  const cmd=event.target.closest("[data-action]")?.dataset.action;
  if(cmd==="rejoindre"){
    partnersJoined=true;
    renderPane('[data-action="visualiser"]');
  }
  if(cmd==="visualiser")switchStage("maquette",true);
  if(cmd==="discuter")switchStage("echanges",true);
  if(cmd==="coloris"){coloris=!coloris;shop=0;renderPane('[data-action="coloris"]')}
  if(cmd==="message"){
    if(messagesShown===messages.length){switchStage("devis",true);return}
    messagesShown++;
    if(messagesShown===messages.length){coloris=true;shop=0}
    renderPane('[data-action="message"]');
  }
  if(cmd==="replay"){shop=0;resetCamera();coloris=false;messagesShown=1;partnersJoined=false;switchStage("idee",true)}
});
viewSelect.addEventListener("change", () => {
  const view = viewSelect.value;
  setCamera(...views[view], view);
});
zoomIn.addEventListener("click", () => setZoom(zoom + .2));
zoomOut.addEventListener("click", () => setZoom(zoom - .2));
motionButton.addEventListener("click", () => {
  rotating = !rotating;
  if (rotating) {
    viewSelect.value = "libre";
    if (Math.abs(elevation) > 1.25) elevation = views.libre[1];
  }
  syncMotion();
});
motionPreference.addEventListener("change", event => {
  if (event.matches) rotating = false;
  syncMotion();
});
let drag;
canvas.addEventListener("pointerdown", event => {
  if (stage === "idee" || !event.isPrimary || event.button !== 0) return;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, angle, elevation };
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener("pointermove", event => {
  if (event.pointerId !== drag?.id) return;
  const x = event.clientX - drag.x;
  const y = event.clientY - drag.y;
  if (Math.hypot(x, y) >= 2) setCamera(drag.angle + x * .014, drag.elevation - y * .012);
});
canvas.addEventListener("lostpointercapture", () => { drag = undefined; });
canvas.addEventListener("keydown", event => {
  const directions = { ArrowLeft: [-.19, 0], ArrowRight: [.19, 0], ArrowUp: [0, .14], ArrowDown: [0, -.14] };
  const direction = directions[event.key];
  if (direction) {
    event.preventDefault();
    setCamera(angle + direction[0], elevation + direction[1]);
  } else if (event.key === "+" || event.key === "=" || event.key === "-") {
    event.preventDefault();
    setZoom(zoom + (event.key === "-" ? -.2 : .2));
  }
});
let previous=0;
function tick(now){
  if(rotating && stage!=="idee" && !document.hidden && now-previous>=40){
    angle+=Math.min(now-previous,80)*.00011;previous=now;renderModel();
  } else if(!rotating || document.hidden) previous=now;
  requestAnimationFrame(tick);
}
threeCanvas.addEventListener("webglcontextlost", () => requestAnimationFrame(renderModel));
threeCanvas.addEventListener("webglcontextrestored", () => requestAnimationFrame(renderModel));
new ResizeObserver(renderModel).observe(canvas);
renderPane();syncMotion();requestAnimationFrame(tick);

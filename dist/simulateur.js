window.ShalliesSimulator.mount = function mountSimulator(simulator) {
  if (!simulator || simulator.dataset.ready === "true") return;
  window.ShalliesSimulator.draw(simulator);
  simulator.dataset.ready = "true";
const inline = Boolean(simulator.closest("#simulateur"));
const byId = id => simulator.querySelector("#" + id);
const screens = byId("screens");
const pages = Array.from(screens.querySelectorAll("[data-screen]"));
const service = byId("service");
const shop = byId("preview-store").textContent;

let mode;
let page;
let confirmed = false;


function updateSummary() {
  const size = simulator.querySelector("input[name=size]:checked").value;
  for (const label of simulator.querySelectorAll(".order-summary")) {
    label.textContent = "Croquettes à la volaille · " + size + (size === "1" ? " sachet" : " sachets");
  }
}

function route(format, screen) {
  const url = new URL(location.href);
  url.searchParams.set("vue", format);
  if (inline) {
    url.searchParams.set("ecran", screen);
    url.hash = "simulateur";
  } else {
    url.hash = screen;
  }
  return url;
}

function markPage(name) {
  page = name;
  for (const control of simulator.querySelectorAll("nav [data-go]")) {
    if (control.dataset.go === name) control.setAttribute("aria-current", "page");
    else control.removeAttribute("aria-current");
  }
  if (name === "confirmation") {
    simulator.querySelector('.app-steps [data-go="retrait"]').setAttribute("aria-current", "page");
    simulator.querySelector('.web-nav [data-go="retrait"]').setAttribute("aria-current", "page");
  }
}

function render(format, name, focus = false) {
  mode = format;
  const isApp = mode === "app";
  byId("atelier").classList.toggle("app-mode", isApp);
  byId("atelier").classList.toggle("web-mode", !isApp);
  for (const button of simulator.querySelectorAll("[data-mode]")) {
    button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  }
  for (const section of pages) {
    section.hidden = (!isApp && section.dataset.screen !== name) || (section.id === "receipt" && !confirmed);
  }

  for (const link of simulator.querySelectorAll("a[data-go]")) link.href = route(mode, link.dataset.go);
  screens.tabIndex = isApp ? 0 : -1;
  markPage(name);
  const target = pages.find(section => section.dataset.screen === name);
  if (isApp) screens.scrollTop = target.offsetTop;
  else {
    screens.scrollTop = 0;
    byId("device").scrollTop = 0;
  }
  if (focus) target.querySelector("h2").focus({preventScroll:true});
}

function navigate(format, name, focus = true) {
  const url = route(format, name);
  if (url.href !== location.href) history.pushState(null, "", url);
  render(format, name, focus);
}

function restore() {
  const url = new URL(location.href);
  const format = url.searchParams.get("vue") === "site" ? "site" : "app";
  if (inline && url.hash !== "#simulateur" && page) return;
  const name = inline ? url.searchParams.get("ecran") : url.hash.slice(1);
  const allowed = pages.some(section => section.dataset.screen === name) && (name !== "confirmation" || confirmed);
  render(format, allowed ? name : "boutique");
  if (name && !allowed && (!inline || url.hash === "#simulateur")) history.replaceState(null, "", route(format, page));
}

simulator.querySelector(".preview").addEventListener("click", event => {
  const button = event.target.closest("[data-mode], [data-go]");
  if (!button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (button.dataset.mode) navigate(button.dataset.mode, page, false);
  else navigate(mode, button.dataset.go);
});

// Native touch, wheel and keyboard scrolling select the most visible phone screen.
screens.addEventListener("scroll", () => {
  if (mode !== "app") return;
  const middle = screens.scrollTop + screens.clientHeight / 2;
  const visible = pages.find(section => !section.hidden && middle >= section.offsetTop && middle < section.offsetTop + section.offsetHeight);
  if (visible && visible.dataset.screen !== page) {
    markPage(visible.dataset.screen);
    history.replaceState(null, "", route(mode, page));
  }
}, {passive:true});

function resetConfirmation() {
  confirmed = false;
  byId("receipt").hidden = true;
}
byId("catalog").addEventListener("change", () => {resetConfirmation();updateSummary();});
byId("slot").addEventListener("change", resetConfirmation);
function updatePickupMode() {
  const withSlot = service.value === "slot";
  byId("slot-choice").hidden = !withSlot;
  byId("free-hours").hidden = withSlot;
  byId("reserve").textContent = withSlot ? "Choisir mon créneau" : "Réserver en retrait libre";
}
service.addEventListener("change", () => {
  updatePickupMode();
  resetConfirmation();
  navigate(mode, "retrait", false);
});
byId("collect").addEventListener("submit", event => {
  event.preventDefault();
  confirmed = true;
  byId("pickup").textContent = "Chez " + shop + " · " + (service.value === "slot" ? byId("slot").value : "Retrait libre de 10 h à 19 h") + ".";
  navigate(mode, "confirmation");
});
byId("restart").addEventListener("click", () => {resetConfirmation();navigate(mode,"boutique");});
const enlarge = simulator.querySelector(".expand-web");
enlarge.addEventListener("click", () => {
  const full = byId("atelier").classList.toggle("web-enlarged");
  enlarge.setAttribute("aria-pressed", String(full));
  enlarge.querySelector("span").textContent = full ? "Voir le MacBook" : "Agrandir le site";
});
const project = document.getElementById("project");
if (project) {
  project.addEventListener("change", () => {if (project.value === "montures") location.href = "opticiens.html";});
  window.addEventListener("pageshow", () => {project.value = "animalerie";});
}
window.addEventListener("pageshow", restore);
window.addEventListener("popstate", restore);
updatePickupMode();
updateSummary();
restore();

};
window.ShalliesSimulator.mount(document.querySelector("[data-simulator]"));

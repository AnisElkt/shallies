// Shared by the standalone simulator and the React landing page.
window.ShalliesSimulator = window.ShalliesSimulator || {};
window.ShalliesSimulator.draw = function drawSimulator(container) {
  function icon(path, className = "") {
    return '<svg class="' + className + '" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' + path + '"/></svg>';
  }
  const glyph = {
    home: icon("M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"),
    bag: icon("M4 8h16l1 13H3z M9 9V6a3 3 0 0 1 6 0v3"),
    calendar: icon("M4 5h16v16H4z M8 3v4m8-4v4M4 10h16 M8 15l3 3 5-6"),
    wifi: icon("M2 8a17 17 0 0 1 20 0 M5.5 12a11 11 0 0 1 13 0 M9 16a5 5 0 0 1 6 0 M12 20h.01"),
    signal: '<svg aria-hidden="true" viewBox="0 0 20 15" fill="currentColor"><rect x="1" y="10" width="3" height="4" rx=".7"/><rect x="6" y="7" width="3" height="7" rx=".7"/><rect x="11" y="4" width="3" height="10" rx=".7"/><rect x="16" y="1" width="3" height="13" rx=".7"/></svg>',
    battery: '<svg aria-hidden="true" viewBox="0 0 24 13" fill="none"><rect x="1" y="2" width="19" height="9" rx="2" stroke="currentColor"/><rect x="3" y="4" width="15" height="5" rx=".8" fill="currentColor"/><path d="M22 5v3" stroke="currentColor" stroke-width="2"/></svg>',
    lock: icon("M6 10h12v10H6z M8 10V7a4 4 0 0 1 8 0v3"),
    mobile: icon("M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M10 5h4 M11 19h2"),
    desktop: icon("M4 4h16v13H4z M2 20h20"),
    expand: icon("M4 10V4h6 M20 14v6h-6 M4 4l6 6 M20 20l-6-6")
  };
  container.innerHTML = `
<div class="workbench">
      <aside class="brief"><h2>Le projet de Camille</h2><blockquote>« Je voudrais que mes clients puissent réserver leurs croquettes en ligne et les récupérer en sortant du travail. »</blockquote><p class="credit">Camille · Gérante d’animalerie</p>
        <div class="pickup-mode"><label for="service">Tester le mode de retrait</label>
          <select id="service"><option value="slot">Sur créneau</option><option value="free">Pendant les heures d’ouverture</option></select>
        </div>
      </aside>
      <section class="preview" aria-labelledby="preview-store">
        <div class="preview-bar">
          <strong id="preview-store">Maison Miette</strong>
          <div class="format-switch" role="group" aria-label="Format de la maquette">
            <button type="button" data-mode="app" aria-pressed="true">${glyph.mobile} iPhone</button>
            <button type="button" data-mode="site" aria-pressed="false">${glyph.desktop} MacBook</button>
          </div>
        </div>
        <div class="atelier app-mode" id="atelier">
          <div class="device-shell">
          <div class="device-display">
            <div class="phone-status" aria-hidden="true"><b>9:41</b><i class="island"></i><span>${glyph.signal}${glyph.wifi}${glyph.battery}</span></div>
            <div class="mac-menu" aria-hidden="true"><b>Safari</b><span>Fichier</span><span>Édition</span><span>Présentation</span><i></i>${glyph.wifi}${glyph.battery}<b>09:41</b></div>
            <div class="retail" id="device">
              <div class="safari" aria-hidden="true"><i></i><i></i><i></i><span class="address">${glyph.lock}<span>maison-miette.example</span></span></div>
            <div class="shop-head"><span class="shop-brand">Maison Miette</span><span class="category">Animalerie de quartier</span></div>
            <nav class="web-nav" aria-label="Navigation dans le site marchand">
              <a href="?vue=site#boutique" data-go="boutique">Boutique</a>
              <a href="?vue=site#produit" data-go="produit">Fiche produit</a>
              <a href="?vue=site#retrait" data-go="retrait">Retrait</a>
            </nav>
            <div class="screens" id="screens" tabindex="0" role="region" aria-label="Écrans de la maquette">
              <section class="shop-screen welcome" data-screen="boutique" aria-labelledby="welcome-title">
                <img src="assets/croquettes-miette.webp" alt="Sachet de croquettes Miette et coupelle en terre cuite">
                <div class="welcome-copy">
                  <p class="small-caps">La boutique</p><h2 id="welcome-title" tabindex="-1">Le garde-manger<br>des chats.</h2>
                  <p>Croquettes à la volaille, à retirer chez votre commerçant.</p>
                  <a class="shop-button" href="?vue=site#produit" data-go="produit">Découvrir les croquettes</a>
                </div>
              </section>
              <section class="shop-screen detail-screen" id="catalog" data-screen="produit" aria-labelledby="product-title">
                <img class="detail-photo" src="assets/croquettes-miette.webp" alt="">
                <div class="screen-copy">
                  <p class="small-caps">Fiche produit</p><h2 tabindex="-1" id="product-title">Les croquettes du quotidien.</h2>
                  <p class="descriptor">Chat adulte · Recette à la volaille</p>
                  <fieldset><legend>Sachets de 1,5 kg</legend><label class="size"><input type="radio" name="size" value="1" checked><span>1 sachet</span></label><label class="size"><input type="radio" name="size" value="2"><span>2 sachets</span></label></fieldset>
                  <p class="availability">Disponible au retrait</p><a class="shop-button" id="reserve" href="?vue=site#retrait" data-go="retrait">Choisir mon créneau</a>
                </div>
              </section>
              <section class="shop-screen order-screen" data-screen="retrait" aria-labelledby="collect-title">
                <form id="collect" class="screen-copy">
                  <p class="small-caps">Retrait en magasin</p><h2 tabindex="-1" id="collect-title">Votre retrait.</h2>
                  <p class="order-summary"></p>
                  <div id="slot-choice"><label for="slot">Créneau de retrait</label><select id="slot"><option>16 h – 17 h</option><option>17 h – 18 h</option><option>18 h – 19 h</option></select></div>
                  <p id="free-hours" hidden>Retrait libre de 10 h à 19 h.</p><button class="shop-button" type="submit">Confirmer le retrait</button>
                  <a class="text-btn" id="back" href="?vue=site#produit" data-go="produit">Retour au produit</a>
                </form>
              </section>
              <section class="shop-screen order-screen" id="receipt" data-screen="confirmation" aria-labelledby="receipt-title" hidden>
                <div class="screen-copy"><p class="small-caps">Réservation simulée</p><h2 tabindex="-1" id="receipt-title">C’est réservé.</h2><p class="order-summary"></p><p id="pickup"></p><button type="button" class="shop-button" id="restart">Rejouer le parcours</button></div>
              </section>
            </div>
            <nav class="app-steps" aria-label="Onglets de l’application">
              <button data-go="boutique">${glyph.home}Boutique</button><button data-go="produit">${glyph.bag}Produit</button><button data-go="retrait">${glyph.calendar}Retrait</button>
            </nav>
            <div class="home-safe" aria-hidden="true"><i></i></div>
            </div>
            <div class="mac-dock" aria-hidden="true"><span class="finder"><svg viewBox="0 0 28 28"><path d="M7 10v3m13-3v3m-14 3q8 6 16-1M15 4l-3 10h3v7"/></svg></span><span class="safari-icon">◈</span><span class="mail">✉</span><span class="date-icon"><b>MAR.</b>12</span><span class="notes"></span><i></i><span class="trash">${icon("M5 6h14m-12 0 1 14h8l1-14 M9 5V3h6v2 M10 9v8m4-8v8")}</span></div>
          </div><div class="mac-base" aria-hidden="true"></div></div>
          <div class="device-caption"><span class="gesture-tip">Défilez dans l’écran</span><span class="web-tip">Safari · Bureau macOS</span><button type="button" class="expand-web" aria-pressed="false">${glyph.expand}<span>Agrandir le site</span></button></div>
        </div>
      </section>
    </div>
`;

};

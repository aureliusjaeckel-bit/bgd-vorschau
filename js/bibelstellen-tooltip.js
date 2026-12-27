/* ==========================================================================
   BIBELSTELLEN-TOOLTIP.JS
   
   Gehört zu glaubensbekenntnis.html. Macht jede einzelne Bibelstellen-Angabe
   (z.B. "Hebräer 13,8") interaktiv:
   - Beim Überfahren mit der Maus (oder per Tastatur fokussieren) erscheint
     ein kleiner Hinweis-Kasten.
   - Bei einem Klick öffnet sich ein KLEINES FENSTER (Modal) DIREKT AUF
     UNSERER EIGENEN SEITE mit dem Bibelvers-Text.
   
   WICHTIG ZU WISSEN: Wir speichern hier absichtlich KEINE fertigen
   Bibeltexte (Schlachter 2000 ist urheberrechtlich geschützt und darf nicht
   einfach kopiert werden). Stattdessen liegt in data/bibelverse.json für
   jede vorkommende Bibelstelle ein leerer Eintrag bereit – DU trägst dort
   den Text ein, den du zeigen möchtest. Diese Datei bearbeitest du genau
   wie data/predigten.json: mit einem normalen Text-Editor in VS Code.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {

  var referenzen = document.querySelectorAll(".bibelstelle-ref");
  if (referenzen.length === 0) return; // Seite hat keine Bibelstellen -> nichts zu tun

  var bibelverse = {}; // wird gleich aus data/bibelverse.json befüllt

  fetch("data/bibelverse.json")
    .then(function (antwort) { return antwort.json(); })
    .then(function (daten) { bibelverse = daten; })
    .catch(function (fehler) {
      console.error("data/bibelverse.json konnte nicht geladen werden.", fehler);
    });

  // -------------------------------------------------------------
  // Kleiner Hover-Hinweis (Tooltip), folgt der Maus
  // -------------------------------------------------------------
  var tooltip = document.createElement("div");
  tooltip.className = "bibel-tooltip";
  document.body.appendChild(tooltip);

  referenzen.forEach(function (element) {
    element.addEventListener("mouseenter", function (event) {
      tooltipAnzeigen(event);
    });
    element.addEventListener("mousemove", tooltipPositionieren);
    element.addEventListener("mouseleave", tooltipVerstecken);

    element.addEventListener("focus", function () {
      var rechteck = element.getBoundingClientRect();
      tooltip.innerHTML = "<strong>" + element.dataset.ref + "</strong><br>Klicken oder Enter für den Vers";
      tooltip.style.left = rechteck.left + "px";
      tooltip.style.top = (rechteck.bottom + 8) + "px";
      tooltip.classList.add("sichtbar");
    });
    element.addEventListener("blur", tooltipVerstecken);

    element.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        fensterOeffnen(element.dataset.ref);
      }
    });

    element.addEventListener("click", function () {
      fensterOeffnen(element.dataset.ref);
    });
  });

  function tooltipAnzeigen(event) {
    tooltip.innerHTML =
      "<strong>" + event.target.dataset.ref + "</strong><br>Klicken für den Vers-Text";
    tooltipPositionieren(event);
    tooltip.classList.add("sichtbar");
  }

  function tooltipPositionieren(event) {
    var offset = 14;
    var tooltipBreite = 260;
    var x = event.clientX + offset;
    var y = event.clientY + offset;
    if (x + tooltipBreite > window.innerWidth) {
      x = event.clientX - tooltipBreite - offset;
    }
    tooltip.style.left = x + "px";
    tooltip.style.top = y + "px";
  }

  function tooltipVerstecken() {
    tooltip.classList.remove("sichtbar");
  }

  // -------------------------------------------------------------
  // Das kleine Fenster (Modal) mit dem Vers-Text
  // -------------------------------------------------------------

  // Grundgerüst des Fensters einmalig erzeugen und (unsichtbar) an die
  // Seite anhängen. Beim Öffnen füllen wir nur noch Titel + Text.
  var overlay = document.createElement("div");
  overlay.className = "bibel-modal-overlay";
  overlay.innerHTML =
    '<div class="bibel-modal-fenster" role="dialog" aria-modal="true">' +
    '  <button type="button" class="bibel-modal-schliessen" aria-label="Fenster schließen">&times;</button>' +
    '  <h3 class="bibel-modal-titel"></h3>' +
    '  <p class="bibel-modal-uebersetzung">Schlachter 2000</p>' +
    '  <div class="bibel-modal-text"></div>' +
    "</div>";
  document.body.appendChild(overlay);

  var modalTitel = overlay.querySelector(".bibel-modal-titel");
  var modalText = overlay.querySelector(".bibel-modal-text");
  var schliessenButton = overlay.querySelector(".bibel-modal-schliessen");

  function fensterOeffnen(referenz) {
    modalTitel.textContent = referenz;

    var text = bibelverse[referenz];
    if (text && text.trim() !== "") {
      modalText.textContent = text;
      modalText.classList.remove("bibel-modal-platzhalter");
    } else {
      modalText.textContent =
        "Für diese Stelle ist noch kein Text hinterlegt. Trage ihn in " +
        "data/bibelverse.json unter dem Schlüssel „" + referenz + "“ ein.";
      modalText.classList.add("bibel-modal-platzhalter");
    }

    overlay.classList.add("sichtbar");
    schliessenButton.focus();
  }

  function fensterSchliessen() {
    overlay.classList.remove("sichtbar");
  }

  schliessenButton.addEventListener("click", fensterSchliessen);

  // Klick auf den dunklen Hintergrund (außerhalb des Fensters) schließt es auch
  overlay.addEventListener("click", function (event) {
    if (event.target === overlay) fensterSchliessen();
  });

  // Escape-Taste schließt das Fenster
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") fensterSchliessen();
  });

});

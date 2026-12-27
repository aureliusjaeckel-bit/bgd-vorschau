/* ==========================================================================
   SCRIPT.JS – Steuert das mobile Menü (Hamburger-Button)
   
   Diese Datei wird von jeder HTML-Seite ganz unten eingebunden
   (<script src="js/script.js"></script>).
   ========================================================================== */

// Warten, bis die komplette HTML-Seite geladen ist, bevor wir auf
// Elemente zugreifen – sonst könnten sie noch nicht existieren.
document.addEventListener("DOMContentLoaded", function () {

  // Den Button (☰) und das Navigations-Menü im HTML suchen
  var menuButton = document.querySelector(".menu-toggle");
  var navigation = document.querySelector(".hauptnavigation");

  // Falls beide Elemente auf der Seite vorhanden sind:
  if (menuButton && navigation) {
    // Bei Klick auf den Button die Klasse "offen" an- und ausschalten.
    // Das CSS (siehe style.css, Abschnitt 10) sorgt dafür, dass das
    // Menü bei vorhandener Klasse "offen" sichtbar wird.
    menuButton.addEventListener("click", function () {
      navigation.classList.toggle("offen");

      // Für Barrierefreiheit: dem Button mitteilen, ob das Menü offen ist
      var istOffen = navigation.classList.contains("offen");
      menuButton.setAttribute("aria-expanded", istOffen);
    });
  }
});

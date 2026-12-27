/* ==========================================================================
   TERMINE.JS – Kalender erst nach Klick laden (Datenschutz)

   Das ChurchTools-Iframe bekommt seine echte Adresse absichtlich nicht über
   "src", sondern über "data-src" (siehe termine.html). Dadurch baut der
   Browser beim Seitenaufruf noch KEINE Verbindung zu ChurchTools auf.
   Erst ein Klick auf den Button setzt "src" und lädt den Kalender.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {

  var button = document.getElementById("kalender-toggle");
  var wrapper = document.getElementById("kalender-wrapper");
  var text = button ? button.querySelector(".kalender-toggle-text") : null;

  if (!button || !wrapper || !text) {
    return;
  }

  var iframe = wrapper.querySelector("iframe");

  button.addEventListener("click", function () {
    var istOffen = button.getAttribute("aria-expanded") === "true";

    if (!istOffen) {
      // Erst beim ersten Aufklappen die eigentliche Kalender-Adresse laden
      if (iframe && !iframe.src) {
        iframe.src = iframe.dataset.src;
      }
      wrapper.hidden = false;
      button.setAttribute("aria-expanded", "true");
      text.textContent = "ChurchTools Kalender einklappen";
    } else {
      wrapper.hidden = true;
      button.setAttribute("aria-expanded", "false");
      text.textContent = "ChurchTools Kalender aufklappen";
    }
  });
});

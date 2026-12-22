// Vult de gegevens van de eerstvolgende bijeenkomst vanuit agenda.json.
// Alleen datum, titel, spreker, omschrijving, aankondiging en 'Daarna' zijn dynamisch;
// programma, tijden en locatie staan vast in index.html.
// Zonder JavaScript (of als agenda.json niet laadt) blijft de HTML in index.html staan.
(function () {
  "use strict";

  var GEEN_OMSCHRIJVING = "Het programma voor deze bijeenkomst volgt nog.";

  // Vandaag in Nederlandse tijd, als "JJJJ-MM-DD". Een bijeenkomst blijft de hele dag zichtbaar.
  function vandaag() {
    return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Amsterdam" });
  }

  function formatteer(iso, opties) {
    opties.timeZone = "UTC";
    return new Date(iso + "T12:00:00Z").toLocaleDateString("nl-NL", opties);
  }

  function langeDatum(iso) {
    var t = formatteer(iso, { weekday: "long", day: "numeric", month: "long" });
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  function korteDatum(iso) {
    return formatteer(iso, { day: "numeric", month: "long" });
  }

  function $(id) {
    return document.getElementById(id);
  }

  function vul(agenda) {
    var lijst = (agenda.bijeenkomsten || [])
      .filter(function (b) { return b && b.datum; })
      .sort(function (a, b) { return a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : 0; });

    var nu = vandaag();
    var i = lijst.findIndex(function (b) { return b.datum >= nu; });
    if (i === -1) return; // Agenda is leeg of verlopen: laat de HTML staan.

    var b = lijst[i];
    var daarna = lijst[i + 1];
    var el;

    if ((el = $("hero-volgende"))) el.textContent = "Volgende bijeenkomst: " + korteDatum(b.datum);

    if ((el = $("bijeenkomst-datum"))) el.textContent = langeDatum(b.datum) + (b.titel ? " · " + b.titel : "");

    if ((el = $("bijeenkomst-spreker"))) {
      el.textContent = b.spreker ? "Spreker: " + b.spreker : "";
      el.hidden = !b.spreker;
    }

    if ((el = $("bijeenkomst-omschrijving"))) el.textContent = b.omschrijving || GEEN_OMSCHRIJVING;

    if ((el = $("bijeenkomst-bericht"))) {
      if (b.bericht) el.querySelector("a").href = b.bericht;
      el.hidden = !b.bericht;
    }

    if ((el = $("bijeenkomst-daarna"))) {
      if (daarna) {
        el.textContent = "";
        var s = document.createElement("strong");
        s.textContent = langeDatum(daarna.datum);
        el.appendChild(s);
        el.appendChild(document.createTextNode(" · " + (daarna.titel || daarna.spreker || "Maandelijkse bijeenkomst")));
      }
      el.hidden = !daarna;
    }
  }

  fetch("agenda.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(vul)
    .catch(function (e) { console.warn("Agenda kon niet worden geladen:", e); });
})();

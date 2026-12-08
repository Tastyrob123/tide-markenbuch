/* Markenbuch · Rückweg «Auswahl senden» (Tasty Studios, 07.12.2026, Robert: «den Rückweg einmal bauen»).
   Schickt die Auswahl des Hauses (Farben, eigene Farben, Logo, Schrift, Bilder, Anmerkungen, Wünsche, Kontakt,
   hochgeladene Dateien) als eine Datei an den kostenlosen Nachrichten-Kanal des Buchs (ntfy.sh, derselbe wie beim Besuchs-Melder).
   Roberts Mac holt sie alle zwei Minuten ab (~/Dienste/_Melder/auswahl.py über alle.py), legt sie in
   ~/Desktop/Website-Projekte/_Markenbuch-Erstkontakt/eingang/ ab und schickt eine Mail.
   Einbau: <script src="auswahl-senden.js" data-kanal="<kanal des besuch.js>" data-key="<speicher-präfix>:" data-marke="<Name>"></script>
   vor erstkontakt.js. Ohne data-kanal bleibt alles wie vorher (nur im Browser gespeichert). */
(function () {
  var me = document.currentScript;
  var att = function (n, d) { return (me && me.getAttribute(n)) || d; };
  var KANAL = att('data-kanal', ''), PRE = att('data-key', 'markenbuch:'), MARKE = att('data-marke', document.title);
  if (!KANAL) return;
  var LS = window.TS_SICHER ? TS_SICHER.speicher(PRE) : null;
  var lies = function (k) { try { return JSON.parse((LS && LS.getItem(PRE + k)) || 'null'); } catch (e) { return null; } };
  var ich = function () { try { return localStorage.getItem('tasty-ich') === '1'; } catch (e) { return false; } };   // Roberts Geräte: Mail mit «Probe:»
  var zufall = function () { return Math.random().toString(36).slice(2, 10); };

  window.MB_SENDEN = function (S, fertig) {
    var M = lies('atelier') || {};
    var id = zufall();
    var daten = {
      art: 'auswahl', id: id, marke: MARKE, seite: location.origin + location.pathname,
      zeit: new Date().toISOString(), probe: (/[?&](probe|ich)\b/.test(location.search) || ich()) ? 1 : 0,
      stand: S, schriften: M.schriften || {}, proben: M.proben || []
    };
    var kopf = { art: 'auswahl', id: id };
    var fertigEinmal = function (ok) { if (fertig) { var f = fertig; fertig = null; f(ok); } };
    var uhr = setTimeout(function () { fertigEinmal(false); }, 30000);
    try {
      fetch('https://ntfy.sh/' + KANAL, {
        method: 'PUT', mode: 'cors', body: JSON.stringify(daten),
        headers: { 'Filename': 'auswahl-' + id + '.json', 'X-Message': JSON.stringify(kopf) }
      }).then(function (r) { clearTimeout(uhr); fertigEinmal(r.ok); }, function () { clearTimeout(uhr); fertigEinmal(false); });
    } catch (e) { clearTimeout(uhr); fertigEinmal(false); }
  };
})();

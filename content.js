"use strict";
// Willkommensnachrichten für die Kanäle. Texte hier ändern, dann /setup erneut ausführen: der Bot bearbeitet die Nachrichten.

const GOLD = 0xc9a24d;

module.exports = {
  GOLD,

  layout: [
    { cat: "WILLKOMMEN", channels: [
      { key: "regeln", name: "regeln", readonly: true },
      { key: "ankuendigungen", name: "ankündigungen", readonly: true },
    ]},
    { cat: "SHOP", channels: [
      { key: "duefte", name: "düfte", readonly: true },
      { key: "preise", name: "preise-und-versand", readonly: true },
      { key: "berater", name: "duft-berater" },
    ]},
    { cat: "BESTELLUNG", channels: [
      { key: "start", name: "bestellung-starten", readonly: true },
    ]},
    { cat: "COMMUNITY", channels: [
      { key: "fragen", name: "fragen" },
      { key: "bewertungen", name: "bewertungen" },
    ]},
    { cat: "INTERN", private: true, channels: [
      { key: "bestellungen", name: "bestellungen" },
      { key: "chats", name: "chats" },
      { key: "logs", name: "logs" },
    ]},
  ],
  TICKET_CATEGORY: "TICKETS",

  regeln: () => ({
    title: "Regeln",
    description: [
      "**1. Respekt.** Sei freundlich zu allen. Beleidigungen und Streit haben hier keinen Platz.",
      "**2. Kein Spam.** Keine Werbung, keine fremden Links und keine Kettennachrichten.",
      "**3. Keine Zugangsdaten.** Schreib nie Passwörter oder Zahlungsdaten in öffentliche Kanäle. Deine Adresse nennst du nur in deinem privaten Bestell-Ticket.",
      "**4. Bestellen nur per Ticket.** Wer dir privat Düfte verkaufen will oder dich per DM nach Geld fragt, gehört nicht zum Team. Melde das bitte.",
      "**5. Das Team entscheidet.** Wenn du mit einer Entscheidung nicht einverstanden bist, frag in #fragen oder im Ticket.",
    ].join("\n\n"),
  }),

  ankuendigungen: (shop) => ({
    title: `Willkommen bei ${shop}!`,
    description: [
      `Hier gibt es kleine Abfüllungen (Decants) aus Originalflakons, damit du Düfte testen kannst, ohne gleich einen ganzen Flakon zu kaufen.`,
      "",
      "**So geht es los:**",
      "• In **#düfte** findest du alle Düfte mit Noten, Preis und Bestand.",
      "• Du weißt nicht, was zu dir passt? Frag den Berater in **#duft-berater**.",
      "• Bestellen kannst du in **#bestellung-starten**. Für jede Bestellung gibt es ein eigenes, privates Ticket.",
      "",
      "Neuigkeiten, neue Düfte und wieder verfügbare Größen kündigen wir hier an.",
    ].join("\n"),
  }),

  preise: (eng, getPrice) => {
    const cats = ["me", "de", "ni"].map(c => `**${eng.CATS[c]}:** ab ${eng.eur(eng.PRICES[c][3])}`).join("\n");
    return {
      title: "Preise und Versand",
      description: [
        "Aktuell gibt es **nur 3 ml**. Weitere Größen kommen später.",
        "",
        cats,
        "",
        "Der genaue Preis jedes Dufts steht in **#düfte**. Er kann vom Richtpreis der Kategorie abweichen.",
        "",
        `**Versand:** ${eng.eur(eng.SHIP)}, ab ${eng.eur(eng.FREE_FROM)} Bestellwert kostenlos.`,
        "**Lieferland:** aktuell nur Deutschland.",
        "Parfum gilt beim Versand als brennbar, deshalb nutzen wir einen passenden Versandweg.",
        "**Zahlung und Lieferzeit** besprichst du im Ticket mit dem Besitzer.",
      ].join("\n"),
    };
  },

  berater: () => ({
    title: "Duft-Berater",
    description: [
      "Schreib einfach los. Der Berater antwortet nach festen Regeln und ist **keine echte KI**.",
      "",
      "**Beispiele:**",
      "• „Was Süßes für den Winter unter 5 €“",
      "• „Was riecht frisch für das Büro?“",
      "• „Welche Noten hat Oajan?“",
      "• „Was ist günstiger, Khamrah oder Liquid Brun?“",
      "",
      "Unter jeder Antwort gibt es Knöpfe mit passenden nächsten Fragen. Bei Fragen, die er nicht versteht, hilft dir das Team in **#fragen**.",
    ].join("\n"),
  }),

  start: (open) => ({
    title: "Bestellung starten",
    description: [
      "Für jede Bestellung gibt es ein **eigenes, privates Ticket**, das nur du und das Team sehen.",
      "",
      "**So geht es:**",
      "1. Klick auf **Bestellung starten** (oder auf **Bestellen** bei einem Duft in #düfte).",
      "2. Schreib, welche Düfte du möchtest. Alle Düfte gibt es aktuell in 3 ml.",
      "3. Im Ticket klärt der Besitzer mit dir Adresse (nur Deutschland), Zahlung und Versand.",
      "",
      `Versand: ${"3,99 €"}, ab 20 € kostenlos.`,
      open ? "" : "\n**Bestellungen sind noch nicht freigeschaltet.** Sobald es losgeht, steht das hier.",
      "Bitte schicke keine Passwörter.",
    ].join("\n"),
  }),

  fragen: () => ({
    title: "Fragen",
    description: "Stell hier alle Fragen zu Düften, Größen, Versand oder Bestellungen. Das Team antwortet, sobald jemand Zeit hat. Für einen schnellen Duft-Tipp ist **#duft-berater** da.",
  }),

  bewertungen: () => ({
    title: "Bewertungen",
    description: "Hast du schon bestellt? Schreib hier kurz, wie dir der Duft gefallen hat und wie die Bestellung lief. Ehrliche Meinungen helfen allen. Bitte keine Adressen oder Bestellnummern posten.",
  }),

  bestellungen: () => ({
    title: "Bestellungen (nur Team)",
    description: "Hier erscheint jede neue Bestellung mit Link zum Ticket. Die Bestell-Tickets liegen in der Kategorie **TICKETS**.",
  }),

  chats: () => ({
    title: "Chats (nur Team)",
    description: "Reserviert für später: Chats von der Website sollen hier erscheinen.",
  }),

  logs: () => ({
    title: "Logs (nur Team)",
    description: "Der Bot protokolliert hier Tickets, Bestandsänderungen und Preisänderungen.",
  }),
};

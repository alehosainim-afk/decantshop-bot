"use strict";
const fs = require("fs");
const path = require("path");
const {
  Client, GatewayIntentBits, PermissionFlagsBits: PF, ChannelType, EmbedBuilder, ActionRowBuilder,
  ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle, AttachmentBuilder,
  SlashCommandBuilder, Events, MessageFlags,
} = require("discord.js");
const makeEngine = require("./engine");
const content = require("./content");
const { Store } = require("./store");

const TOKEN = process.env.DISCORD_BOT_TOKEN;
const ORDERS_OPEN = () => String(process.env.ORDERS_OPEN || "").toLowerCase() === "true";
const SHOP = "Chroto Frags";
const ASSETS = __dirname;
const EPH = MessageFlags.Ephemeral;
const COLOR = { me: 0xc9a24d, de: 0x6b8fb5, ni: 0x9a6bb5 };
const TOPIC = "chroto-order";

const store = new Store();
const base = makeEngine({});            // nur für Daten (Düfte, Kategorien)
const P = base.P;
const scentById = id => P.find(p => p.id === +id);

/* ---------- Preise und Bestand ---------- */
const stockOf = p => store.state.stock[p.id] ?? 0;
const priceOf = p => store.state.prices[p.id] ?? base.PRICES[p.cat][3];
const price3 = (p, s) => (s === 3 && store.state.prices[p.id] != null) ? store.state.prices[p.id] : base.PRICES[p.cat][s];
const eur = base.eur;
const fullName = p => `${p.brand} ${p.name}`;

/* ---------- Berater: eine Engine pro Nutzer ---------- */
const engines = new Map();
function engineFor(uid) {
  const now = Date.now();
  for (const [k, v] of engines) if (now - v.t > 30 * 60 * 1000) engines.delete(k);
  let e = engines.get(uid);
  if (!e) { e = { eng: makeEngine({ price: price3 }), t: now }; engines.set(uid, e); if (engines.size > 500) engines.delete(engines.keys().next().value); }
  e.t = now;
  return e.eng;
}

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function markSoldOut(text) {
  let out = text;
  for (const p of P) if (stockOf(p) <= 0) out = out.replace(new RegExp(`• (${esc(fullName(p))}|${esc(p.name)})( \\()`, "g"), "• $1 (ausverkauft)$2");
  return out;
}

const OVERRIDES = [
  [/wo bleibt|wo ist (mein|meine)|meine bestellung|bestellstatus|nicht angekommen|noch nicht da|tracking|sendungsverfolgung/,
    "Zu deiner Bestellung schau in dein Ticket in der Kategorie **TICKETS** oder schreib dort. Den Stand und die Sendungsnummer schickt dir der Besitzer im Ticket.", []],
  [/zahl|paypal|uberweis|vorkasse|bezahl|krypto|ltc|bitcoin|klarna|rechnung/,
    "Wie du bezahlst, klärst du im Ticket direkt mit dem Besitzer.", ["cart"]],
  [/konto|account|login|anmeld|registr|passwort/,
    "Ein Konto brauchst du hier nicht. Du bestellst direkt über ein privates Ticket.", ["cart"]],
  [/kontakt|besitzer|inhaber|support|echte person|telefon|nummer|whatsapp|e-?mail|\bmail\b/,
    "Öffne ein Ticket in **🛒┃bestellung-starten** oder schreib in **❓┃fragen**. Der Besitzer und das Team antworten dort.", ["cart"]],
  [/rucksend|ruckgabe|widerruf|umtausch|retoure|erstatt|geld zuruck|kaputt|beschadigt|defekt|ausgelaufen|zerbrochen/,
    "Zu Rückgabe und Widerruf klärt der Besitzer das mit dir im Ticket. Wenn etwas beschädigt ankommt, schick dort bitte ein Foto.", ["cart"]],
  [/wie bestell|wie kauf|bestellvorgang|bestellen|kaufen|warenkorb|in den korb|checkout|zur kasse|\bkasse\b/,
    "So bestellst du: Klick im Kanal eines Dufts auf **Jetzt bestellen** oder in **🛒┃bestellung-starten** auf **Bestellung starten**. Es öffnet sich ein privates Ticket nur für dich und das Team. Dort klärst du Adresse (nur Deutschland), Zahlung und Versand mit dem Besitzer.", ["cart"]],
];

function advise(uid, rawText) {
  const eng = engineFor(uid);
  const t = eng.N(rawText);
  for (const [re, txt, chips] of OVERRIDES) if (re.test(t)) return { text: txt, chips: chips.map(k => [k === "cart" ? "Bestellung starten" : k, k]) };
  const [a, c] = eng.reply(rawText.slice(0, 300));
  return { text: a, chips: c };
}

/* ---------- Embeds / Komponenten ---------- */
function scentEmbed(p, eng = base) {
  const n = stockOf(p), like = eng.likeTxt(p);
  const em = (content.SCENT_CH[p.id] || ["🧴"])[0];
  const lager = n <= 0 ? "❌ Ausverkauft" : n <= 2 ? `⚠️ Nur noch ${n}` : "✅ Auf Lager";
  const moods = p.mood.map(m => `${content.MOOD_EMOJI[m] || ""} ${m}`.trim()).join("  ·  ");
  const seasons = content.SEASON_EMOJI.filter(([k]) => p.season.includes(k)).map(([k, e]) => `${e} ${k}`).join("  ");
  const e = new EmbedBuilder()
    .setTitle(`${em} ${fullName(p)}`).setColor(COLOR[p.cat])
    .setDescription(`${content.CAT_EMOJI[p.cat]} **${eng.CATS[p.cat]}**\n${moods}${like ? `\n\n💭 ${like}` : ""}`)
    .addFields(
      { name: "🌿 Duftnoten", value: `🔝 **Kopf:** ${p.top}\n💗 **Herz:** ${p.heart}\n🪵 **Basis:** ${p.base}` },
      { name: "🕐 Passt zu", value: `${p.time === "Tag" ? "🌞 eher für den Tag" : "🌙 eher für den Abend"}\n${p.use}`, inline: true },
      { name: "🗓️ Saison", value: seasons || p.season, inline: true },
      { name: "​", value: "​", inline: true },
      { name: "💶 Preis", value: `**3 ml · ${eur(priceOf(p))}**`, inline: true },
      { name: "📦 Lager", value: lager, inline: true },
      { name: "🚚 Versand", value: `${eur(base.SHIP)} · ab ${eur(base.FREE_FROM)} gratis`, inline: true },
    )
    .setFooter({ text: "Abfüllung aus dem Originalflakon · aktuell nur 3 ml", ...(fs.existsSync(path.join(ASSETS, "logo.png")) ? { iconURL: "attachment://logo.png" } : {}) });
  if (fs.existsSync(path.join(ASSETS, `f${p.id}.png`))) e.setThumbnail(`attachment://f${p.id}.png`);
  return e;
}
const scentFile = p => [...(fs.existsSync(path.join(ASSETS, `f${p.id}.png`)) ? [new AttachmentBuilder(path.join(ASSETS, `f${p.id}.png`), { name: `f${p.id}.png` })] : []),
  ...(fs.existsSync(path.join(ASSETS, "logo.png")) ? [new AttachmentBuilder(path.join(ASSETS, "logo.png"), { name: "logo.png" })] : [])];
function scentComponents(p, guildId) {
  const n = stockOf(p), g = store.guild(guildId);
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`order|${p.id}`).setStyle(ButtonStyle.Success)
      .setLabel(n > 0 ? "Jetzt bestellen" : "Ausverkauft").setEmoji(n > 0 ? "🛒" : "❌").setDisabled(n <= 0));
  if (g.channels.berater) row.addComponents(new ButtonBuilder().setStyle(ButtonStyle.Link).setLabel("Berater fragen").setEmoji("🧪")
    .setURL(`https://discord.com/channels/${guildId}/${g.channels.berater}`));
  return [row];
}

const LABEL_EMOJI = [[/^duft empfehlen/i, "🧴"], [/^preise?$/i, "💶"], [/^versand/i, "🚚"], [/^alle düfte/i, "📚"], [/noch eine idee/i, "🔄"],
  [/^frisch/i, "🍃"], [/^süß/i, "🍯"], [/^würzig/i, "🌶️"], [/^günstig/i, "💸"], [/^noten/i, "🌿"], [/^preis$/i, "💶"], [/^vergleich/i, "⚖️"],
  [/^nur niche/i, "💎"], [/^nur designer/i, "👔"], [/^nur middle/i, "🕌"], [/^testtipps/i, "💡"], [/^größe/i, "📏"], [/^ähnlich/i, "👃"]];
const decorate = l => { const f = LABEL_EMOJI.find(([re]) => re.test(l)); return f ? `${f[1]} ${l}` : l; };

function chipRows(chips, guildId) {
  const g = store.guild(guildId), btns = [], seen = new Set();
  for (const [label0, key] of chips) {
    if (btns.length >= 10) break;
    const label = decorate(String(label0)).slice(0, 78);
    let b = null, m;
    if ((m = /^go(\d+)$/.exec(key))) {
      const mid = g.messages[`scent:${m[1]}`], cid = g.channels[`scent:${m[1]}`];
      if (mid && cid) b = new ButtonBuilder().setStyle(ButtonStyle.Link).setLabel((/^ansehen/i.test(label0) ? label0 : `${label0} ansehen`).slice(0, 80)).setEmoji("🔎")
        .setURL(`https://discord.com/channels/${guildId}/${cid}/${mid}`);
    } else if (key === "cart") {
      if (g.channels.start) b = new ButtonBuilder().setStyle(ButtonStyle.Link).setLabel(label).setEmoji("🛒")
        .setURL(`https://discord.com/channels/${guildId}/${g.channels.start}`);
    } else if (key === "finder") {
      b = null;
    } else if ((m = /^kauf (.+)$/.exec(key))) {
      const p = P.find(x => x.name.toLowerCase() === m[1].toLowerCase());
      if (p) b = new ButtonBuilder().setCustomId(`order|${p.id}`).setStyle(ButtonStyle.Success).setLabel(stockOf(p) > 0 ? "Bestellen" : "Ausverkauft")
        .setEmoji("🛒").setDisabled(stockOf(p) <= 0);
    } else {
      b = new ButtonBuilder().setCustomId(`adv|${key}`.slice(0, 100)).setStyle(ButtonStyle.Secondary).setLabel(label);
    }
    if (!b) continue;
    const id = b.data.custom_id || b.data.url;
    if (seen.has(id)) continue;
    seen.add(id); btns.push(b);
  }
  const rows = [];
  for (let i = 0; i < btns.length; i += 5) rows.push(new ActionRowBuilder().addComponents(btns.slice(i, i + 5)));
  return rows;
}

/* ---------- Setup ---------- */
const everyoneDeny = (guild, deny) => ({ id: guild.roles.everyone.id, deny });
function overwritesFor(guild, team, kind) {
  const me = guild.members.me.id;
  const bot = { id: me, allow: [PF.ViewChannel, PF.SendMessages, PF.EmbedLinks, PF.AttachFiles, PF.ReadMessageHistory, PF.ManageChannels, PF.ManageMessages] };
  const staff = { id: team.id, allow: [PF.ViewChannel, PF.SendMessages, PF.ReadMessageHistory, PF.ManageMessages, PF.EmbedLinks, PF.AttachFiles] };
  if (kind === "private") return [everyoneDeny(guild, [PF.ViewChannel]), staff, bot];
  if (kind === "readonly") return [{ id: guild.roles.everyone.id, allow: [PF.ViewChannel, PF.ReadMessageHistory], deny: [PF.SendMessages, PF.CreatePublicThreads, PF.CreatePrivateThreads] }, staff, bot];
  return [];
}

async function upsertMessage(guild, channel, key, payload, withFiles) {
  const g = store.guild(guild.id), id = g.messages[key];
  if (id) {
    const m = await channel.messages.fetch(id).catch(() => null);
    if (m) { await m.edit(withFiles ? { ...payload, attachments: [] } : payload); return m; }
  }
  const m = await channel.send(payload);
  g.messages[key] = m.id; store.save();
  return m;
}
const has = f => fs.existsSync(path.join(ASSETS, f));
const infoFiles = banner => [...(has("logo.png") ? [new AttachmentBuilder(path.join(ASSETS, "logo.png"), { name: "logo.png" })] : []),
  ...(banner && has("banner.png") ? [new AttachmentBuilder(path.join(ASSETS, "banner.png"), { name: "banner.png" })] : [])];
const infoEmbed = ({ title, description }, banner) => {
  const e = new EmbedBuilder().setColor(content.GOLD).setTitle(title).setDescription(description);
  if (has("logo.png")) e.setAuthor({ name: SHOP, iconURL: "attachment://logo.png" });
  if (banner && has("banner.png")) e.setImage("attachment://banner.png");
  return e;
};
const infoMsg = (c, banner) => ({ embeds: [infoEmbed(c, banner)], files: infoFiles(banner) });

async function setupGuild(guild, executor) {
  const g = store.guild(guild.id), report = [];
  await guild.roles.fetch(); await guild.channels.fetch();
  let team = guild.roles.cache.get(g.teamRole) || guild.roles.cache.find(r => r.name === "Team");
  if (!team) { team = await guild.roles.create({ name: "Team", color: content.GOLD, reason: "Chroto Frags Setup" }); report.push("Rolle **Team** erstellt"); }
  g.teamRole = team.id;
  if (executor) await executor.roles.add(team).catch(() => report.push("⚠️ Konnte dir die Rolle Team nicht geben (Rolle des Bots muss über Team stehen)"));

  const norm = n => String(n).toLowerCase().replace(/[^a-z0-9äöüß]/g, "");
  const findCat = n => guild.channels.cache.find(c => c.type === ChannelType.GuildCategory && norm(c.name) === norm(n));
  const mkCat = async (name, kind) => {
    const old = findCat(name);
    if (old) { if (old.name !== name) await old.setName(name).catch(() => {}); return old; }
    return guild.channels.create({ name, type: ChannelType.GuildCategory, permissionOverwrites: overwritesFor(guild, team, kind), reason: "Chroto Frags Setup" });
  };

  for (const block of content.layout) {
    const cat = await mkCat(block.cat, block.private ? "private" : "public");
    const specs = block.scents
      ? P.map(p => ({ key: `scent:${p.id}`, name: `${content.SCENT_CH[p.id][0]}┃${content.SCENT_CH[p.id][1]}`, readonly: true }))
      : block.channels;
    for (const ch of specs) {
      let c = guild.channels.cache.get(g.channels[ch.key]) || guild.channels.cache.find(x => x.type === ChannelType.GuildText && norm(x.name) === norm(ch.name) && x.parentId === cat.id);
      if (c && c.name !== ch.name) await c.setName(ch.name).catch(() => {});
      if (!c) {
        c = await guild.channels.create({ name: ch.name, type: ChannelType.GuildText, parent: cat.id,
          permissionOverwrites: block.private ? overwritesFor(guild, team, "private") : ch.readonly ? overwritesFor(guild, team, "readonly") : [], reason: "Chroto Frags Setup" });
        report.push(`Kanal <#${c.id}> erstellt`);
      }
      g.channels[ch.key] = c.id;
    }
  }
  const tcat = await mkCat(content.TICKET_CATEGORY, "private");
  g.channels.tickets = tcat.id;
  store.save();

  const ch = k => guild.channels.cache.get(g.channels[k]);
  const eng = base, open = ORDERS_OPEN();
  await upsertMessage(guild, ch("regeln"), "regeln", infoMsg(content.regeln()), true);
  await upsertMessage(guild, ch("ankuendigungen"), "ankuendigungen", infoMsg(content.ankuendigungen(SHOP), true), true);
  await upsertMessage(guild, ch("preise"), "preise", infoMsg(content.preise(eng)), true);
  await upsertMessage(guild, ch("berater"), "berater", infoMsg(content.berater()), true);
  await upsertMessage(guild, ch("fragen"), "fragen", infoMsg(content.fragen()), true);
  await upsertMessage(guild, ch("bewertungen"), "bewertungen", infoMsg(content.bewertungen()), true);
  await upsertMessage(guild, ch("bestellungen"), "bestellungen", infoMsg(content.bestellungen()), true);
  await upsertMessage(guild, ch("chats"), "chats", infoMsg(content.chats()), true);
  await upsertMessage(guild, ch("logs"), "logs", infoMsg(content.logs()), true);
  await upsertMessage(guild, ch("start"), "start", {
    ...infoMsg(content.start(open)),
    components: [new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("order|0").setStyle(ButtonStyle.Success).setLabel("Bestellung starten").setEmoji("🛒"))],
  }, true);
  for (const p of P) {
    await upsertMessage(guild, ch(`scent:${p.id}`), `scent:${p.id}`, { embeds: [scentEmbed(p)], components: scentComponents(p, guild.id), files: scentFile(p) }, true);
  }
  report.push(`Willkommensnachrichten und ${P.length} Duft-Kanäle mit Karten sind aktuell`);
  return report;
}

async function refreshScent(guild, p) {
  const g = store.guild(guild.id), id = g.messages[`scent:${p.id}`], c = guild.channels.cache.get(g.channels[`scent:${p.id}`]);
  if (!id || !c) return;
  const m = await c.messages.fetch(id).catch(() => null);
  if (m) await m.edit({ embeds: [scentEmbed(p)], components: scentComponents(p, guild.id) }).catch(e => console.error("Aktualisieren:", e.message));
}
async function logTo(guild, text) {
  const c = guild.channels.cache.get(store.guild(guild.id).channels.logs);
  if (c) await c.send({ content: text, allowedMentions: { parse: [] } }).catch(() => {});
}

/* ---------- Tickets ---------- */
const isTeam = (member, guild) => !!member && !!member.roles && member.roles.cache.has(store.guild(guild.id).teamRole);
function parseTopic(topic) {
  if (!topic || !topic.startsWith(TOPIC + "|")) return null;
  const o = {}; topic.split("|").slice(1).forEach(s => { const [k, v] = s.split("="); o[k] = v; });
  return { creator: o.creator, claimer: o.claimer && o.claimer !== "0" ? o.claimer : null, closed: o.closed === "1", n: +o.n || 0 };
}
const topicOf = t => `${TOPIC}|creator=${t.creator}|claimer=${t.claimer || 0}|closed=${t.closed ? 1 : 0}|n=${t.n}`;
const orderNo = n => `CF-${String(n).padStart(4, "0")}`;

function orderModal(id) {
  const p = id ? scentById(id) : null;
  return new ModalBuilder().setCustomId(`orderform|${id || 0}`).setTitle("Bestellung starten").addComponents(
    new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("items").setLabel("Welche Düfte? (jeweils 3 ml)").setStyle(TextInputStyle.Paragraph)
      .setRequired(true).setMaxLength(500).setValue(p ? `1× ${fullName(p)}` : "").setPlaceholder("z. B. 1× Khamrah Qahwa, 2× Liquid Brun")),
    new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId("note").setLabel("Anmerkung (optional)").setStyle(TextInputStyle.Paragraph)
      .setRequired(false).setMaxLength(500)),
  );
}

async function createTicket(interaction) {
  const guild = interaction.guild, g = store.guild(guild.id), uid = interaction.user.id;
  if (!ORDERS_OPEN()) return interaction.reply({ content: "Bestellungen sind noch nicht freigeschaltet. Schau bald wieder vorbei oder frag in **#fragen**.", flags: EPH });
  const tcat = guild.channels.cache.get(g.channels.tickets);
  if (!tcat) return interaction.reply({ content: "Das Ticket-System ist noch nicht eingerichtet. Bitte melde das dem Team.", flags: EPH });
  const sid = +interaction.customId.split("|")[1], p = sid ? scentById(sid) : null;
  if (p && stockOf(p) <= 0) return interaction.reply({ content: `${fullName(p)} ist gerade ausverkauft.`, flags: EPH });
  const open = guild.channels.cache.filter(c => c.parentId === tcat.id && (parseTopic(c.topic) || {}).creator === uid && !(parseTopic(c.topic) || {}).closed);
  if (open.size >= 2) return interaction.reply({ content: `Du hast schon offene Bestellungen: ${open.map(c => `<#${c.id}>`).join(", ")}. Schreib bitte dort.`, flags: EPH });

  await interaction.deferReply({ flags: EPH });
  const items = interaction.fields.getTextInputValue("items").trim();
  const note = interaction.fields.getTextInputValue("note").trim();
  const n = store.nextOrder(), no = orderNo(n);
  const ch = await guild.channels.create({
    name: `bestellung-${String(n).padStart(4, "0")}`, type: ChannelType.GuildText, parent: tcat.id,
    topic: topicOf({ creator: uid, claimer: null, closed: false, n }),
    permissionOverwrites: [
      { id: guild.roles.everyone.id, deny: [PF.ViewChannel] },
      { id: uid, allow: [PF.ViewChannel, PF.SendMessages, PF.ReadMessageHistory, PF.AttachFiles, PF.EmbedLinks] },
      { id: g.teamRole, allow: [PF.ViewChannel, PF.SendMessages, PF.ReadMessageHistory, PF.ManageMessages, PF.AttachFiles, PF.EmbedLinks] },
      { id: guild.members.me.id, allow: [PF.ViewChannel, PF.SendMessages, PF.ReadMessageHistory, PF.ManageChannels, PF.EmbedLinks, PF.ManageMessages] },
    ],
    reason: `Bestellung ${no}`,
  });
  const emb = new EmbedBuilder().setColor(content.GOLD).setTitle(`🧾 Bestellung ${no}`)
    .setDescription(`👋 Hallo <@${uid}>, danke für deine Bestellung! Der Besitzer meldet sich hier bei dir.`)
    .addFields(
      { name: "🧴 Düfte (3 ml)", value: items.slice(0, 1000) },
      ...(note ? [{ name: "📝 Anmerkung", value: note.slice(0, 1000) }] : []),
      ...(p ? [{ name: "💶 Preis laut Karte", value: `${fullName(p)}: ${eur(priceOf(p))} (3 ml)` }] : []),
      { name: "👣 Nächste Schritte", value: `1️⃣ Schreib hier deinen Namen und deine Lieferadresse (nur Deutschland).\n2️⃣ Der Besitzer nennt dir Gesamtpreis und Zahlung.\n3️⃣ Versand ${eur(base.SHIP)}, ab ${eur(base.FREE_FROM)} kostenlos.` },
    ).setFooter({ text: "🔐 Schick keine Passwörter. Adresse und Zahlung nur in diesem Ticket." });
  await ch.send({
    content: `<@${uid}> <@&${g.teamRole}>`, embeds: [emb], allowedMentions: { users: [uid], roles: [g.teamRole] },
    components: [new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("t|claim").setStyle(ButtonStyle.Success).setLabel("Übernehmen").setEmoji("✋"),
      new ButtonBuilder().setCustomId("t|close").setStyle(ButtonStyle.Danger).setLabel("Schließen").setEmoji("🔒"))],
  });
  const bc = guild.channels.cache.get(g.channels.bestellungen);
  if (bc) await bc.send({ embeds: [new EmbedBuilder().setColor(content.GOLD).setTitle(`🛎️ Neue Bestellung ${no}`).setDescription(`<#${ch.id}> von <@${uid}>`).addFields({ name: "🧴 Düfte", value: items.slice(0, 1000) })],
    content: `<@&${g.teamRole}>`, allowedMentions: { roles: [g.teamRole] } }).catch(() => {});
  await logTo(guild, `🎫 ${no} erstellt von ${interaction.user.tag}`);
  return interaction.editReply({ content: `Dein Ticket ist da: <#${ch.id}>` });
}

async function ticketButton(interaction, action) {
  const ch = interaction.channel, guild = interaction.guild, t = parseTopic(ch.topic);
  if (!t) return interaction.reply({ content: "Das ist kein Bestell-Ticket.", flags: EPH });
  const team = isTeam(interaction.member, guild), mine = interaction.user.id === t.creator;
  if (action === "claim") {
    if (!team) return interaction.reply({ content: "Nur das Team kann Bestellungen übernehmen.", flags: EPH });
    if (t.claimer) return interaction.reply({ content: `Schon übernommen von <@${t.claimer}>.`, flags: EPH, allowedMentions: { parse: [] } });
    t.claimer = interaction.user.id; await ch.setTopic(topicOf(t));
    const rows = interaction.message.components.map(r => ActionRowBuilder.from(r));
    rows[0].components[0].setDisabled(true).setLabel("Übernommen");
    await interaction.update({ components: rows });
    return ch.send({ content: `✅ <@${interaction.user.id}> hat die Bestellung übernommen.`, allowedMentions: { parse: [] } });
  }
  if (action === "close") {
    if (!team && !mine) return interaction.reply({ content: "Nur der Ersteller oder das Team kann schließen.", flags: EPH });
    if (t.closed) return interaction.reply({ content: "Wird schon geschlossen.", flags: EPH });
    t.closed = true;
    await ch.setTopic(topicOf(t)).catch(() => {});
    await interaction.reply({ content: "🔒 Das Ticket wird geschlossen und in 5 Sekunden gelöscht." });
    const no = orderNo(t.n);
    // Verlauf als Textdatei im Log-Kanal sichern (nur Team sichtbar), dann Kanal löschen
    try {
      const all = []; let before;
      for (let i = 0; i < 10; i++) {
        const batch = await ch.messages.fetch({ limit: 100, ...(before ? { before } : {}) });
        if (!batch.size) break;
        all.push(...batch.values()); before = batch.last().id;
        if (batch.size < 100) break;
      }
      const text = all.reverse().map(m => `[${new Date(m.createdTimestamp).toISOString().slice(0, 16).replace("T", " ")}] ${m.author.tag}: ${m.content || ""}${m.embeds.length ? ` [${m.embeds.map(e => e.title || "Embed").join(", ")}]` : ""}${m.attachments.size ? ` [Anhang: ${m.attachments.map(x => x.name).join(", ")}]` : ""}`).join("\n");
      const lc = guild.channels.cache.get(store.guild(guild.id).channels.logs);
      if (lc) await lc.send({ content: `🔒 **${no}** geschlossen von ${interaction.user.tag}. Verlauf im Anhang.`, files: [new AttachmentBuilder(Buffer.from(text || "(leer)", "utf8"), { name: `${no}.txt` })], allowedMentions: { parse: [] } });
    } catch (e) { console.error("Verlauf speichern:", e.message); await logTo(guild, `🔒 ${no} geschlossen von ${interaction.user.tag} (Verlauf konnte nicht gespeichert werden)`); }
    return setTimeout(() => ch.delete(`Ticket ${no} geschlossen`).catch(e => console.error("Löschen:", e.message)), 5000);
  }
  if (action === "delete") {
    if (!team) return interaction.reply({ content: "Nur das Team darf löschen.", flags: EPH });
    await interaction.reply({ content: "Der Kanal wird in 5 Sekunden gelöscht." });
    await logTo(guild, `🗑️ ${orderNo(t.n)} gelöscht von ${interaction.user.tag}`);
    setTimeout(() => ch.delete("Ticket gelöscht").catch(() => {}), 5000);
  }
}

/* ---------- Slash-Befehle ---------- */
const choices = P.map(p => ({ name: fullName(p).slice(0, 100), value: String(p.id) }));
const commands = [
  new SlashCommandBuilder().setName("setup").setDescription("Erstellt Kategorien, Kanäle, Nachrichten und Duft-Karten").setDefaultMemberPermissions(PF.Administrator),
  new SlashCommandBuilder().setName("bestand").setDescription("Setzt den Bestand (Anzahl 3-ml-Abfüllungen) eines Dufts")
    .addStringOption(o => o.setName("duft").setDescription("Welcher Duft").setRequired(true).addChoices(...choices))
    .addIntegerOption(o => o.setName("anzahl").setDescription("Wie viele sind da (0 = ausverkauft)").setMinValue(0).setMaxValue(999).setRequired(true))
    .setDefaultMemberPermissions(PF.ManageGuild),
  new SlashCommandBuilder().setName("preis").setDescription("Setzt den Preis (3 ml) eines Dufts")
    .addStringOption(o => o.setName("duft").setDescription("Welcher Duft").setRequired(true).addChoices(...choices))
    .addNumberOption(o => o.setName("euro").setDescription("Preis in Euro, z. B. 3.5").setMinValue(0.5).setMaxValue(500).setRequired(true))
    .setDefaultMemberPermissions(PF.ManageGuild),
  new SlashCommandBuilder().setName("lager").setDescription("Zeigt Bestand und Preise aller Düfte").setDefaultMemberPermissions(PF.ManageGuild),
].map(c => c.toJSON());

async function onCommand(i) {
  if (!i.guild) return i.reply({ content: "Bitte auf dem Server benutzen.", flags: EPH });
  if (i.commandName === "setup") {
    await i.deferReply({ flags: EPH });
    try {
      const r = await setupGuild(i.guild, i.member);
      return i.editReply(`✅ Fertig.\n${r.map(x => `• ${x}`).join("\n")}\n\nTipp: Setz jetzt mit \`/bestand\` den Bestand deiner Düfte, sonst stehen alle auf *ausverkauft*.`);
    } catch (e) {
      console.error(e);
      return i.editReply(`❌ Setup abgebrochen: ${e.message}\nPrüfe, ob der Bot die Rechte *Kanäle verwalten*, *Rollen verwalten*, *Nachrichten senden* und *Links einbetten* hat und seine Rolle weit oben steht.`);
    }
  }
  if (i.commandName === "lager") {
    const lines = P.map(p => `**${fullName(p)}**: ${stockOf(p)} Stück · ${eur(priceOf(p))}`);
    return i.reply({ content: lines.join("\n"), flags: EPH });
  }
  const p = scentById(i.options.getString("duft"));
  if (!p) return i.reply({ content: "Duft nicht gefunden.", flags: EPH });
  if (i.commandName === "bestand") {
    const n = i.options.getInteger("anzahl"); store.state.stock[p.id] = n; store.save();
    await i.reply({ content: `${fullName(p)}: Bestand ist jetzt **${n}**.`, flags: EPH });
    await refreshScent(i.guild, p); return logTo(i.guild, `📦 ${fullName(p)} Bestand = ${n} (von ${i.user.tag})`);
  }
  if (i.commandName === "preis") {
    const v = Math.round(i.options.getNumber("euro") * 100) / 100; store.state.prices[p.id] = v; store.save();
    await i.reply({ content: `${fullName(p)}: Preis (3 ml) ist jetzt **${eur(v)}**.`, flags: EPH });
    await refreshScent(i.guild, p); return logTo(i.guild, `💶 ${fullName(p)} Preis = ${eur(v)} (von ${i.user.tag})`);
  }
}

/* ---------- Berater ---------- */
const cooldown = new Map();
const CAT_BY_NAME = Object.fromEntries(Object.entries(base.CATS).map(([k, v]) => [v, k]));
const emojiOf = p => (content.SCENT_CH[p.id] || ["🧴"])[0];
const stockTag = p => { const n = stockOf(p); return n <= 0 ? "❌ ausverkauft" : n <= 2 ? `⚠️ nur noch ${n}` : "✅ auf Lager"; };
const moodEm = str => str.replace(/frisch|fruchtig|süß|würzig/g, m => `${content.MOOD_EMOJI[m]} ${m}`);
const findScent = str => P.find(p => str.startsWith(fullName(p))) || P.find(p => str.startsWith(p.name));
const TOPIC_EMOJI = [[/ticket/i, "🛒"], [/niche|designer|middle eastern/i, "🏷️"], [/versand|liefer|paket/i, "🚚"], [/preis|kost|€/i, "💶"], [/hält|haltbar|sprüh|anwendung/i, "⏳"],
  [/geschenk/i, "🎁"], [/abfüllung|decant|original/i, "🧴"], [/hallo|hey|hi\b/i, "👋"], [/test|auftragen|sprüh/i, "💡"]];

/** Wandelt die Textantwort der Regeln in eine übersichtliche Karte mit Feldern und Emojis um. */
function prettify(text) {
  const lines = text.split("\n"), embed = new EmbedBuilder().setColor(content.GOLD);
  let files = [];
  const bullets = lines.filter(l => l.startsWith("• "));

  // A) Duft-Steckbrief -> richtige Duft-Karte
  const cp = P.find(p => lines[0].startsWith(fullName(p) + " (")) ;
  if (cp && /^Kopf:/m.test(text)) return { embeds: [scentEmbed(cp)], files: scentFile(cp) };

  // B) Empfehlungen
  const reco = bullets.map(l => /^• (.+?) \(([^)]+)\): (.+?) · (\d+) ml ([\d.,]+ €)$/.exec(l)).filter(Boolean);
  if (reco.length && reco.length === bullets.length) {
    const first = lines.findIndex(l => l.startsWith("• ")), last = lines.length - 1 - [...lines].reverse().findIndex(l => l.startsWith("• "));
    embed.setTitle("💡 Meine Empfehlung").setDescription(lines.slice(0, first).join(" ") || "Das passt zu dir:");
    for (const [, name, cat, why, ml, pr] of reco) {
      const p = findScent(name);
      embed.addFields({ name: `${p ? emojiOf(p) : "🧴"} ${name}`.slice(0, 256),
        value: `${content.CAT_EMOJI[CAT_BY_NAME[cat]] || "🏷️"} ${cat}\n${moodEm(why)}\n💶 **${pr}** (${ml} ml)${p ? ` · ${stockTag(p)}` : ""}`.slice(0, 1024) });
    }
    const tail = lines.slice(last + 1).join(" ").trim();
    if (tail) embed.setFooter({ text: `🔄 ${tail}`.slice(0, 2048) });
    const p0 = findScent(reco[0][1]); if (p0 && has(`f${p0.id}.png`)) { embed.setThumbnail(`attachment://f${p0.id}.png`); files = [new AttachmentBuilder(path.join(ASSETS, `f${p0.id}.png`), { name: `f${p0.id}.png` })]; }
    return { embeds: [embed], files };
  }

  // C) Sortiment / Marke / günstigste
  const list = bullets.map(l => /^• (.+?) \(ab ([\d.,]+ €)\)$/.exec(l) || /^• (.+?): ([\d.,]+ €)$/.exec(l)).filter(Boolean);
  if (list.length && list.length === bullets.length) {
    const groups = []; let cur = { head: null, rows: [] };
    for (const l of lines) {
      if (l.startsWith("• ")) { const m = /^• (.+?)(?: \(ab ([\d.,]+ €)\)|: ([\d.,]+ €))$/.exec(l); const p = findScent(m[1]);
        cur.rows.push(`${p ? emojiOf(p) : "🧴"} **${m[1]}** · ${m[2] ? "ab " : ""}${m[2] || m[3]}${p ? ` · ${stockTag(p)}` : ""}`); }
      else if (l.endsWith(":")) { if (cur.rows.length || cur.head) groups.push(cur); cur = { head: l.slice(0, -1), rows: [] }; }
    }
    groups.push(cur);
    const intro = groups.length === 1 && groups[0].head;
    embed.setTitle(intro ? `🧴 ${groups[0].head}` : "🧴 Unsere Düfte");
    for (const g of groups) if (g.rows.length) embed.addFields({ name: intro ? "Düfte" : `${content.CAT_EMOJI[CAT_BY_NAME[g.head]] || "🧴"} ${g.head || "Düfte"}`, value: g.rows.join("\n").slice(0, 1024) });
    embed.setFooter({ text: "Tipp: Klick unten auf einen Duft für die Karte" });
    return { embeds: [embed], files };
  }

  // D) Preisübersicht
  const rows = lines.map(l => /^(Middle Eastern|Designer|Niche): ([\d.,]+ €)$/.exec(l)).filter(Boolean);
  if (rows.length >= 2) {
    embed.setTitle("💶 Preise").setDescription("🧪 Aktuell gibt es **nur 3 ml**.");
    for (const [, c, pr] of rows) embed.addFields({ name: `${content.CAT_EMOJI[CAT_BY_NAME[c]]} ${c}`, value: `**${pr}**`, inline: true });
    const rest = lines.filter(l => !/^(Middle Eastern|Designer|Niche): /.test(l) && !/^Aktuell gibt es/.test(l)).join(" ");
    if (rest) embed.addFields({ name: "🚚 Versand", value: rest.replace(/^Versand /, "Versand ").slice(0, 1024) });
    return { embeds: [embed], files };
  }

  // E) Vergleich
  const cmp = lines.filter(l => findScent(l) && /\), /.test(l) === false && /\(.+\): .+ab [\d.,]+ €$/.test(l));
  if (cmp.length >= 2) {
    embed.setTitle("⚖️ Vergleich");
    for (const l of cmp) { const m = /^(.+?) \(([^)]+)\): (.+)$/.exec(l), p = findScent(m[1]);
      embed.addFields({ name: `${p ? emojiOf(p) : "🧴"} ${m[1]}`.slice(0, 256), value: `${content.CAT_EMOJI[CAT_BY_NAME[m[2]]] || "🏷️"} ${m[2]}\n${moodEm(m[3])}`.slice(0, 1024), inline: true }); }
    const notes = lines.find(l => l.startsWith("Kopfnoten:")); if (notes) embed.addFields({ name: "🔝 Kopfnoten", value: notes.replace("Kopfnoten: ", "").replace(/ \| /g, "\n").slice(0, 1024) });
    const rest = lines.filter(l => !cmp.includes(l) && l !== notes).join(" "); if (rest) embed.setDescription(`💡 ${rest}`.slice(0, 4000));
    return { embeds: [embed], files };
  }

  // F) Normaler Text mit Themen-Emoji und kurzen Absätzen
  const em = (TOPIC_EMOJI.find(([re]) => re.test(text)) || [0, "💬"])[1];
  const body = lines.join("\n").replace(/(^| )(Middle Eastern|Designer|Niche): /g, (m, sp, c) => `\n\n${content.CAT_EMOJI[CAT_BY_NAME[c]]} **${c}:** `).replace(/([.!?]) (?=[A-ZÄÖÜ])/g, "$1\n\n").trim();
  embed.setDescription(`${em} ${body}`.slice(0, 4000));
  return { embeds: [embed], files };
}

function adviceReply(uid, text, guildId, who) {
  const r = advise(uid, text);
  const pr = prettify(r.text);
  if (who) { const e = pr.embeds[0]; e.setAuthor({ name: `${who} fragt: ${text}`.slice(0, 256) }); }
  return { embeds: pr.embeds, files: pr.files || [], components: chipRows(r.chips, guildId), allowedMentions: { parse: [], repliedUser: false } };
}
async function onMessage(m) {
  if (m.author.bot || !m.guild) return;
  const g = store.guild(m.guild.id);
  if (!g.channels.berater || m.channelId !== g.channels.berater || !m.content.trim()) return;
  const now = Date.now();
  if (now - (cooldown.get(m.author.id) || 0) < 2500) return;
  cooldown.set(m.author.id, now);
  await m.channel.sendTyping().catch(() => {});
  await m.reply(adviceReply(m.author.id, m.content, m.guild.id)).catch(e => console.error("Berater:", e.message));
}

/* ---------- Interaktionen ---------- */
async function onInteraction(i) {
  try {
    if (i.isChatInputCommand()) return await onCommand(i);
    if (i.isButton()) {
      const [kind, arg] = [i.customId.split("|")[0], i.customId.split("|").slice(1).join("|")];
      if (kind === "order") return await i.showModal(orderModal(+arg));
      if (kind === "t") return await ticketButton(i, arg);
      if (kind === "adv") {
        const name = i.member?.displayName || i.user.username;
        return await i.reply(adviceReply(i.user.id, arg, i.guildId, name));
      }
    }
    if (i.isModalSubmit() && i.customId.startsWith("orderform|")) return await createTicket(i);
  } catch (e) {
    console.error("Interaktion:", e);
    const msg = { content: "Da ist etwas schiefgelaufen. Versuch es bitte nochmal oder melde dich beim Team.", flags: EPH };
    if (i.deferred || i.replied) i.followUp(msg).catch(() => {}); else i.reply(msg).catch(() => {});
  }
}

/* ---------- Start ---------- */
module.exports = { setupGuild, createTicket, ticketButton, onCommand, scentEmbed, scentComponents, chipRows, advise, adviceReply, commands, store, P, orderModal, parseTopic, topicOf, markSoldOut, content };

if (require.main === module) {
  if (!TOKEN) { console.error("Die Umgebungsvariable DISCORD_BOT_TOKEN ist nicht gesetzt."); process.exit(1); }
  const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });
  client.once(Events.ClientReady, async c => {
    console.log(`Eingeloggt als ${c.user.tag}`);
    for (const g of c.guilds.cache.values()) await c.application.commands.set(commands, g.id).catch(e => console.error("Befehle:", e.message));
  });
  client.on(Events.GuildCreate, g => client.application.commands.set(commands, g.id).catch(() => {}));
  client.on(Events.InteractionCreate, onInteraction);
  client.on(Events.MessageCreate, onMessage);
  client.on(Events.Error, e => console.error("Client-Fehler:", e));
  process.on("unhandledRejection", e => console.error("Unbehandelt:", e));
  process.on("SIGTERM", async () => { await store.flush().catch(() => {}); process.exit(0); });
  store.init().then(() => client.login(TOKEN)).catch(e => { console.error("Start fehlgeschlagen:", e); process.exit(1); });
}

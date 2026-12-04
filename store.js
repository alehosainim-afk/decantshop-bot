"use strict";
const fs = require("fs");
const path = require("path");

const FILE = path.join(__dirname, "data.json");
const EMPTY = () => ({ guilds: {}, stock: {}, prices: {}, orderCounter: 0 });

/** Speichert den Zustand in MongoDB (wenn MONGODB_URI gesetzt ist), sonst in data.json. */
class Store {
  constructor() { this.state = EMPTY(); this.col = null; this.timer = null; this.client = null; }

  async init() {
    const uri = process.env.MONGODB_URI;
    if (uri) {
      const { MongoClient } = require("mongodb");
      this.client = new MongoClient(uri);
      await this.client.connect();
      this.col = this.client.db(process.env.MONGODB_DB || "chroto-balance").collection("discord_bot");
      const doc = await this.col.findOne({ _id: "state" });
      if (doc && doc.state) this.state = Object.assign(EMPTY(), doc.state);
      console.log("Speicher: MongoDB");
    } else {
      try { this.state = Object.assign(EMPTY(), JSON.parse(fs.readFileSync(FILE, "utf8"))); } catch (e) { /* neu */ }
      console.log("Speicher: data.json (geht bei Railway nach einem Neustart verloren, setze MONGODB_URI)");
    }
  }

  guild(id) {
    const g = (this.state.guilds[id] ||= { channels: {}, messages: {}, teamRole: null });
    g.channels ||= {}; g.messages ||= {};
    return g;
  }

  save() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush().catch(e => console.error("Speichern fehlgeschlagen:", e.message)), 400);
  }

  async flush() {
    if (this.col) await this.col.updateOne({ _id: "state" }, { $set: { state: this.state } }, { upsert: true });
    else fs.writeFileSync(FILE, JSON.stringify(this.state, null, 1));
  }

  nextOrder() { this.state.orderCounter = (this.state.orderCounter || 0) + 1; this.save(); return this.state.orderCounter; }
}
module.exports = { Store };

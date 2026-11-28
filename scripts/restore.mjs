// Rebuild data/history.db from data/history.sql (the old .db is kept as history.db.bak).
import { restore } from "./db.mjs";
const db = restore();
console.log("restored", db.prepare("SELECT count(*) AS n FROM events").get().n, "events");

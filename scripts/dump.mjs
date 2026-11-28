import { open, dump } from "./db.mjs";
console.log("wrote", dump(open()));

// Stampa le due variabili segrete da incollare su Vercel. Uso: npm run admin:hash
// La password si scrive quando richiesta (non come argomento), così non resta nella cronologia del terminale.
import { randomBytes } from "node:crypto";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { hashPassword, PASSWORD_MAX, PASSWORD_MIN } from "../server/password.js";

const terminal = process.stdin.isTTY;
// Uscita muta: ciò che si scrive non compare sullo schermo
const rl = createInterface({ input: process.stdin, output: new Writable({ write: (_c, _e, done) => done() }), terminal });
const answers = rl[Symbol.asyncIterator]();
async function ask(question) {
  process.stderr.write(question);
  const { value = "" } = await answers.next();
  if (terminal) process.stderr.write("\n");
  return value;
}

const password = await ask(`Password del pannello (almeno ${PASSWORD_MIN} caratteri, non si vede mentre scrivi): `);
const repeated = terminal ? await ask("Ripeti la password: ") : password;
rl.close();

if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
  console.error(`La password deve avere tra ${PASSWORD_MIN} e ${PASSWORD_MAX} caratteri.`);
  process.exitCode = 1;
} else if (password !== repeated) {
  console.error("Le due password sono diverse.");
  process.exitCode = 1;
} else {
  console.log(`ADMIN_PASSWORD_HASH=${await hashPassword(password)}`);
  console.log(`SESSION_SECRET=${randomBytes(48).toString("base64url")}`);
}

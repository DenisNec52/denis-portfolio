// GET: progetti visibili, per il sito pubblico
import { createApp } from "../server/app.js";

export default { fetch: createApp().publicProjects };

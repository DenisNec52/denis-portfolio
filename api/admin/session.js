// GET: stato della sessione · POST: accesso · DELETE: uscita
import { createApp } from "../../server/app.js";

export default { fetch: createApp().session };

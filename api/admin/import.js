// POST: aggiunge i progetti del codice che mancano nel CMS
import { createApp } from "../../server/app.js";

export default { fetch: createApp().importStatic };

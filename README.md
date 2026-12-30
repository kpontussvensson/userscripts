# userscripts

Mina userscripts för [Tampermonkey](https://www.tampermonkey.net/).

## Installera

1. Installera Tampermonkey i webbläsaren.
2. I Chrome: gå till `chrome://extensions` → Tampermonkey → **Information** och slå på **Tillåt användarskript**.
3. Klicka på installationslänken för skriptet nedan. Tampermonkey öppnar en installationssida.

Skripten uppdateras automatiskt när en ny version pushas (höj `@version` i headern).

## Skript

### Viaplay Sport – spoilerskydd

[Installera](https://raw.githubusercontent.com/kpontussvensson/userscripts/main/viaplay-spoilerskydd.user.js)

Stoppar autoplay av förhandsvideon i "Live just nu" på [viaplay.se/sport](https://viaplay.se/sport) så att du inte ser ställningen i matcher du tänker titta på i efterhand. Videon pausas, tystas och döljs, och matchens thumbnail visas i stället. Själva spelarsidan (Live / Från början) påverkas inte.

### Messenger taskbar badge

[Installera](https://raw.githubusercontent.com/kpontussvensson/userscripts/main/messenger-badge.user.js)

Visar antal olästa meddelanden som en siffra på ikonen i Windows taskbar när [messenger.com](https://www.messenger.com) (eller facebook.com/messages) är installerad som app i Chrome. Appen måste vara öppen, gärna minimerad, för att siffran ska uppdateras.

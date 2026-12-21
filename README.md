<p align="center"><img src="docs/banner.svg" alt="Garagely: fuel, running costs and service reminders for your car" width="100%"></p>

# Garagely

A logbook for your car that answers the questions that matter: how much fuel does it really use, what does it cost you per kilometre, and what's due next. Log fill-ups and bills as they happen, and Garagely works out your real fuel economy, tracks running costs by month and category, and tells you before the oil change, insurance or technical inspection is due.

No account, no server, no tracking. Everything stays in your browser and it works offline.

## Features

- **Real fuel economy.** Calculated the full-tank way: the fuel you put in between two full tanks, divided by the distance between them. Partial fill-ups count towards the next full one, and if you forgot to log a fill-up you can say so, so that stretch is left out instead of showing a wrong number. Each fill-up shows its own figure, the last tank is compared with your average, and a chart marks unusually good and bad tanks.
- **Fill-ups in seconds.** Enter any two of volume, price and total and the third is worked out. The last price you paid is filled in, the form tells you what share of the tank you added, and it warns you when an odometer reading doesn't fit with the ones before and after it.
- **Service reminders.** Oil change, filters, brake pads, tyre rotation, timing belt, coolant, battery, insurance renewal, technical inspection, road tax, or anything you name. Each is due after a distance or a time, whichever comes first. From how much you drive, Garagely estimates the date a distance will be reached, and tells you when a job is probably due even if you haven't logged a reading lately. Marking a job done restarts its clock and can add the bill to your expenses. The Reminders tab and the browser tab title show how many jobs want a look.
- **Running costs.** Service, repairs, tyres, insurance, road tax, inspection, parking, tolls, washes and fines. See what you spent this month and this year, how much went on fuel, spending by month and by category, and your cost per kilometre with everything included.
- **Fuel price history.** The price you paid at each fill-up on a chart, and your average price for the year.
- **Trip cost.** Enter a distance and Garagely uses your own average economy and last fuel price to tell you the fuel and money a trip will take, as a round trip if you like, split between the people sharing, and in tankfuls.
- **Several cars.** Each with its own colour, fuel type, tank size and history. Switch between them from the header.
- **Any units.** Kilometres or miles, litres or US or UK gallons, and L/100 km, km/L or mpg, with a choice of currencies. Changing units converts everything you already logged. First-time units follow your browser (miles and gallons in the US, for example).
- **Your data, your files.** Export a car's log as CSV for a spreadsheet, or save a full backup as JSON and restore it on another device.
- **Undo.** Logging, changing or deleting an entry, a reminder or a car can be undone from the message that appears.
- **Three languages.** English, French and Arabic, with right-to-left layout, Arabic plural forms and numbers typed with Arabic digits or a decimal comma.
- **Light and dark.** Follows your device, or pick one.
- **Offline and installable.** A service worker caches the app; add it to your home screen and it opens like an app.

Want to look around first? On the first screen, tap **Try with a sample car** for a year of history.

## Keyboard

| Key | Action |
| --- | --- |
| F | Add a fill-up |
| E | Add an expense |
| O | Update the odometer |
| Esc | Close a dialog |

## Run it

It's a static site with no build step and no dependencies.

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

Or open `index.html` directly (the offline cache needs it served over http).

## Tests

```sh
npm test
```

The tests cover the fuel economy method, unit conversions, odometer checks, reminder due dates, cost summaries, trip costs, CSV export, backups and the translations (every string present in every language, with matching placeholders and all six Arabic plural forms).

## Files

| File | What it does |
| --- | --- |
| `core.js` | Units, fuel economy, odometer pace, reminders, costs, trip cost, CSV, sample data |
| `i18n.js` | English, French and Arabic text |
| `app.js` | The screens, forms and charts |
| `styles.css` | Layout, light and dark themes, right-to-left |
| `sw.js` | Offline cache |

## Licence

MIT

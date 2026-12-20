# Tripfolio v1 data reference

This schema is for optional programmatic integrations. For a traveler in chat, ask one short question per message and wait. Render an interactive Artifact in the conversation. Never ask the traveler to assemble or import the data.

The browser accepts a full trip (version 1) or a plan update (no version). Use UTF-8 JSON. All examples are fictional. See [the full Prague sample](prague.json).

## Minimal complete file

```json
{
  "version": 1,
  "language": "en",
  "timeZone": "Europe/Prague",
  "origin": "Vienna",
  "destination": "Prague",
  "start": "2027-04-06",
  "arrival": "09:15",
  "end": "2027-04-06",
  "departure": "19:00",
  "people": ["A", "B"],
  "profiles": [
    {"diet": "Vegetarian", "walk": 15, "km": 7},
    {"diet": "Meat dishes only", "walk": 12, "km": 10}
  ],
  "defaults": [1, 1],
  "preferences": {"walk": 12, "km": 7, "food": "localFood", "mode": "cheap", "notes": "Avoid stairs"},
  "currency": "EUR",
  "budget": "90.00",
  "journey": "Add confirmed services, platforms, luggage stops and time zones.",
  "stay": {},
  "days": [{
    "title": "Old Town",
    "items": [
      {"time": "10:00", "duration": 30, "title": "Old Town Square", "place": "Staroměstské náměstí, Prague"},
      {"time": "10:45", "duration": 20, "title": "Powder Gate", "place": "Prašná brána, Prague",
       "note": "Exterior visit. Estimated walk.",
       "options": [{"mode": "walk", "minutes": 10, "km": 0.65, "cost": 0}]}
    ],
    "fallback": "Shorten the walk if needed."
  }],
  "food": [],
  "sources": [{"title":"City tourism", "url":"https://prague.eu/en/"}],
  "packing": ["Save rail tickets"],
  "expenses": []
}
```

- Dates are inclusive at destination. Use one day object per date. Empty days are allowed only while editing a draft. The `check`, `plan` and `apply` commands require a nonempty timeline for every date. Each stop needs a title, map place and positive duration. Allow enough time for each incoming leg after the first stop. Include zero minutes when remaining at the same place. Keep stops within local arrival and departure windows. Use 24-hour HH:MM and whole minutes. Every stop can have a source URL, notes in note, done boolean, searchable place and one or more options from its predecessor. Recheck incoming options after changing order. Optional km means walking distance including access. Cost is a numeric estimate for the entire group in settlement currency. Unknown costs must not be encoded as zero. Use `null` for an unknown fare and describe uncertainty in note. Include walking km for every leg when there is a daily distance limit.
- Mode preferences are cheap, comfort (shortest time), transit, taxi or walk. Food preferences are localFood, mixed or familiar. The planner ranks the supplied options per leg and warns on gaps. It does not fetch live routes or solve city-wide optimization. The assistant designs the route and verifies the inputs.
- Each food item has name, area, place, note and menu url. Use plain text. All links should be HTTPS. Each source has title and url. The stay object accepts property, provider, address, checkin, entrance, key, code, wifi, password, connect, luggage, rules, checkout, help and guide. Use strings. Leave unavailable fields empty. The private HTML includes its embedded data in clear text.
- language is a BCP 47 tag. English and Persian controls are built in. Other languages can provide a labels dictionary translating the English entries in index.html by key and dir set to rtl or ltr. Write all guide content in the chosen language. Keep personal names, currency codes and local place names intact.
- A plan update contains days and optionally food, sources and packing. It replaces these lists. Carry forward fixed stops, manual edits and completed stops when replanning. Use a complete file for changes to identity, guest instructions or money. The machine planning request excludes existing itinerary details, names, bills and the stay. Add only the schedule constraints you want the model to see.

## Ledger

People are indexed from 0. Keep their order stable. Defaults are integer weights in the same order. Zero excludes that person, all ones mean equal shares. Explicit parts override the form defaults. Without parts an equal row uses everyone. Pass amounts as decimal strings without thousands separators. Store the actual debit in the settlement currency, with original and originalCurrency if different. If the debit is unknown, establish a rate with the group before entering the bill. There is no implicit FX rate.

| Use | Example row for two people |
| --- | --- |
| Needs review | `{"name":"Taxi","amount":"12","payer":null,"pending":true}` |
| Shared | `{"name":"Lunch","amount":"17.31","payer":0,"mode":"equal","parts":[1,1]}` |
| One beneficiary | `{"name":"Ticket","amount":"7","payer":0,"mode":"equal","parts":[0,1]}` |
| Weighted | `{"name":"Room","amount":"80","payer":1,"mode":"weights","parts":[3,1]}` |
| Itemized | `{"name":"Drinks","amount":"11","payer":0,"mode":"exact","parts":["4","7"]}` |
| Personal | `{"name":"Book","amount":"6","payer":0,"mode":"personal"}` |
| Closed | `{"name":"Rail","amount":"50","payer":0,"settled":true}` |
| Paid back | `{"type":"transfer","payer":1,"to":0,"amount":"4.15"}` |

Pending rows keep their amount for review and are excluded from all totals, balances and suggested payments. A payer can be null only for a pending expense. Confirm payer, participants, converted amount and settlement before clearing pending. Never infer payment from the email address. Optional date is YYYY-MM-DD. Total group spending excludes personal spending and transfers. Individual paid and share include all purchases. A positive balance means money to receive. A negative balance means money owed. Creditor and debtor totals are matched largest first. This reduces unnecessary transfers without guaranteeing a global minimum.

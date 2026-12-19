# Liwa Rows · صفوف ليوا

A Dubai restaurant rents its own growing row on a Liwa family farm and follows it live, from planting to the plate.

Tatweer Hackathon Edition 2 · Track 2: Community ("From visitors to opportunity")

**[Open the live prototype](https://nabeelcookz.github.io/liwa-rows/app/)** (works on a phone, no account) · [Judges' notes: JUDGES.md](JUDGES.md) · [User tests](proof/user-tests/) · [Prior art](docs/PRIOR_ART.md)

**[Watch the pitch video (1:30)](https://youtu.be/lw0Wrx4qNsc)**

**[Open the pitch deck (8 slides)](https://nabeelcookz.github.io/liwa-rows/deck/)**

![Liwa Rows live demo](docs/demo.png)

> Prototype status: the farms, restaurants and prices in the app are demo data, and the soil sensor readings are simulated. The booking flow, the three role views, the photo record and the tamper check all run for real in the browser. [JUDGES.md](JUDGES.md) lists what is real and what is simulated, part by part.

## The problem

Most of the value of a trip to Al Dhafra leaves with the visitor. Liwa farms mostly earn when they sell a harvest, and a small family farm has no simple way to sell to the restaurants in Dubai and Abu Dhabi that want UAE-grown produce. Some of those restaurants already build their menus around it: one Bib Gourmand restaurant says it sources over 95% of its ingredients in the UAE and visits its farms ([MICHELIN Guide, sponsored feature with Dubai Tourism, March 2023](https://guide.michelin.com/ae-du/en/article/features/michelin-restaurant-chefs-who-are-championing-local-produce-in-dubai)). A chef cannot easily check a farm four hours away.

## Who it is for

| User | What they get |
| --- | --- |
| Chef or restaurant | A row grown to their order, a live page showing how it was grown, a printable "Grown for us in Liwa" menu card, and a yearly row day at the farm. |
| Liwa farm family | A small fixed fee to reserve the row plus a price per kilo delivered, agreed before planting, instead of waiting to sell a harvest. |
| Young person from Liwa (row keeper) | Paid AED 40 per visit to photograph the row and tick a checklist. |
| Al Dhafra | Money from Dubai and Abu Dhabi every month of the season. Each season ends with a row day, when the chef brings their team and diners to Liwa to harvest with the farm family, outside festival season. |

## What we built

1. The chef books a row on a Liwa farm, picks up to 3 crops and a plan (4-week trial or full season).
2. The farm family sees what it would be paid on each request, then accepts, plants, and logs every input. The farm, row keeper and row page screens work in English and Arabic.
3. A row keeper visits several times a week and takes photos inside the app, stamped with time and, if allowed, location.
4. The harvest travels chilled to the kitchen each week and the chef confirms it in the app.
5. The chef follows the row on its live page and prints the menu card.
6. For the row day, the restaurant requests a visit, the farm confirms, and the menu card invites diners.

A soil sensor (moisture, temperature, salinity) is planned. The ESP32 firmware and parts list are in `firmware/`, but it has not been tested on hardware, so the prototype shows simulated readings labelled as simulated.

### The tamper-evident record

Every entry in a row's record carries a SHA-256 fingerprint that includes the fingerprint of the entry before it. Editing an old entry breaks the chain, and the app names the entry that changed. To see it, open "How this prototype works", press "Change a saved harvest weight", then open the demo row and run "Check the record".

The chain shows that an entry was not edited after it was saved. It does not show that the entry was true: a keeper could still photograph the wrong row. In this prototype the record lives in one browser, so someone with access to that browser could rebuild the whole chain. A shared server that keeps its own copy of each fingerprint closes that gap and is the first thing to build next.

## Status of each part

| Part | Where | Status |
| --- | --- | --- |
| Restaurant view: book a row, see the fee, follow the row, confirm delivery, menu card | `app/` | Working |
| Farm view: payout shown on each request, accept or decline (with a confirmation), log planting, inputs and harvests (English and Arabic) | `app/` | Working |
| Row keeper view: visit checklist, in-app photo, optional location (English and Arabic) | `app/` | Working |
| Row page, record and sensor panel in Arabic and English | `app/` | Working |
| Tamper-evident record with tamper check, downloadable as JSON | `app/` | Working |
| Row day: request, farm confirmation, diner invitation on the menu card | `app/` | Working |
| Soil sensor readings on the row page | `app/` | Simulated |
| ESP32 sensor firmware and parts list | `firmware/` | Written, not tested on hardware |
| Proposed failed-crop and late-delivery terms on the booking page | `app/` | Written, not yet agreed with a farm |
| Shared server so several phones see the same row | None | Not built. Data is saved in one browser. |
| Payments and delivery | None | Not built |

## Evidence from real users

Two people tested the working core on 14 and 15 December: a guided walkthrough in a mobile browser at 375 px, with consent confirmed. Full answers are in [`proof/user-tests/`](proof/user-tests/).

| Tester | What they ran | What they told us |
| --- | --- | --- |
| Owner of a small restaurant in Dubai who buys herbs and vegetables every week ([tester-1](proof/user-tests/tester-1.md)) | Rented a row, opened the row page and menu card, checked the record | Spends about AED 1,800 to 2,200 a month across produce suppliers. Called AED 586 for roughly 40 kg competitive if quality and delivery days are reliable. Would consider a one-month trial if a real farm were named, and wants to know what happens after a failed crop or a late delivery. |
| Owner of a family farm in Liwa who sells vegetables locally ([tester-2](proof/user-tests/tester-2.md)) | Accepted a booking, logged a harvest, checked the record | Would try one or two rows if the monthly pay is fixed and shown before accepting. Liked that an old entry cannot be changed quietly, and wants a way to add a correction after an honest typing mistake. |

**What the testers changed.** Before the tests, our own price check led us to drop a first price model of about AED 1,826 a month, several times the shop price per kilo, for a small reservation fee plus AED 10 per kg delivered. The restaurant owner then judged the new price against his own spending. After the tests we made these changes, each noted at the end of the tester's file:

| Request | From | Status |
| --- | --- | --- |
| Show the farm's payout on each booking request | Farm owner | Done. The request card shows about AED 500 a month: the reservation fee plus the per-kg price for about 40 kg. |
| Ask for confirmation before declining a booking | Farm owner | Done |
| Translate the row page into Arabic | Farm owner | Done. The row page, record entries, sensor panel and tamper check now switch to Arabic and right-to-left. |
| Write failed-crop and late-delivery terms on the booking page | Restaurant owner | Done as proposed terms for the pilot. A farm and a restaurant have not yet agreed them. |
| Let the farm append a correction to the record | Farm owner | Open |
| Shared server so the menu-card link opens on a diner's phone | Restaurant owner | Open |

The changes were checked in an automated browser at phone width. The testers have not seen them.

## Money per row (illustrative, per month)

The restaurant pays mostly for what it receives: a small fixed fee to reserve the row, then a price per kilo delivered. If the row gives less, the restaurant pays less.

| | Full season | First month (trial) |
| --- | --- | --- |
| Row reservation (to the farm) | AED 100 | AED 0 (the platform pays the farm) |
| Row keeper: 2 photo visits × AED 40 | AED 80 | AED 80 |
| Produce: about 40 kg × AED 10 per kg | AED 400 | AED 400 |
| Chilled delivery: 4 weekly drops × AED 15 | AED 60 | AED 60 |
| Platform fee (8% of reservation, keeper and produce) | AED 46 | AED 46 |
| **Restaurant pays** | **about AED 686** | **about AED 586** |
| Stays in Liwa (farm and keeper) | AED 580 | AED 580 |
| Cost per dish (100 g of produce) | about AED 1.72 | about AED 1.47 |

Local vegetables sell for roughly AED 4 to 9 per kg in UAE shops ([Emirates 24|7](https://www.emirates247.com/uae/uae-vegetable-prices-fall-by-up-to-42-as-local-farm-produce-reaches-shelves/7846)). AED 10 per kg is a premium for produce grown to order, delivered and recorded. These figures are our estimates, not quotes, and the prices can be changed on the "How this prototype works" page.

## Feasibility and impact

- **Who pays:** restaurants, monthly. The fee covers the farm family, the row keeper and delivery, and the platform keeps 8%.
- **Who runs it:** the platform operator handles bookings and the weekly chilled run. The prototype itself is a static website with no server.
- **What it costs to run:** the website, plus one sensor kit per row once the sensor is tested. The parts are listed in `firmware/README.md`; we have not priced them.
- **What stays in Liwa:** AED 580 of every AED 686 full-season month goes to the farm and the keeper.
- **Proposed terms:** if a crop fails, the farm replants when the season allows, still receives the reservation fee, and the restaurant pays per kg only for what is delivered and can end the plan after a month with no harvest. A delivery more than a day late is not charged the AED 15 drop fee. These are shown on the booking page and are ours to agree with real farms.
- **Risks:** Liwa's summer heat (use greenhouse bays or pause the season), the long drive to Dubai (one shared chilled run a week), and food-safety rules. We would work only with farms that already sell legally, and we have not yet confirmed with the Abu Dhabi Agriculture and Food Safety Authority (ADAFSA) what a small farm needs to supply restaurants.
- **No partnership is claimed.** We are not asking for the partnership bonus.

## What already exists

Connecting UAE farms with restaurants already exists, for example Fresh on Table and single farms that sell direct to restaurants such as Teible. We do not claim the idea of local farms supplying restaurants. We claim a combination that we did not find elsewhere:

1. A row grown to one restaurant's order and paid monthly, so the farm's income is fixed.
2. Al Dhafra farms only, with paid row keepers from Liwa.
3. A growing record with in-app photos and a SHA-256 chain the restaurant can check itself.
4. Row days that bring the restaurant's team and diners to the farm.

The comparison, with sources and the other Tatweer projects we checked, is in [docs/PRIOR_ART.md](docs/PRIOR_ART.md).

## Changes since Milestone 3

After the user tests we changed the app and the documents:

- The farm's payout shows on each booking request, and declining asks for confirmation.
- The row page, record entries, sensor panel and tamper check work in Arabic.
- The booking page shows proposed failed-crop and late-delivery terms, and the price note now says two testers reviewed the prices.
- This README was rewritten and [JUDGES.md](JUDGES.md) was added.

## Run it yourself

The app is plain HTML, CSS and JavaScript with no build step and no dependencies.

```bash
cd app
python -m http.server 8000
# open http://localhost:8000
```

Data is saved in the browser's local storage. "Reset the demo" on the "How this prototype works" page restores the demo data.

## Repository map

```
app/        the web prototype (index.html, app.js, styles.css, sha256.js)
firmware/   ESP32 row sensor sketch, parts list and wiring
docs/       prior art, AI tools used, testing guide, Check-in 2 text
proof/      user tests and partnership notes (no names)
JUDGES.md   evidence for the judges in one place
```

## AI tools used

See [docs/AI_TOOLS.md](docs/AI_TOOLS.md).

## Team

Names removed for submission, as the hackathon rules ask. Every commit comes from a registered team member.

# Liwa Rows · صفوف ليوا

**A restaurant rents its own growing row on a Liwa family farm, and follows it live.**
Tatweer Hackathon Edition 2 · Track 2: Community ("From visitors to opportunity")

**Try the prototype:** https://nabeelcookz.github.io/liwa-rows/app/ (works on a phone; no account needed)

> Prototype status (10 December 2026). Farms, restaurants and prices in the app are demo placeholders, and the soil sensor is simulated until hardware is connected. Sections marked **TODO** are filled in as real interviews and tests happen. Nothing in this repository is presented as real evidence unless it is in `proof/`.

## 1. Who in Al Dhafra gains

- **Liwa farm families** earn a guaranteed monthly fee for each rented row, instead of waiting to sell a harvest.
- **Young people from Liwa** are paid per visit as row keepers, who keep each row's photo record.
- **The region** gains money from Dubai and Abu Dhabi every month of the season, long after festival visitors leave.
- **Visitors come back outside festival season:** each rented row ends its season with a **row day**, when the chef brings their team and diners to Liwa to harvest it with the farm family. Every restaurant that rents a row is a reason for its regulars to visit Al Dhafra.

## 2. The problem

Most of the value of visits to Al Dhafra leaves when the visitors do. Liwa farms mostly earn when they sell a harvest. Some of Dubai's best-known restaurants already make UAE-grown produce part of their story; one Bib Gourmand restaurant says it sources over 95% of its ingredients in the UAE and visits its farms ([MICHELIN Guide, sponsored feature with Dubai Tourism, March 2023](https://guide.michelin.com/ae-du/en/article/features/michelin-restaurant-chefs-who-are-championing-local-produce-in-dubai)). Whether chefs would pay a premium for a row grown to order is what our interviews must test. A chef cannot easily check a farm four hours away, and a small Liwa farm has no simple way to sell to them.

## 3. What Liwa Rows does

1. **A chef books a row** on a Liwa farm, chooses up to 3 crops and a plan (4-week trial or full season), and pays monthly.
2. **The farm family accepts,** plants it and logs every input in the app (English and Arabic).
3. **A row keeper from Liwa visits** several times a week, takes photos inside the app with the time and location, and ticks a checklist.
4. **(Planned) a sensor in the soil** reports moisture, temperature and salinity. In the prototype these readings are simulated and labelled as such; the firmware is written but not tested on hardware.
5. **The harvest travels chilled** to the kitchen every week, and the chef confirms it in the app.
6. **The chef follows everything** on the row's live page, and prints a "Grown for us in Liwa" menu card.
7. **Row day:** the restaurant books a visit to its row for its team and diners, the farm confirms it, and the row keeper guides the visit. The menu card invites diners to join.

**The record is tamper-evident.** Every entry in a row's record carries a SHA-256 fingerprint that includes the fingerprint of the entry before it. Editing an old entry breaks the chain, and the app shows exactly which entry was changed. The "How this prototype works" page has a button that tampers with a record so you can watch the check catch it.

**Honest limits:** the chain proves entries were not edited after saving; it does not prove they were true (a keeper could still photograph the wrong row). In this prototype the record lives in one browser, so someone with access could rebuild the whole chain. The fix is the shared server: it keeps its own copy of each fingerprint as entries arrive, so the farm, keeper and restaurant can no longer rewrite history on their own device.

## 4. The working core (Milestone 3)

| Part | Where | Status |
| --- | --- | --- |
| Restaurant view: book a row, see the fee, follow the row, confirm delivery, menu card | `app/` | Working |
| Farm view: accept bookings, log planting, inputs and harvests, English and Arabic | `app/` | Working |
| Row keeper view: visit checklist, in-app photo, optional location, English and Arabic | `app/` | Working |
| Tamper-evident record with tamper check, downloadable as JSON | `app/` | Working |
| Row day: restaurant requests a visit, farm confirms, menu card invites diners | `app/` | Working |
| Soil sensor readings on the row page | `app/` | Simulated |
| ESP32 sensor firmware and parts list | `firmware/` | Written, not yet tested on hardware |
| Shared server so several phones see the same row | Not built | Planned: the prototype saves data in one browser |
| Payments and delivery | Not built | Planned |

**Assumptions in the prototype:** prices are illustrative (see the table below) and can be changed on the "How this prototype works" page. Photos are openly licensed examples from Wikimedia Commons, credited in the app; none of them shows a farm in this demo. Sensor readings follow a simple daily pattern: irrigation at 06:00, soil temperature peaking in the afternoon, salinity drifting slowly.

### Money per row (illustrative, per month)

Restaurants pay mostly for what they receive: a small fixed fee to reserve the row, then a price per kg delivered. If the row gives less, the restaurant pays less.

| | Full season | First month (trial) |
| --- | --- | --- |
| Row reservation (to the farm) | AED 100 | AED 0 (the platform pays it) |
| Row keeper: 2 photo visits × AED 40 | AED 80 | AED 80 |
| Produce: about 40 kg × AED 10 per kg | AED 400 | AED 400 |
| Chilled delivery: 4 weekly drops × AED 15 | AED 60 | AED 60 |
| Platform fee (8% of reservation, keeper and produce) | AED 46 | AED 46 |
| **Restaurant pays** | **about AED 686** | **about AED 586** |
| **Stays in Liwa (farm + keeper)** | **AED 580** | **AED 580** |
| **Cost per dish (100 g of produce)** | **about AED 1.72** | **about AED 1.47** |

Why these numbers: local vegetables sell for roughly AED 4 to 9 per kg in UAE shops ([Emirates 24|7](https://www.emirates247.com/uae/uae-vegetable-prices-fall-by-up-to-42-as-local-farm-produce-reaches-shelves/7846)). We first priced a row at about AED 1,826 a month, which was several times the shop price per kg and too expensive. The new model charges AED 10 per kg, a premium over shop prices for produce grown to order, delivered and recorded, and keeps the fixed part small. These are our guesses, not quotes: the interviews in `proof/interviews/` test whether chefs would pay this and what farms need. Prices can be changed on the "How this prototype works" page of the app.

## 5. Proof

**TODO: fill these in as they happen.** Keep names out of the repository: use roles ("chef, restaurant in Dubai").

| Evidence | Where | Status |
| --- | --- | --- |
| At least 2 testers used the working core, with written feedback | `proof/user-tests/` | TODO |
| Short recording of the core being used | `proof/` or a linked video | TODO |
| Interviews with chefs and farmers: what they pay now, what they would pay | `proof/interviews/` | TODO |
| Letter or email from an Al Dhafra farm or partner about this project | `proof/partnership/` | Optional, TODO |

## 6. What already exists

Connecting UAE farms with restaurants already exists. Our difference is narrower: a row grown to order for one restaurant, on Al Dhafra farms, with a tamper-evident record of how it was grown and a row day that brings the restaurant's diners to Liwa. Full comparison: [docs/PRIOR_ART.md](docs/PRIOR_ART.md).

## 7. Sustainability

- **Who pays:** restaurants pay monthly.
- **Where the money goes:** the farm family, the row keeper and delivery are paid from that fee, and the platform keeps a small percentage.
- **Running costs:** a static website plus one sensor kit per row.
- **Risks:** Liwa's summer heat (use greenhouse bays or pause), the long drive to Dubai (one shared chilled run a week), and food-safety rules: work only with farms that already sell legally, and confirm with the Abu Dhabi Agriculture and Food Safety Authority (ADAFSA) what a small farm needs to supply restaurants (TODO).

## 8. Run it yourself

The app is plain HTML, CSS and JavaScript with no build step and no dependencies.

```bash
cd app
python -m http.server 8000
# open http://localhost:8000
```

Data is saved in the browser's local storage. "Reset the demo" on the "How this prototype works" page restores the demo data.

## 9. Repository map

```
app/            the web prototype (index.html, app.js, styles.css, sha256.js)
firmware/       ESP32 row sensor sketch, parts list and wiring
docs/           what already exists, AI tools used, testing guide, Check-in 2 text
proof/          user tests, interviews and partnership evidence (no names)
```

## AI tools used

See [docs/AI_TOOLS.md](docs/AI_TOOLS.md).

## Team

Names removed for submission, as the hackathon rules ask. Every commit comes from a registered team member.

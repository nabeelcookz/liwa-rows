# Liwa Rows · صفوف ليوا

**A restaurant rents its own growing row on a Liwa family farm, and follows it live.**
Tatweer Hackathon Edition 2 · Track 2: Community ("From visitors to opportunity")

**Try the prototype:** https://nabeelcookz.github.io/liwa-rows/app/ (works on a phone; no account needed)

> Prototype status (10 December 2026). Farms, restaurants and prices in the app are demo placeholders, and the soil sensor is simulated until hardware is connected. Sections marked **TODO** are filled in as real interviews and tests happen. Nothing in this repository is presented as real evidence unless it is in `proof/`.

## 1. Who in Al Dhafra gains

- **Liwa farm families** earn a guaranteed monthly fee for each rented row, instead of waiting to sell a harvest.
- **Young people from Liwa** are paid per visit as row keepers, who keep each row's photo record.
- **The region** gains money from Dubai and Abu Dhabi every month of the season, long after festival visitors leave.

## 2. The problem

Most of the value of visits to Al Dhafra leaves when the visitors do. Liwa farms mostly earn when they sell a harvest. Restaurants in Dubai and Abu Dhabi already pay more for local, traceable produce ([MICHELIN Guide](https://guide.michelin.com/ae-du/en/article/features/michelin-restaurant-chefs-who-are-championing-local-produce-in-dubai)), but a chef cannot check a farm four hours away, and a small Liwa farm has no simple way to sell to them.

## 3. What Liwa Rows does

1. **A chef books a row** on a Liwa farm, chooses up to 3 crops and a plan (4-week trial or full season), and pays monthly.
2. **The farm family accepts,** plants it and logs every input in the app (English and Arabic).
3. **A row keeper from Liwa visits** several times a week, takes photos inside the app with the time and location, and ticks a checklist.
4. **A sensor in the soil** reports moisture, temperature and salinity every 30 minutes.
5. **The harvest travels chilled** to the kitchen every week, and the chef confirms it in the app.
6. **The chef follows everything** on the row's live page, and prints a "Grown for us in Liwa" menu card.

**The record cannot be quietly changed.** Every entry in a row's record carries a SHA-256 fingerprint that includes the fingerprint of the entry before it. Changing any old entry breaks the chain, and the app shows exactly which entry was changed. The "How this prototype works" page has a button that tampers with a record so you can watch the check catch it.

## 4. The working core (Milestone 3)

| Part | Where | Status |
| --- | --- | --- |
| Restaurant view: book a row, see the fee, follow the row, confirm delivery, menu card | `app/` | Working |
| Farm view: accept bookings, log planting, inputs and harvests, English and Arabic | `app/` | Working |
| Row keeper view: visit checklist, in-app photo, optional location, English and Arabic | `app/` | Working |
| Sealed record with tamper check, downloadable as JSON | `app/` | Working |
| Soil sensor readings on the row page | `app/` | Simulated |
| ESP32 sensor firmware and parts list | `firmware/` | Written, not yet tested on hardware |
| Shared server so several phones see the same row | Not built | Planned: the prototype saves data in one browser |
| Payments and delivery | Not built | Planned |

**Assumptions in the prototype:** prices are illustrative (AED 600 row value, AED 300 premium, AED 40 per row-keeper visit × 12, AED 250 delivery share, 12% platform fee) and can be changed on the "How this prototype works" page. Sensor readings follow a simple daily pattern: irrigation at 06:00, soil temperature peaking in the afternoon, salinity drifting slowly.

## 5. Proof

**TODO: fill these in as they happen.** Keep names out of the repository: use roles ("chef, restaurant in Dubai").

| Evidence | Where | Status |
| --- | --- | --- |
| At least 2 testers used the working core, with written feedback | `proof/user-tests/` | TODO |
| Short recording of the core being used | `proof/` or a linked video | TODO |
| Interviews with chefs and farmers: what they pay now, what they would pay | `proof/interviews/` | TODO |
| Letter or email from an Al Dhafra farm or partner about this project | `proof/partnership/` | Optional, TODO |

## 6. What already exists

Connecting UAE farms with restaurants already exists. Our difference is narrower: a row grown to order for one restaurant, on Al Dhafra farms, with a record of how it was grown that cannot be quietly changed. Full comparison: [docs/PRIOR_ART.md](docs/PRIOR_ART.md).

## 7. Sustainability

- **Who pays:** restaurants pay monthly.
- **Where the money goes:** the farm family, the row keeper and delivery are paid from that fee, and the platform keeps a small percentage.
- **Running costs:** a static website plus one sensor kit per row.
- **Risks:** Liwa's summer heat (use greenhouse bays or pause), the long drive to Dubai (one shared chilled run a week), and food-safety rules (work only with farms that already sell legally).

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

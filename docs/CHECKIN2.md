# Check-in 2 text (10 December 2026)

```
Track 2: Community. Project: Liwa Rows.

Problem: Liwa farm families mostly earn when they sell a harvest, and the value of visitors to Al Dhafra leaves when they do. Dubai restaurants increasingly feature UAE-grown produce, but small Liwa farms have no simple way to sell to them, and a chef four hours away cannot check how a crop was grown.

Idea: a restaurant rents its own growing row on a Liwa family farm. The farm grows the chef's chosen crops for a guaranteed monthly fee. A young person from Liwa is paid to visit the row, take photos in the app and check a soil sensor. The chef follows the row on a live page with a tamper-evident record. The harvest travels chilled to the kitchen every week, and each season ends with a row day: the chef brings their team and diners to Liwa to harvest the row with the farm family, bringing visitors back outside festival season.

First piece of work (done): a working web prototype with restaurant, farm and row-keeper views (farm and row-keeper screens in English and Arabic): booking a row, accepting it, logging planting, inputs and harvests, in-app photos, a live row page with soil readings (simulated until hardware is connected), a menu card, row-day booking, and a SHA-256 chained tamper-evident record with a tamper check. Live at https://nabeelcookz.github.io/liwa-rows/app/ Also written: ESP32 sensor firmware and parts list, a comparison with what already exists (including Fresh on Table), and interview and testing guides.

Plan:
- By 13 Dec: interview chefs and farmers to set real prices and crops; add a shared server so the restaurant, farm and row keeper see the same row on different phones.
- By 15 Dec (Milestone 3): at least 2 testers, ideally a chef and a farmer, try the working core; recording and written feedback in the repository.
- By 19 Dec: a letter of interest from a farm or restaurant if possible, a sensor on real hardware if we can get one, demo video, pitch deck, final repository.
```

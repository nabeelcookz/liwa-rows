# User review 4: Farm owner

- **Date:** 2026-12-15
- **Participant:** Owner of a family farm in Liwa (Liwa Rows)
- **Context:** Sells vegetables locally and is open to direct restaurant orders
- **How it was tested:** Live mobile browser test (375px) with guided walkthrough
- **Recording link:** Local session notes
- **Consent:** Confirmed

## What was run

- [ ] Rented a row (restaurant)
- [x] Opened the row page
- [x] Accepted a booking and logged a harvest (farm)
- [ ] Did a row keeper visit with a photo
- [x] Checked the record
- [ ] Ran the tamper test

## Participant answers

1. **What was clear, and what was confusing?**
   Accepting a request and logging a harvest are easy, and there is an Arabic button. The request shows crops, row length and delivery day, but not what I will be paid. The row page stays in English even after choosing Arabic.

2. **Would you (or your restaurant or farm) use something like this? Why or why not?**
   Maybe for one or two rows to start. I'd need to see the exact payout and weekly schedule before agreeing.

3. **What would make you trust the row's record?**
   I like that an old entry can't be quietly changed, though I would also want a clear way to append a correction if I make an honest typing mistake.

4. **Restaurant side: what do you spend on vegetables and herbs now, and what would you pay per month?**
   Not applicable (farm participant).

5. **Farm side: would you grow a crop to a restaurant's order for a monthly fee? What would make it worth it?**
   Yes, if the monthly pay is fixed, shown clearly before I accept, and fair about weather or heat issues in a bad season.

6. **What should we change first?**
   Show my payout amount right on the incoming request, and add a confirmation prompt before declining so I don't reject one by accident.

## Suggested changes

- Display the farm's payout amount directly on each booking request.
- Add a confirmation dialog before declining a booking.
- Translate the row page fully into Arabic.

## What we changed afterwards

- The farm's payout now shows on each booking request.
- Declining a booking now asks for confirmation.
- The row page, record entries, sensor panel and tamper check now switch fully to Arabic.
- Still open: a way for the farm to append a correction to the record.

# Payments

Let an established payment company hold the card details. Never let them touch the product. Build everything in its test mode first. Check the current rules for selling digital goods inside phone apps, because the app stores have their own.

**Decide the price on the server.** Create the order there, from your own price list, for the signed-in person. Give each attempt an ID and reuse it on a retry, so pressing twice charges once.

**Believe the payment company, not the browser.** Arriving at the "thank you" page proves nothing. Wait for the company's signed message, check the signature, then ask it for the current state and compare the amount, the currency and the customer.

**Grant access once.** Record each message's ID and grant in a single database step, so repeats and simultaneous messages give one result. Messages can arrive late, twice or in the wrong order.

**Decide what ends it.** Agree what happens after a refund, part refund, dispute, failed renewal or cancellation. Check your records against the payment company's regularly.

Prove these before launch:

| Try this | What must happen |
| --- | --- |
| Open the "thank you" page without paying | No access |
| Send the same payment message twice | One grant, one receipt |
| Pay the wrong amount, or for someone else | No access, and someone is told |
| Refund, then send an old payment message | Still no access |
| Stop the server just after it saves | The retry finishes without a second grant |

They need proper advice on tax, refunds and receipts where they sell. Real money needs their yes, every time you turn it on.

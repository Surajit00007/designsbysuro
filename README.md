![Designs By Suro storefront](./storefront-screenshot.png)

An online storefront for browsing and ordering original wall posters and graphic apparel.

## Neon database setup

The app uses Neon’s native `@neondatabase/serverless` driver directly; Prisma is not used. `neon deploy` pulls the pooled `DATABASE_URL` into the local `.env` file. Keep that file private, then create the schema and seed the catalog with:

```sh
npm run db:setup
```

For Netlify, add `DATABASE_URL` under **Site configuration → Environment variables** for runtime database access. It is intentionally not required during the build, and the connection string should not be committed to `netlify.toml`.

The seed includes the manually added Pinterest designs. Designs marked “Poster + tees” can be ordered as either an A4 poster or a 240 GSM tee; poster-only designs include the poster finishes.

## Prepaid UPI checkout

Checkout collects the customer's name, Indian mobile number, full delivery address, and six-digit PIN code. Orders are prepaid by UPI only; there is no cash on delivery. Customers can open a UPI app or scan a QR code containing the exact amount and order number. The server calculates the amount from the current Neon catalog, and UPI orders remain unverified until an admin checks the submitted payment reference in **Admin → Orders**. Confirming a payment marks the order paid and decrements variant stock once; rejecting it cancels the order.

Set `UPI_ID` and `ORDER_NOTIFICATION_WHATSAPP` in the hosting provider's environment settings. The current defaults are the store's UPI ID and WhatsApp number. Automatic WhatsApp Cloud API delivery additionally requires `WHATSAPP_CLOUD_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and an approved `WHATSAPP_ORDER_TEMPLATE` whose body has seven text placeholders in this order: order number, customer name, customer phone, item list, shipping address, total, and UPI reference. Set `WHATSAPP_ORDER_TEMPLATE_LANGUAGE` to the approved template language code. Until that is configured, checkout gives the customer a pre-filled WhatsApp link to send the order details manually. Keep all API tokens and database URLs secret; configure them in Netlify rather than committing them.

## Neon services

The app retains Auth.js for its existing admin login and mounts Neon Auth separately under `/api/neon-auth/*`. The deployed `hello` Function is available through `/api/neon/hello`. Neon Realtime supplies the live catalog count in the storefront; its sealed query exposes only the number of active Pinterest-linked designs. Neon service credentials and the Auth cookie secret must remain in local environment files and must not be exposed to the browser or committed.

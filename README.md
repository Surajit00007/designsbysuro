![Designs By Suro storefront](./storefront-screenshot.png)

An online storefront for browsing and ordering original wall posters and graphic apparel.

## Neon database setup

The app uses Neon’s native `@neondatabase/serverless` driver directly; Prisma is not used. `neon deploy` pulls the pooled `DATABASE_URL` into the local `.env` file. Keep that file private, then create the schema and seed the catalog with:

```sh
npm run db:setup
```

For Netlify, add `DATABASE_URL` under **Site configuration → Environment variables** for runtime database access. It is intentionally not required during the build, and the connection string should not be committed to `netlify.toml`.

The seed includes the manually added Pinterest designs. Designs marked “Poster + tees” can be ordered as either an A4 poster or a 240 GSM tee; poster-only designs include the poster finishes.

## Neon services

The app retains Auth.js for its existing admin login and mounts Neon Auth separately under `/api/neon-auth/*`. The deployed `hello` Function is available through `/api/neon/hello`. Neon Realtime supplies the live catalog count in the storefront; its sealed query exposes only the number of active Pinterest-linked designs. Neon service credentials and the Auth cookie secret must remain in local environment files and must not be exposed to the browser or committed.

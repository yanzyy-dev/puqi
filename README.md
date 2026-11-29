# ALIGHT MOTION PREMIUM — Controller + Termux client

Owner: yánnyz

## Configure without environment variables

1. Open `lib/config.ts`.
2. Keep `redisUrl` as supplied for your Upstash database.
3. The supplied Upstash REST token is already inserted in `lib/config.ts`; no EdgeOne environment variables are required.
4. Change `adminPassword` to a strong private password.
5. Keep `adminSessionSecret` private. Generate a fresh random value of at least 32 characters if this file is shared with anyone.
6. Commit the project to a private GitHub repository and deploy it to EdgeOne Pages.

All configuration is read by server-side modules. Do not import `lib/config.ts` into browser/client components. The Redis URL and token are embedded in server-side source as requested. Keep the GitHub repository private and do not distribute this ZIP publicly, because anyone with the source can read the credentials.

## Termux client

See `install.sh` and `termux/alight_motion_premium.py`. Set the deployed controller API URL when prompted/configured by the client.

## Notes

- Bulk operations are for generating and managing access licenses, not creating third-party accounts or forging premium purchases.
- Redis must be reachable from the deployed server.

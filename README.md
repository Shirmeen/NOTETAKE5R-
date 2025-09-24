# sv

Everything you need to build a Svelte project, powered by [`sv`](https://github.com/sveltejs/cli).

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```sh
# create a new project in the current directory
npx sv create

# create a new project in my-app
npx sv create my-app
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.

## Google OAuth (Calendar) setup

Add the following to your `.env`:

```
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:5173/api/auth/callback/google
```

In Google Cloud Console:
- Enable APIs: Google Calendar API
- OAuth consent screen: configure and publish
- Credentials → OAuth Client (Web application):
  - Authorized redirect URIs: `http://localhost:5173/api/auth/callback/google`

Scopes requested by the app:
- `https://www.googleapis.com/auth/calendar`
- `https://www.googleapis.com/auth/calendar.events`

Notes:
- We request `accessType=offline` and `prompt=select_account consent` so Google issues a `refresh_token`.
- Tokens are stored in the `account` table by `better-auth` and refreshed automatically by our server util when expired.
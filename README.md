# Brand Logo Showcase

i've attached the brand logo

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b91196f6-9b32-4060-baca-394380759ad2).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Deploy on Vercel

Import this GitHub repository into Vercel and use `npm run build` as the build
command. Nitro is configured to create Vercel's server-rendered output; leave
the output directory setting at its default so Vercel can detect the generated
Build Output API files. Pushes to the connected production branch deploy
automatically, and pull requests get preview deployments.

## AI conversation assistant

The assistant’s natural-language mode is disabled by default. Guided learning
and immediate-danger guidance work without AI credentials. To enable AI for
local development, copy `.env.example` to `.env.local`, configure the required
server-only values, and set `LOVABLE_CHAT_ENABLED=true`. Never place these
values in browser code or commit `.env.local`.

The server function requires:

- `LOVABLE_API_KEY`: the project key managed by Lovable.
- `LOVABLE_CHAT_MODEL`: a model enabled for the Lovable AI Gateway project.
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`: Upstash Redis REST
  credentials used for a shared per-IP request limit. The limit service receives
  only a keyed address fingerprint and counter command, not conversation text.

For Vercel, add these values to **Preview** environment variables first. Keep
`LOVABLE_CHAT_ENABLED=false` until the project owner has reviewed the AI
provider’s data handling and confirmed the gateway and Upstash settings. Do not
enable Production as part of feature development. Calls consume Lovable AI
Gateway credits and are limited to 10 requests per IP per minute. If required
configuration is absent or the rate limiter is unavailable, the assistant fails
closed rather than returning a simulated answer.

Conversation messages are held only in the open browser session and are not
saved by this website. The chat notice explains that messages are sent to
Lovable’s AI Gateway and that gateway activity settings may retain request
details for up to 90 days when AI App context is enabled. Users are told not to
share identifying details. Review current Lovable data-handling settings before
enabling the integration for the public site.

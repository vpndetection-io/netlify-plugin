# [<img src="https://s3.vpndetection.io/vpndetection-public/brand/mark.svg" alt="VPNDetection" height="28"/>](https://vpndetection.io/?utm_source=readme&utm_medium=referral&utm_campaign=netlify-plugin) VPNDetection Netlify Template

[![release](https://img.shields.io/github/v/release/vpndetection-io/netlify-plugin)](CHANGELOG.md)
[![license](https://img.shields.io/github/license/vpndetection-io/netlify-plugin)](LICENSE)

An Edge Function for any site on Netlify that asks the [VPNDetection](https://vpndetection.io/?utm_source=readme&utm_medium=referral&utm_campaign=netlify-plugin) API what a visitor is behind before the site answers. It refuses VPNs and Tor, or lets them in with a note your functions can read. The site can be plain files or come out of any framework that builds them.

## Getting Started

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/vpndetection-io/netlify-plugin)

1. [Sign up](https://app.vpndetection.io/auth/signup?utm_source=readme&utm_medium=referral&utm_campaign=netlify-plugin) for a key. It's free, without a card, and enough to recognize VPNs, Tor and privacy relays.
2. Click the button and paste the key when Netlify asks for it. You end up with a copy of this repository and a site that runs it.
3. Open the site, which shows what the edge function found out about you. If everybody else gets Netlify's login page, the project started out private: click **Make public** in it.

Turn a VPN on and reload. You get a `403` and a page that says why, and the function's log has the line:

```json
{"vpndetection":"block","ip":"149.102.224.43","signals":["vpn"],"path":"/"}
```

### Put it in front of your own site

Copy `netlify/edge-functions/vpndetection.ts` and the `lib` folder into your site's repository, then:

```bash
npm install vpndetection zod
npm install --save-dev @netlify/edge-functions @netlify/functions
```

If your build type-checks the whole repository, set `allowImportingTsExtensions` to `true` in `tsconfig.json`, or leave `netlify` and `lib` out of it.

Add `VPNDETECTION_API_KEY` under **Project configuration** > **Environment variables**, with **Functions** among its scopes, and push. Nothing goes into `netlify.toml`, because the function names its own paths, which are all of them.

**Check what your framework does at the edge.** Netlify runs the edge functions that a framework generates before yours. Where one of them answers the request itself, as Next.js middleware can with a redirect, or SvelteKit and Astro when they render at the edge, this check never gets its turn. Have those pages rendered in ordinary functions, or call the check from the framework's own middleware.

## A raffle, one ticket each

A rowing club raffles off a boat trip on its site, one free ticket per person. Members read the site from wherever they like, VPN or not, so the club sets `ACTION` to `log` and only the ticket form looks at what the edge function found:

```ts
// netlify/functions/ticket.mts
import type { Config } from '@netlify/functions';

import { readVisitor } from '../../lib/record.ts';

export const config: Config = { path: '/api/ticket', method: 'POST' };

function decide(request: Request): 'allow' | 'ask' | 'refuse' {
    const visitor = readVisitor(request.headers)?.result;
    if (visitor === undefined || visitor.is_relay) {
        return 'allow';
    }
    if (visitor.is_tor) {
        return 'refuse';
    }
    return visitor.is_vpn ? 'ask' : 'allow'; // ask: the ticket comes by email, to an address nobody used yet
}

export default function ticket(request: Request): Response {
    return Response.json({ ticket: decide(request) });
}
```

The note travels in a request header, `x-vpndetection`, to your functions and to any server you proxy to:

```json
{"ip":"149.102.224.43","matched":true,"signals":["vpn"],"result":{"ip":"149.102.224.43","is_vpn":true,"is_relay":false,"location":{"country":"US"}}}
```

That is shortened. `result` is the whole [API answer](https://docs.vpndetection.io/api?utm_source=readme&utm_medium=referral&utm_campaign=netlify-plugin), and a field that's missing from it is one [your key doesn't answer](https://docs.vpndetection.io/get-started/plans-and-fields?utm_source=readme&utm_medium=referral&utm_campaign=netlify-plugin#a-missing-field-is-not-false). `error` takes its place when no answer came.

The edge function throws away any `x-vpndetection` header a visitor sends. There are two gaps: a page that your framework answered at the edge first, and a day when Netlify can't run the edge function and serves the site without it. A forged header then arrives as it was sent. So ask for more because of the header, and never let somebody in because of it.

## Refuse more, or fewer

`BLOCK` is `vpn,tor` until you change it. These are the words it knows:

| Signal | Who comes from there | Your key |
| --- | --- | --- |
| `vpn` | people on a VPN service, and on VPN servers somebody runs for themselves | any |
| `tor` | people on Tor | any |
| `relay` | iPhone users with iCloud Private Relay, offices behind a company gateway | any |
| `hosting` | servers: scripts and bots, but also webhooks and uptime monitors | a paid plan |
| `pubproxy` | whoever uses an open proxy | a paid plan that includes it |
| `resproxy` | whoever rents a home connection as a proxy, and the home's own people | a paid plan that includes it |
| `mobproxy` | the same with a phone's connection, whose address many phones share | a paid plan that includes it |
| `dcproxy` | proxies that run in a datacenter | a paid plan that includes it |
| `ispproxy` | proxies that run in a datacenter on an internet provider's addresses, so they look like homes | a paid plan that includes it |
| `smtp` | addresses with a mail server on them, which homes and phones hardly ever have | a paid plan that includes it |

[Pricing](https://vpndetection.io/pricing?utm_source=readme&utm_medium=referral&utm_campaign=netlify-plugin) says which paid plan answers what. Naming one your key doesn't answer does no harm: it never matches, and the log mentions it.

An iPhone on [iCloud Private Relay](https://docs.vpndetection.io/guides/relays?utm_source=readme&utm_medium=referral&utm_campaign=netlify-plugin) can look like a server or a proxy, so only `relay` decides about it. The proxy signals are riskier on phone networks, where thousands of people share an address and one of them running a proxy app is enough to mark it. And `hosting` meets machines you want: payment webhooks, monitors, search engines. A crawler that its owner vouches for gets in where your key's answers have a `bot` object, and for the rest there are `ALLOW_PATHS` and `ALLOW_IPS`.

## Settings

Set these where you put the key, with the same **Functions** scope, and deploy again. Netlify doesn't hand an edge function what `netlify.toml` sets.

| Variable | Default | What it does |
| --- | --- | --- |
| `VPNDETECTION_API_KEY` | | your key |
| `BLOCK` | `vpn,tor` | the signals to act on. Set to nothing, it acts on nobody |
| `ACTION` | `block` | `block` refuses with a `403`, `log` lets the visitor in, marked |
| `ALLOW_PATHS` | | path prefixes to skip, such as `/webhooks/, /robots.txt` |
| `ALLOW_IPS` | | addresses and ranges that are never checked, such as `203.0.113.7, 2001:db8::/32` |
| `BLOCK_MESSAGE` | | your own sentence for a refused visitor |
| `FORWARD` | `true` | whether your functions get the answer |
| `FAIL_CLOSED` | `false` | `true` refuses whoever couldn't be looked up |
| `TIMEOUT_MS` | `2500` | the longest a lookup may hold up a request |
| `CACHE_TTL` | `3600` | how many seconds an answer is kept |

A path has to stay inside the prefix that `ALLOW_PATHS` names. `/webhooks/..%2Fadmin` is checked although it starts with an allowed prefix, and `/webhooks/group%2Fproject` isn't.

If a request carries `X-Original-URL`, `X-Rewrite-URL`, `X-Script-Name`, `SCRIPT_NAME` or `PATH_INFO`, your server may serve a different page. In that case `ALLOW_PATHS` doesn't skip the check. An address in `ALLOW_IPS` still goes through.

## Costs and failures

An address costs one lookup an hour in each Netlify region that serves it, because the copies of the function there share a cache. A new deploy empties it. Pictures and stylesheets are checked like pages, and usually cost nothing more, since the page before them already paid.

No answer means the visitor gets in, and the header's `error` says what went wrong: `network`, `quota_exceeded` or `unauthorized`. Set `FAIL_CLOSED` to turn that around. While the API is down, or your quota is used up, the function asks only once every half a minute, so your pages stay fast. If a setting's value makes no sense, nobody is checked until you fix it, and the edge function's log says which one.

## What it sends

The visitor's address and your key, to `https://api.vpndetection.io`. Form contents, cookies and URLs aren't part of it.

## Try it locally

`npm install`, then `npx netlify-cli dev` with your key in `.env`. Every visitor is `127.0.0.1` there and gets in. `npm test` checks the function against a stand-in for the API, with addresses of every kind.

## Other Libraries

There are official VPNDetection client libraries available for many languages including PHP, Python, Go, Java, Ruby, and many popular frameworks such as Django, Rails, and Laravel. See our GitHub at https://github.com/vpndetection-io for more.

## About VPNDetection

VPN Detection API: Accurate anonymity detection identifying VPNs, residential proxies, hosting servers, Tor nodes, CDNs, relays and more.

[<picture><source media="(prefers-color-scheme: dark)" srcset="https://s3.vpndetection.io/vpndetection-public/brand/logo-dark.svg"><img src="https://s3.vpndetection.io/vpndetection-public/brand/logo.svg" alt="VPNDetection" height="40"/></picture>](https://vpndetection.io/?utm_source=readme&utm_medium=referral&utm_campaign=netlify-plugin)

## License

This project is licensed under the [MIT License](LICENSE).

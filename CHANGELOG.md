# Changelog

What each release changed for you, newest first. Each line is a commit's summary, linked to its full description and diff.

## 1.0.11 - 2027-01-02

### Fixes

- Check visitors who ask for `/assets/img%c0%ae%c0%ae%00x` when `ALLOW_PATHS` names `/assets`. Some older servers read that as the folder above, and it skipped the check, as it did with full-width dots. ([`3739f2f`](https://github.com/vpndetection-io/netlify-plugin/commit/3739f2fdedd5ee081b87ffa29fd9568a7f80a4eb))

## 1.0.10 - 2027-01-02

### Fixes

- Check visitors who ask for `/assets../admin` when `ALLOW_PATHS` names `/assets`. A server that maps the path to a folder can open the one above it. A folder name further down that ends in two dots counts too, and so do more ways to end a path early, such as `/files/.%00x`. ([`f7d1902`](https://github.com/vpndetection-io/netlify-plugin/commit/f7d1902d238049bd48e71df439c079e0188f34d6)) ([`fe9eadf`](https://github.com/vpndetection-io/netlify-plugin/commit/fe9eadff7e8118fa6588e3095488c313f83c0e01))

## 1.0.9 - 2027-01-01

### Fixes

- Check visitors on a path in `ALLOW_PATHS` when the request carries `X-Script-Name`, `SCRIPT_NAME` or `PATH_INFO`, which can send your server to another page. More ways to write a path that leaves an allowed folder are checked too. ([`c970ed0`](https://github.com/vpndetection-io/netlify-plugin/commit/c970ed0061765fd7ec8b06292436e7a0ef69eace))

## 1.0.8 - 2026-12-31

### Fixes

- Check visitors even on a path in `ALLOW_PATHS` when `X-Original-URL` or `X-Rewrite-URL` can send them to another page. The check also covers more ways to write a path that can leave the allowed folder. ([`ba6478c`](https://github.com/vpndetection-io/netlify-plugin/commit/ba6478cef6a3aec2e9b51fc26342bc429e300c27))

## 1.0.7 - 2026-12-31

### Fixes

- Look up one more spelling of a path that can step out of `ALLOW_PATHS`, such as `/webhooks/%E9.%E9.%FFadmin`. It was let through with no lookup, though some servers read the parent folder in it. A file name whose initials are written in KOI8-R can be looked up now too ([`f1dbd11`](https://github.com/vpndetection-io/netlify-plugin/commit/f1dbd117d512b1b70f266d0fda8d52e05c766d1b))

## 1.0.6 - 2026-12-30

### Fixes

- Look up three more spellings of a path that can step out of `ALLOW_PATHS`, such as `/webhooks/.%80.%E9admin`. They were let through with no lookup, though some servers read the parent folder in them ([`cc27208`](https://github.com/vpndetection-io/netlify-plugin/commit/cc27208939cded1cf1e8edd34d18ff3fda7b7857), [`5d961fa`](https://github.com/vpndetection-io/netlify-plugin/commit/5d961faa5f789d1522ecc5eef53c6d0902817473))
- Leave names of emoji written as `%ud83d%ude00` alone under `ALLOW_PATHS`. One such as `😀.😀.😀x.pdf` was looked up, and its visitor could be refused ([`cc27208`](https://github.com/vpndetection-io/netlify-plugin/commit/cc27208939cded1cf1e8edd34d18ff3fda7b7857), [`5d961fa`](https://github.com/vpndetection-io/netlify-plugin/commit/5d961faa5f789d1522ecc5eef53c6d0902817473))
- Take a `VPNDETECTION_BASE_URL` with an empty login, such as `https://@api.example.com`. It was refused as one with an `@` in its path ([`cc27208`](https://github.com/vpndetection-io/netlify-plugin/commit/cc27208939cded1cf1e8edd34d18ff3fda7b7857), [`5d961fa`](https://github.com/vpndetection-io/netlify-plugin/commit/5d961faa5f789d1522ecc5eef53c6d0902817473))

## 1.0.5 - 2026-12-30

### Fixes

- Look up more paths that can step out of `ALLOW_PATHS`, such as `/webhooks/..%E9admin`. They were let through with no lookup, though some servers read `/admin` or its parent folder in them ([`29661c8`](https://github.com/vpndetection-io/netlify-plugin/commit/29661c8e87b88967138f537be869e19c2b7f1958), [`2950d6f`](https://github.com/vpndetection-io/netlify-plugin/commit/2950d6fab122e0ddbb028f409467abb62b556178), [`771e791`](https://github.com/vpndetection-io/netlify-plugin/commit/771e791d4e4f1d20f7d605fabb8a8d452b111910))
- Leave more ordinary names alone under `ALLOW_PATHS`. One such as `. notes.txt` or `5¥. Sale.pdf` was looked up, and its visitor could be refused ([`29661c8`](https://github.com/vpndetection-io/netlify-plugin/commit/29661c8e87b88967138f537be869e19c2b7f1958), [`2950d6f`](https://github.com/vpndetection-io/netlify-plugin/commit/2950d6fab122e0ddbb028f409467abb62b556178), [`771e791`](https://github.com/vpndetection-io/netlify-plugin/commit/771e791d4e4f1d20f7d605fabb8a8d452b111910))

## 1.0.4 - 2026-12-29

### Fixes

- Check more paths that can step out of `ALLOW_PATHS`, such as `/webhooks/..%ff/admin` or one with an invisible character between its dots. They were let through with no lookup, though some servers read `/admin` in them ([`dcc80fb`](https://github.com/vpndetection-io/netlify-plugin/commit/dcc80fbfce2bc48f23a61a468ccb13a926ac6e16)) ([`0e14969`](https://github.com/vpndetection-io/netlify-plugin/commit/0e1496959fb176fe9a2c01d90f52867ed1e4b940)) ([`dc82c54`](https://github.com/vpndetection-io/netlify-plugin/commit/dc82c5473369f88cf0f5c61e9e941f6afc78b7b7)) ([`5ee0420`](https://github.com/vpndetection-io/netlify-plugin/commit/5ee042045c0b772b7f317f9f5aeca4cb1ec4ccba))
- Name a `VPNDETECTION_BASE_URL` with an `@` in its path as a wrong setting. The vpndetection library refuses one since 6.5.1, which the last release took, and no visitor was checked ([`dcc80fb`](https://github.com/vpndetection-io/netlify-plugin/commit/dcc80fbfce2bc48f23a61a468ccb13a926ac6e16))

## 1.0.3 - 2026-12-29

### Fixes

- Take vpndetection 6.5.1, which refuses a base URL that has an `@` past its host ([`d3236af`](https://github.com/vpndetection-io/netlify-plugin/commit/d3236afb7f5e2dae8cedaf34b3c95c150c4d1c45))

## 1.0.2 - 2026-12-28

### Fixes

- Check a path under an `ALLOW_PATHS` prefix that spells a dot or a slash with a look-alike, such as `/webhooks/%e2%80%a5/admin` or one with full-width dots: it was let through with no lookup, though some servers read `/admin` in it ([`dbe6b16`](https://github.com/vpndetection-io/netlify-plugin/commit/dbe6b1668f64d21055e205deb535d0042c340b0d)), ([`10ae52f`](https://github.com/vpndetection-io/netlify-plugin/commit/10ae52f7de962bcd84b846e27f4decfe889a1ea5))

## 1.0.1 - 2026-12-28

### Fixes

- Check a path under an `ALLOW_PATHS` prefix that spells a dot or a slash in a way some older servers still read, such as `/webhooks/%c0%ae%c0%ae/admin` or `/webhooks/%u002e%u002e/admin`: it was let through with no lookup ([`3581841`](https://github.com/vpndetection-io/netlify-plugin/commit/3581841e3e285aa6d266a0f7694a3c87eec97fc2)) ([`422c53f`](https://github.com/vpndetection-io/netlify-plugin/commit/422c53f1790c2f85ba766906981718a5150abdff))
- Say in the log when a lookup is answered as a bad request, as with a wrong `VPNDETECTION_BASE_URL`. Nobody was checked and nothing said so ([`3581841`](https://github.com/vpndetection-io/netlify-plugin/commit/3581841e3e285aa6d266a0f7694a3c87eec97fc2)) ([`971a4bb`](https://github.com/vpndetection-io/netlify-plugin/commit/971a4bb888f1621742b42fb7b531d7698788b0f6))
- Take SDK 6.5.0 ([`4e915ad`](https://github.com/vpndetection-io/netlify-plugin/commit/4e915ad5602c98775b49152a968b5746af1fb8f6))

## 1.0.0 - 2026-12-28

### Features

- Refuse visitors on a VPN or Tor in an Edge Function in front of any Netlify site, or let them in and have your functions read what they're behind ([`b01ce93`](https://github.com/vpndetection-io/netlify-plugin/commit/b01ce93c24c5f8f0dd0b20102423ca5c93c14bc6))

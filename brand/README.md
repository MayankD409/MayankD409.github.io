# brand

The Memoji the site uses as its favicon, and copies of it to use as a profile
picture everywhere else. `memoji.png` is the source; `node scripts/favicons.mjs`
makes the rest from it, along with the favicons in `public/`.

| File               | Where it goes                                                                    |
| ------------------ | -------------------------------------------------------------------------------- |
| `memoji.png`       | the source: the Memoji in the middle of a clear 420 px square                    |
| `profile-400.png`  | your picture on GitHub, LinkedIn, X and the like                                 |
| `profile-512.png`  | the same, for sites that ask for 512 px                                          |
| `profile-bump.gif` | the favicon's fist bump, for anywhere that plays a GIF: Slack, Discord, a README |

The profile pictures sit on the site's white (`--bg` in tokens.css) and leave
room for a circle crop. The Memoji only exists at 420 px, so nothing here goes
past 512; any bigger and it would look soft.

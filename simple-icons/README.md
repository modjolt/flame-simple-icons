# pawelmalak/flame: Brand icons from Simple Icons for Flame apps and bookmarks (si:github)

_In the author's words:_ Simple Icons for app and bookmark icons (Flame issue #364 '[Feature Request] Implement Simple Icons': 'simpleicons.org have ALL the icons we could possibly want! And all are SVG!'; a comment suggests Dashy's simple-icons support): an app or bookmark icon written as si:<slug> (for example si:github), or si-<slug> as in Dashy, shows that brand's Simple Icons SVG in Flame's icon colour and size, exactly like a Material Design icon; an unknown slug falls back the way an unknown mdi name does (the cancel icon); mdi icon names and custom uploaded icons render exactly as before. Uses the simple-icons npm package (CC0-1.0), loaded only when such an icon is shown.

## What it does

**Benefit:** in Flame, type a **brand icon from [Simple Icons](https://simpleicons.org)** into the icon field of an app or bookmark, for example `si:github`, and Flame draws the GitHub logo, in your theme's colour and at the same size as its Material Design icons. Over 3,400 brands are available.

**Syntax** (in the app or bookmark form's icon field, where you would type an mdi name):

| You type | Flame shows |
|---|---|
| `si:github`, `si:docker`, `si:homeassistant` | that brand's Simple Icons logo |
| `si-github` | the same (the spelling Dashy uses, suggested in the issue thread) |
| `book-open-blank-variant`, `docker` | the Material Design icon, as before |
| an uploaded image or SVG | your uploaded icon, as before |
| `si:` with a slug that does not exist | the "cancel" icon, the same fallback as a misspelt mdi name |

- The slug is the one shown on simpleicons.org (lower case letters and digits, e.g. `nextcloud`, `jellyfin`, `githubactions`).
- Brand icons are drawn in one colour (your theme's primary colour), like the mdi icons around them, not in the brand's own colour.
- The Simple Icons data is loaded only when a page shows an `si:` icon; a dashboard without one loads nothing extra.

![Apps and bookmarks with Simple Icons next to mdi icons (tron theme)](images/home-tron-theme.png)

![The same page in Flame's default theme; "Typo" is an unknown slug and shows the fallback icon](images/home-default-theme.png)

- **Verified on:** Flame **v2.4.0** (commit `069b6690d9fa`, the latest release, 2026-04-24), Node 22.22.1 on macOS arm64 (Flame's Dockerfile uses Node 20; the sqlite3 native module, the client build and the checks all work on 22). `master` is two commits past v2.4.0 and changes only the Dockerfile, so the patch applies there too. This changes your own copy of Flame.

**Checks** (each starts the built Flame server on 127.0.0.1 with a fresh, temporary data folder, logs in with a password made up for the run, adds apps and bookmarks through Flame's own API, and reads the home page in headless Chrome):

- `simple-icons-render` (proof, fails without the mod): apps with `si:github`, `si:docker` and `si-gitlab`, and bookmarks with `si:github` and `si:docker`, show an SVG whose path is exactly the Simple Icons 16.40.0 path for that slug (`checks/simple-icons-paths.json`); each is the same element with the same attributes, size and colour as the mdi icon next to it; the mdi `docker` icon is still the mdi one; an unknown slug renders exactly the same SVG as an unknown mdi name.
- `stock-icons-unchanged` (guard): six apps and five bookmarks (mdi names, an unknown mdi name, uploaded PNG and SVG icons, no icon) render the same HTML and the same boxes as stock v2.4.0 (`checks/stock-baseline.json`, recorded from the untouched release with the same script and data; stable over repeated runs).
- The app's own tests: Flame has none (the client's `react-scripts test` finds no test files; the server has no test script). `modjolt test` ran it on stock and with the mod: no tests exist, so it proves nothing either way. `tsc --noEmit` and `eslint` are clean; the changed component is formatted with Flame's Prettier config.

**Limits**

- The first `si:` icon on a page loads the whole Simple Icons set once (one extra file, about 2.2 MB gzipped, 5.4 MB unpacked), then your browser reuses it. The main bundle grows by about 1 kB gzipped (829.6 kB vs 828.6 kB). Until it arrives (a moment on a local network) the brand icon space is empty.
- One colour only (the theme's primary colour); the brand's own colour is not used.
- Slugs follow the Simple Icons version installed (16.40.0). Simple Icons removes some brands over time at their owners' request; a removed slug then shows the fallback icon.
- `si:` works wherever Flame draws an mdi name for an app or bookmark; Docker/Kubernetes labels such as `flame.icon=si:docker` go through the same rendering but are not covered by a check.
- The icon field and forms are unchanged: there is no brand search or preview; you type the slug.

## Get this feature

_No link to this mod has been added yet, so there is no request to paste. Its author adds one when they publish it (`modjolt export simple-icons --url <its GitHub address, pinned to a commit>`)._

## What changes

- `client/src/components/UI/Icons/Icon/Icon.tsx` (recognises `si:<slug>` / `si-<slug>`, loads `simple-icons` on demand, draws its path through the same mdi `Icon` component; unknown slugs fall back to the cancel icon)
- `client/src/utility/iconParser.ts` (3 lines: passes `si:` names through unchanged instead of turning them into an mdi name)
- `client/package.json`, `client/package-lock.json` (the new dependency)

62 lines added, 3 removed, 4 files.

**Dependency added:** [`simple-icons`](https://www.npmjs.com/package/simple-icons) `^16.40.0` (locked at 16.40.0) in the client, licence **CC0-1.0**, no dependencies of its own, no install script. The client build bundles it as a separate file, loaded only when needed.

Flagged by the automatic screen (shown again before you approve):

- dependencies or install scripts (client/package-lock.json, client/package.json)
- names a new network address: registry.npmjs.org (client/package-lock.json)
- names a new network address: opencollective.com (client/package-lock.json)
- names a new network address: github.com (client/package-lock.json)
- runs other programs or evaluates code (client/src/components/UI/Icons/Icon/Icon.tsx)

(The addresses are the npm download URL and the package's funding links in the lock file; the running app contacts none of them. "Evaluates code" is the on-demand `import('simple-icons')`.)

## Compatibility and verification

| Field | Value |
|---|---|
| Upstream source | https://github.com/pawelmalak/flame.git |
| Base / mod version | v2.4.0 (`069b6690d9fa`) / mod `0efb727b9ce9` |
| Last tested | VERIFIED on v2.4.0 · darwin-arm64 · Node 22.22.1 · 2026-12-12 |
| Behavioral checks | `simple-icons-render` (fail without the mod, pass with it); guards: `stock-icons-unchanged` (must not change) |
| Application regression coverage | Flame has no automated tests (`modjolt test` found none to run); the guard check compares rendered apps and bookmarks with stock |
| Runtime | `modjolt use --link` gives you a `flame` command that builds the client and starts the server of the last verified copy (port and password from Flame's `.env`, or `PORT=… PASSWORD=… flame`) |
| Permissions and trust | Someone else's code. Nothing of it runs before your own approval. Its checks, dependency install and build then run in the macOS sandbox: your home folder, other projects and drives closed, writes only inside the app copy, no network (the dependency download alone reaches package registries, with no install scripts). The app then runs with your own rights |
| Dependencies | `simple-icons` 16.40.0 (CC0-1.0), client only |

Author-reported evidence; your agent runs every check again on your copy before the mod is used. A passing check proves the behaviour it tests, not that the code is safe or bug-free. This is not a security certification.

## Make it yours

```text
Extend this mod with my idea: <your idea>. Keep simple-icons as a pinned parent, verify my new behavior independently and prepare my extension for sharing without publishing it yet.
```

## Update or remove

Ask your agent to update pawelmalak/flame or remove this mod. An update carries the mod to the new release and checks it again; if it cannot be made green, your copy stays as it was. `modjolt undo` goes back one step. This covers the app's code only; data the app stored while the mod ran stays (here: apps and bookmarks whose icon is an `si:` name show the cancel icon once the mod is removed).

## Credits and license

- Flame is made by Paweł Malak and the Flame contributors (MIT); all credit for the app goes to its authors. The request is [pawelmalak/flame#364 "[Feature Request] Implement Simple Icons"](https://github.com/pawelmalak/flame/issues/364); carbon-C0DE suggested following Dashy's Simple Icons support, whose `si-` spelling this mod also accepts.
- Icons: [Simple Icons](https://simpleicons.org) by the Simple Icons contributors, CC0-1.0. Brand names and logos are trademarks of their respective owners; their use here does not imply endorsement, and some brands set their own usage guidelines (see the Simple Icons disclaimer).
- Upstream: [pawelmalak/flame](https://github.com/pawelmalak/flame.git), MIT; its notice: [UPSTREAM-LICENSE](UPSTREAM-LICENSE). The code change is a modification of pawelmalak/flame and is shared under its licence.
- This mod: ModJolt
- Independent mod, not endorsed by the pawelmalak/flame project. Made with ModJolt (this line may be removed; licence notices stay).

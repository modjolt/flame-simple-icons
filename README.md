# Flame: brand icons from Simple Icons

<!-- modjolt:generated start -->
<img src="images/modjolt-mark.png" alt="ModJolt" width="160">

**Official [ModJolt](https://github.com/modjolt/modjolt) mod.** ModJolt: you describe the feature you want in an app, Claude Code builds it, and ModJolt keeps it working when the app updates. Not endorsed by the Flame project.

![Flame home page with GitHub, Docker, GitLab, Home Assistant, Jellyfin and Nextcloud brand icons next to Material Design icons](images/home-default-theme.png)

Type `si:github`, `si:docker` or any [Simple Icons](https://simpleicons.org) slug as an app or bookmark icon in [Flame](https://github.com/pawelmalak/flame) **v2.4.0**, and Flame draws that brand's logo, like its Material Design icons.

**Asked for in** [flame #364](https://github.com/pawelmalak/flame/issues/364) ([our answer](https://github.com/pawelmalak/flame/issues/364#issuecomment-7654950478)).

## Install

**Runs on macOS.** Its checks need a browser, so they do not run on a Mac: ModJolt adds the mod and marks it NOT CHECKED ON THIS MAC. Not tried on Linux yet.

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** Paste:

```text
Give me pawelmalak/flame with this exact mod: https://github.com/modjolt/flame-simple-icons/tree/ccf77e23c885a7f4c6d314b9dcee92f80ea42f14/simple-icons and nothing else. Its dependencies are in two folders, so set the install command to `npm ci && npm ci --prefix client` before installing. Use ModJolt from its Claude Code plugin; if ModJolt is not installed, stop and ask me to run /plugin install modjolt --marketplace modjolt/modjolt first. Use a fresh copy of the flame version the mod names. Show me what the mod changes and stop for my own approval before any third-party code runs. Then open the working app.
```

Nothing from the mod runs until you approve it in your own terminal. The link is pinned to commit `ccf77e23c885a7f4c6d314b9dcee92f80ea42f14`.

## What it does and does not do

An app or bookmark icon written as `si:<slug>` (or Dashy's `si-<slug>`) shows that brand's Simple Icons logo in your theme's colour and Flame's icon size; an unknown slug shows the same cancel icon as a misspelt mdi name. Material Design names and uploaded icons render exactly as before (checked against stock Flame). Icons are one colour, not the brand's own; there is no brand search or preview in the forms. The icon set (`simple-icons`, CC0-1.0; brand trademarks belong to their owners) loads only when a page shows an `si:` icon: about 2.2 MB gzipped the first time. Verified on v2.4.0 only. It changes your own local copy of Flame. It answers [flame#364](https://github.com/pawelmalak/flame/issues/364).

**Create.** Ask Claude to extend this mod and keep these checks. That stays on your machine until you share it.

**Share.** A mod you publish is a community mod under your name. It is not an official ModJolt mod.

## Checks and the tested code

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. Installed, built and the feature tried on a Mac, 2026-12-15, with ModJolt 0.4.0-rc.6. | Its checks need a browser and do not run on a Mac when you add the mod. They passed on the maintainers' Mac when the mod was saved, 2026-12-12. Code: Flame v2.4.0, mod tree `ccf77e23c885a7f4c6d314b9dcee92f80ea42f14`. Evidence: `simple-icons/images/home-default-theme.png` in that tree. Checks: `simple-icons-render` and `stock-icons-unchanged`. |
| Linux | The app can run on Linux. | Not recorded. Its dependencies install in client/; 0.4.0-rc.4 adds subfolder installs (`npm ci --prefix client`), not yet re-verified for this mod. |

Checked with Node.js 22. Install, in both package folders: `npm ci && npm ci --prefix client` (set it with `modjolt config install`). Builds the app before its checks. On a Mac the icons were tried in Flame's built page with sample data, without its server.

## Licence

Independent mod, not endorsed by the Flame project; the code change follows Flame's MIT licence ([UPSTREAM-LICENSE](simple-icons/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

Made with [ModJolt](https://github.com/modjolt/modjolt). Make the feature. Keep the change. Share the feature, not the fork.
<!-- modjolt:generated end -->

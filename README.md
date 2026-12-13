# Flame: brand icons from Simple Icons

> **Official ModJolt catalog mod.**

Type `si:github`, `si:docker` or any [Simple Icons](https://simpleicons.org) slug as an app or bookmark icon in [Flame](https://github.com/pawelmalak/flame) **v2.4.0**, and Flame draws that brand's logo, like its Material Design icons.

![Flame home page with GitHub, Docker, GitLab, Home Assistant, Jellyfin and Nextcloud brand icons next to Material Design icons](images/home-default-theme.png)

## Try this mod

**Where it works** (ModJolt 0.4.0-rc.3, adding this mod as someone else's code):

| System | This mod | How we know |
|---|---|---|
| macOS (Apple silicon) | Not supported in 0.4.0-rc.3 | Its checks drive a browser, and on macOS ModJolt starts no browser for someone else's code. After your approval the import stops with the reason; `modjolt abort` leaves the mod out. |
| Linux | Not yet verified | Tried by the maintainers, not verified yet: its dependencies install in client/; for someone else's code 0.4.0-rc.2 installs dependencies only at the app's top folder, in its two isolated steps, and no accepted install form reaches a second lock file in a subfolder (a cd, --prefix or workspace link is refused; build and checks run without network), so this needs a ModJolt change (backlog E60). |

Build notes: Node.js 22. Builds the app before its checks.

For Linux: paste this into Claude Code on a Linux machine. This mod is not yet verified on Linux; browser checks of someone else's mods are verified there only in the maintainers' virtual machines, never on real hardware. On a Mac it stops after your approval (see above).

```text
Give me pawelmalak/flame with this exact mod: https://github.com/modjolt/flame-simple-icons/tree/ccf77e23c885a7f4c6d314b9dcee92f80ea42f14/simple-icons and nothing else. If ModJolt is not installed, get it only from its official release https://github.com/modjolt/modjolt/releases/tag/v0.4.0-rc.3 and, before installing, verify the release and asset attestations with gh and check that the archive's SHA-256 is 0157dd5af28eb511f6777d3ef3fb35b0e6e86d9928a8ddb3c059999b18410053. Use a fresh copy of the Flame version the mod names. Show me what the mods change and stop for my own approval before any third-party code runs. Then open the working app. Stop if any verification fails.
```

This link is pinned to one exact version (commit `ccf77e23c885a7f4c6d314b9dcee92f80ea42f14`); this page can change, the pinned files can't.

**Before you paste it:**
- Check that the ModJolt link in it really is `github.com/modjolt/modjolt`. An attestation shows the file came from that release; it doesn't make the code safe.
- It needs Claude Code on macOS (Apple silicon) or Linux ([see PLATFORMS](https://github.com/modjolt/modjolt/blob/main/docs/PLATFORMS.md)), Node.js 22, git, the GitHub CLI (`gh`) signed in to any GitHub account (to verify the release), on Linux also bubblewrap and Chromium from the distribution (not a snap), and a few GB free ([full list](https://github.com/modjolt/modjolt/blob/main/docs/QUICKSTART.md)).
- Use a test setup: the customised app runs with your own rights, and undo restores code, not data.

**What it does and doesn't do:** An app or bookmark icon written as `si:<slug>` (or Dashy's `si-<slug>`) shows that brand's Simple Icons logo in your theme's colour and Flame's icon size; an unknown slug shows the same cancel icon as a misspelt mdi name. Material Design names and uploaded icons render exactly as before (checked against stock Flame). Icons are one colour, not the brand's own; there is no brand search or preview in the forms. The icon set (`simple-icons`, CC0-1.0; brand trademarks belong to their owners) loads only when a page shows an `si:` icon: about 2.2 MB gzipped the first time. Verified on v2.4.0 only. It changes your own local copy of Flame. It answers [flame#364](https://github.com/pawelmalak/flame/issues/364).

**[What it changes, its checks and evidence →](simple-icons/README.md)** · **Did it work for you? [Tell us](https://github.com/modjolt/modjolt/issues/new?template=it-worked.yml&title=Worked%3A%20modjolt/flame-simple-icons%20on%20%3Csystem%3E)** (two minutes, optional) · Problems with this mod: open an issue here (no tokens, private URLs or credentials). ModJolt itself: [its repository](https://github.com/modjolt/modjolt).

Made with [ModJolt](https://github.com/modjolt/modjolt): *Don't rebuild it. Make it yours.* Independent mod, not endorsed by the Flame project; the code change follows Flame's MIT licence ([UPSTREAM-LICENSE](simple-icons/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

---

**This is a ModJolt mod:** one feature for your own copy of Flame, with the checks that show it works and the exact version it was built on. [ModJolt](https://github.com/modjolt/modjolt) brings game-style modding to the open-source apps you use every day, powered by AI: create features, install and combine other people's mods, share your own, and keep them working as the app evolves.

**[More mods in the catalog →](https://github.com/modjolt/modjolt#the-catalog)** · **[Make your own →](https://github.com/modjolt/modjolt#what-would-you-change)** · *Make the feature. Keep the change.*

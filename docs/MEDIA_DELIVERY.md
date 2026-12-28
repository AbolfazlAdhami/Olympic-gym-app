# Temporary exercise media delivery

## Current files

The `develop` branch contains `media/images/` and `media/videos/`: 1,324 images and 1,324 GIFs. Every `image` and `gif_url` relative path in `data/exercises.fa.json` has a matching file under `media/` in the local checkout. Directory disk usage is about 11 MB of images and 125 MB of GIFs. These are source-directory sizes, not a measured APK saving.

The published Myket build used bundled media. In the current workspace the `apps/mobile/assets/images` and `videos` folders are absent, while the files remain under root `media/`. The mobile resolver now uses a commit-pinned GitHub raw URL. A new release still requires public reachability tests on a real device and a measured Myket build size.

## Interim GitHub path

GitHub can be a temporary public file source **if the repository/files are reachable without authentication from target devices and networks**. The supplied tree URL is a page for people, not a direct media URL. Resolve the existing relative paths against a version-pinned file base such as:

```text
https://raw.githubusercontent.com/AbolfazlAdhami/Olympic-gym-app/<release-commit>/media/
```

For example, `images/0001-2gPfomN.jpg` becomes `<base>/images/0001-2gPfomN.jpg`. Pin `<release-commit>` to the tested commit, not a moving `develop` branch. Do not embed a private GitHub token in the mobile app or call the GitHub API once per asset. If public raw URLs are not reachable or reliable, keep the bundled release until VPS storage is ready.

This is a temporary delivery channel. GitHub's [acceptable use policy](https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies) allows throttling file hosting for excessive use. Do not assume GitHub Pages is a commercial media CDN; its [published limits and usage terms](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) are separate from raw repository files.

## Release design

1. Keep one published catalog release with stable exercise IDs, schema version, checksum and relative media paths. The API or release manifest supplies the media base URL and release identifier; the app does not hardcode a hosting domain into each exercise record.
2. Before release, verify all catalog paths against the pinned Git commit and fetch representative JPG/GIF URLs from a real Android device on target networks. Check status, content type, size, redirects, load time and caching behavior.
3. Test remote loading against the current source checkout; it has no local bundled exercise-media fallback. Capture failures and network cost without logging user activity or health data. Keep the previously published app release available for rollback.
4. After device verification, ship the smaller build. Cache recently viewed exercise images/GIFs on disk; an uncached first view needs internet and has a clear retry state.
5. Keep the last compatible release and media accessible during rollout. Complete the [Myket upgrade checks](#myket-upgrade-checks) before distribution. Review source/redistribution rights and attribution before increasing public distribution.

## Myket upgrade checks

The legacy source in `v1-completed` stores local profiles and favorite exercise IDs in `gym-app.db`. Both source branches specify Android package `com.abolfazl.olympicgym`. The current mobile code uses API phone accounts and has no code that opens, imports, or deletes the legacy database. Existing profiles and favorites are unavailable in the new UI. A source comparison on 2026-12-28 found the same 1,324 unique IDs in the legacy mobile seed and the current published catalog source, so saved exercise IDs can still identify the same catalog entries.

1. On a test Android device, install the current Myket build and record its version and version code. Create a test profile and save two exercises by name and ID.
2. Install a release candidate over the existing installation using the same package and signing identity and a higher version code. Keep app storage intact. Record the candidate version code and Android version.
3. Check onboarding, phone/password signup and sign-in, and open the two exercises from the API catalog. Check the fate of the test profile and favorites against the agreed upgrade behavior. Use only test data for the comparison.
4. Before rollout, choose and deliver a way for existing users to access or recover their favorites and communicate what happens to local profiles. If that path is missing or fails the in-place test, keep the current Myket build available and hold the smaller release. Test any recovery path with the same seeded test profile and bookmarks before release.

## Later VPS switch

Upload the same release files to public read-only VPS storage behind HTTPS, keep write credentials private, verify checksums and paths, then change the release manifest/base URL. Support a rollback to the previous host during migration. The program and workout data continue to refer to stable exercise IDs, not GitHub or VPS URLs.

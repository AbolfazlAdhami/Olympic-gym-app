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
5. Keep the last compatible release and media accessible during rollout. Confirm that existing local favorites and catalog IDs still resolve after update. Review source/redistribution rights and attribution before increasing public distribution.

## Later VPS switch

Upload the same release files to public read-only VPS storage behind HTTPS, keep write credentials private, verify checksums and paths, then change the release manifest/base URL. Support a rollback to the previous host during migration. The program and workout data continue to refer to stable exercise IDs, not GitHub or VPS URLs.

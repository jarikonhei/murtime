# Murtime

This repo is the canonical source for both GitHub Pages and the native app.
Make shared changes here. Keep browser behavior independent of Capacitor.
For each shared update run node --test tests/*.cjs, commit on main, then
run npm run publish:both in the sibling jarikonhei/murtime-capacitor clone
after npm ci. This tests and syncs the committed snapshot and publishes main
and gh-pages here plus main in the native project. Check both remote heads.
Native-only changes belong in murtime-capacitor. Never commit signing keys.

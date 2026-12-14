# Nexa Agency

This is a static HTML, CSS, and JavaScript application backed by Firebase Authentication and Cloud Firestore. It has no npm build step.

## Run locally

From this directory, start a local static server:

```powershell
python -m http.server 8766
```

Open `http://127.0.0.1:8766/`. To test the local-only demo workspace, use `http://127.0.0.1:8766/?demo=1`. Demo records stay in that browser and are not uploaded to Firebase.

## GitHub Pages deployment

The workflow in this project's `.github/workflows/pages.yml` publishes only the four runtime files. It runs on pushes to `main` and can also be started from the Actions tab. In repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.

The current Git workspace is the parent `Desktop` directory, which contains unrelated files and projects. Do not publish that entire directory as a public repository. Create a dedicated repository containing only the contents of this `Pro` directory, then enable GitHub Pages with **GitHub Actions**. The parent workspace also has a workflow that can deploy `Pro/`, but the dedicated repository is the safer deployment path.

## Firebase setup

1. Enable Email/Password sign-in in Firebase Authentication.
2. Add the exact deployed GitHub Pages host (for example, `ssalihssalim-ui.github.io`) to Authentication's authorized domains.
3. Create a Firestore database and deploy `firestore.rules` from this directory.
4. Confirm the web configuration in `firebase-config.js` belongs to the intended Firebase project.

The Firebase web API key is a client identifier, not an admin secret. Never put a service-account key or other privileged credential in this static site. Firestore security rules and Firebase Authentication must remain enabled.

QR links are generated from the current site URL, including the GitHub Pages project path. First-scan configuration requires the owner to sign in; public visitors cannot change a QR destination.

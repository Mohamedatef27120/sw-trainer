# Security Policy

SW Trainer is a static app with no accounts. Your answers and progress stay in your own browser: the published app has no server to send them to, and it makes no request to any other site. Two automatic checks guard this on every push: `sw-trainer/tests/public_content.test.js` (nothing personal in the published files, no new network call) and the browser run in `sw-trainer/tests/e2e_test.py` (six separate visitors: none sees another's data, and every request only reads the app's own files).

## Supported version

Only the latest version on `main` is maintained.

## Reporting a problem

[Open an issue](https://github.com/Mohamedatef27120/sw-trainer/issues/new) that says what you found and how to reproduce it. Issues are public, so do not include passwords, API keys or personal data.

## Not vulnerabilities

* `lab/` (ShopLab) contains defects on purpose. They are the training exercise.
* `sw-trainer/server.py` and `lab/server.py` are for your own computer only. They have no login, so do not expose them to a network.

# AI plant doctor test

A web app for iPhone, Android and computers. It opens in demo mode until you add an AI model.

## Put it online (a parent should own the account)
1. Make a free GitHub account and a new public repository. Don't use the student's full name or school.
2. Upload everything in this folder, keeping the `lib` folder.
3. In the repository, open Settings, then Pages. Choose "Deploy from a branch", then `main` and `/ (root)`, and save.
4. After a few minutes GitHub shows the web address. Open it on both phones, then make a QR code from it.

## Add the AI model
1. In Teachable Machine, make an image model with three labels: `healthy`, `thirsty`, `yellow or spotted`.
2. Export it for TensorFlow.js, choose Download, and unzip it.
3. Make a folder called `model` here, with `model.json`, `weights.bin` and `metadata.json` inside.
4. In `settings.js`, change `model: ""` to `model: "model/"`.

## Files the student should know
- `settings.js`: droop level, limits and results. Change this one often.
- `rules.js`: the advice, and the days-until-drooping sum. Be ready to explain it.
- `index.html`: the words on each page. `app.js`: buttons, drawings and the AI.

## Before the fair
- Open the site online once on your demo phone, then open it again, then try airplane mode.
- iPhone: in Safari use Share, then Add to Home Screen. Android: in Chrome use the menu, then Add to Home screen.

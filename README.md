# Word Master — Guess the Word

A small, responsive Hangman-style word guessing game built with vanilla HTML, CSS and JavaScript.

## Play locally
1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. No build step or server is required.

## Publish with GitHub Pages
1. Create a **public** GitHub repository named `word-master-hangman`.
2. Upload `index.html`, `style.css`, `script.js` and this README to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then save.
6. Wait for GitHub Pages to publish the site. Your URL will look like:
   `https://YOUR-USERNAME.github.io/word-master-hangman/`

## Features
- 10 word categories
- Random words and gradually increasing difficulty
- Six-part Hangman drawing
- On-screen responsive alphabet keyboard
- Diamond hints and win rewards
- Level and win tracking
- Local progress saving with `localStorage`
- Pause and restart controls

## Project structure
```text
word-master-hangman/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Notes
- This is a starter HTML5 game project. It does not yet integrate the CrazyGames SDK.
- Before submitting to CrazyGames, review its current developer documentation and implement the required SDK, ad, and gameplay lifecycle integrations.
- Progress is stored locally in the player's browser; it is not synced between devices.

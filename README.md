# PlayGround

<!-- omgithub:readme:start -->
## 🚀 Build, play, and remix with OMGithub

**Created using [OMGithub.com](https://go.ondev.store/).**

[![OMGithub](https://img.shields.io/badge/OMGithub-Open%20project-orange?style=for-the-badge)](https://go.ondev.store/mlokalshat0-dotcom/PlayGround)
[![GitHub](https://img.shields.io/badge/GitHub-Source-181717?logo=github&style=for-the-badge)](https://github.com/mlokalshat0-dotcom/PlayGround)

- 🎮 [Open the project](https://go.ondev.store/mlokalshat0-dotcom/PlayGround).
- ✨ [Remix this project](https://go.ondev.store/mlokalshat0-dotcom/PlayGround?remix=1).
- 💻 [Explore the source](https://github.com/mlokalshat0-dotcom/PlayGround).
- 🛠️ [Check build runs](https://github.com/mlokalshat0-dotcom/PlayGround/actions).
- 🐛 [Report an issue](https://github.com/mlokalshat0-dotcom/PlayGround/issues).
- 👤 [Explore the creator's projects](https://go.ondev.store/mlokalshat0-dotcom).
- 🌍 [Create with OMGithub](https://go.ondev.store/).
<!-- omgithub:readme:end -->

---

# Last Light: Al-Fajr — 3D Iraqi Defense

A self-contained, phone-first 3D defense game set on the Samarra highway at dusk. Lead Sgt. Ali "Falcon" Al-Saadi's Iraqi squad at Checkpoint Fajr against eight escalating waves of the Crimson Column and its named commanders.

## Play

```sh
python3 -m http.server 3002 --bind 127.0.0.1
# open http://127.0.0.1:3002/
```

No build step or network connection is required. Three.js r160 and all fonts are vendored locally.

## Controls

- **Touch**: left thumb joystick to move; hold the right FIRE button to shoot; tap the central strike button to call an airstrike.
- **Keyboard**: WASD / arrow keys to move, Space or J to fire, Q for airstrike, Enter to deploy / advance, Esc for settings.

## Features

- **3D battlefield** — a dusk highway scene with Iraqi flags, checkpoint barriers, guard tower, date palms, dunes and low-poly allied and hostile squads.
- **8-wave campaign** — named commanders, riflemen, runners, flankers, gunners, suicide sappers, heavies and a final colonel, plus an adaptive director and radio advisor. Auto-aim locks the nearest threat, gives attacking hostiles priority, and drops sappers before they reach the checkpoint.
- **Weapons & difficulty** — M4A1, AK-47 Tabuk, Tabuk sniper, RPG-7 and M249 SAW; Recruit, Veteran and Hero difficulties; two airstrikes per wave.
- **English / Arabic** — full live language switching with RTL layout, Arabic typography and translated HUD, radio callouts, results and endings.
- **Settings** — language, difficulty, loadout, sound, graphics quality and best-score reset persist in `localStorage`.
- **Mobile-first UI** — portrait layouts tested from 320×568 to 390×844, safe-area insets, touch controls and a landscape "turn your phone" screen.

## Files

- `index.html` — HUD, start / result / ending cards, settings sheet and controls
- `styles.css` — Iraqi sunset theme, responsive layout and RTL rules
- `app.js` — Three.js scene, character rigs, painted portraits, audio synthesis, campaign logic and localization
- `vendor/` — local Three.js r160 and self-hosted woff2 fonts

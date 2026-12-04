A Parcel for the Fisher

Open the folder via a local server (e.g. `npx serve`, `python -m http.server`, or VS Code Live Server) so Three.js can load the `.glb` models, and needs internet for the Three.js CDN.

Everything you edit is split into individual files under config/:
  config/letter.js    The letter text
  config/locket.js    Locket initials, left/right images, and caption
  config/photos.js    Photo film frames and captions
  config/question.js  The "For you" question card, Yes/No texts, and dodge settings
  config/songs.js     Boombox playlist
  config/ending.js    Caption, polaroid caption, and final screen texts

Put your images in photos/, songs in music/, and 3D models in models/.

Folder layout:
  config/         Editable content files (letter, locket, photos, question, songs)
  styles/         Stylesheets (base.css, modals.css, player.css)
  src/audio/      Web Audio SFX and boombox music player
  src/scene/      Three.js setup, GLB loader, world environment, and interactive entities
  src/ui/         Player controls and gift/ (menu, letter, locket, photos, question)
  src/game/       Shared state and main animation/game loop
  photos/         Your photo files
  music/          Your music files
  models/         Your GLB 3D model files

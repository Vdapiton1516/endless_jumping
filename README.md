# Baby Dragon Runner

A small browser based endless runner. Guide a pixel art baby dragon past obstacles, build your score, and explore changing biomes. The game includes color and classic visual modes, sound effects, a saved high score, and touch controls for phones and tablets. It runs locally without installing dependencies or connecting to a backend.

## Run the game

### Open the file

Open `index.html` in a modern web browser.

### Use a local web server

From this project directory, run:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). Stop the server with `Ctrl+C` in the terminal.

## Controls

- **Jump:** `Space`, `↑`, or `W`; click or tap the game area; or use the on-screen **Jump** button. Hold briefly for a higher jump.
- **Duck:** hold `↓` or `S`, or press and hold the on-screen **Duck** button. While airborne, ducking also makes the dragon fall faster.
- **Start or restart:** press `Enter`, or use a jump control.
- **Sound:** press `M` or use the sound button.
- **Visual mode:** use the **Color / Classic** button.

Avoid obstacles and run as far as you can. Your high score and sound and visual mode preferences are saved in the browser.

## Project files

- `index.html` — page structure and game controls
- `style.css` — layout and styling
- `game.js` — game logic, drawing, and audio

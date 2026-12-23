# Fly To Space

A small vertical-scrolling space shooter that runs in the browser, written in plain JavaScript on an HTML
canvas with no framework or library.

**[Play it here](https://tomchen86.github.io/fly-to-space/)** (needs a keyboard)

I made it on my own as the final project for a JavaScript web programming course in January 2021.

<img src="screenshot.jpg" alt="The player's ship firing two rows of bullets at red enemy ships" width="320">

## How to play

| Key | Action |
|---|---|
| <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> | Move |
| <kbd>Space</kbd> | Shoot (hold it down) |
| <kbd>Enter</kbd> | Restart after GAME OVER |

- You have five lives. After each hit the ship blinks and cannot be hurt for about five seconds.
- Each enemy shot down is worth 10 points, and more of them appear as you go.
- Your ship is upgraded after 60, 200 and 400 enemies, with a new look and more bullets per shot.
- After 50 enemies, a second type starts to arrive in groups of five and drops meteors.

## How it works

- **Drawing:** the canvas is cleared and redrawn on a 10 ms timer. The endless background is one image
  drawn twice, one copy above the other, moving down.
- **Bullets:** each kind of bullet has a fixed-size array that is filled when the game starts. Bullets that
  hit something or leave the screen are reused, so none are created during play.
- **Objects:** the player, enemies, bullets and background are all built on one `component` object that
  handles position, drawing and rectangle collision.

The comments in the code are in Chinese.

## Running it locally

Download the repository and open `index.html` in a browser.

## Credits

- The code is my own coursework. Since 2021, only the HTML file's name and one CSS line, which fits the
  game to the window, have changed.
- The project files do not record where the images and sounds came from. If one of them is yours, please
  open an issue and I will credit or remove it.
- [Claude](https://claude.com/claude-code) wrote this README and helped put the repository together.

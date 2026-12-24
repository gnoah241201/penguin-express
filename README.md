# Penguin Express

Drive a dog sled across a frozen lake, stack wobbly penguins into a tower, and take each one home to the igloo wearing the same colour hat.

![Gameplay](docs/screenshot.jpg)

## Controls

| Action | Keyboard | Touch or mouse |
| --- | --- | --- |
| Steer | WASD or arrow keys | Drag anywhere |
| Whistle to call nearby penguins | Space | Yellow button |
| Pause | Esc or P | Pause button |
| Mute | M | Speaker button |

Orange fish give a speed boost. Ramps give air time. Icebergs knock penguins off the sled.

## Run it

`index.html` is the whole game. Serve the folder with any static server, for example:

```sh
python3 -m http.server
```

Then open `http://localhost:8000`. Three.js 0.170 and the font load from public CDNs, so you need to be online.

## How it is built

Every model, texture and sound is generated in code with Three.js (WebGL) and Web Audio. There are no model files.

Edit the parts in `src/`, then join them into `index.html`:

```sh
sh src/build.sh
```

| File | Contents |
| --- | --- |
| `00_head.html` | Page, styles and interface |
| `10_core.js` | Worlds, geometry helpers, terrain, materials |
| `20_models.js` | Penguins, dogs, sled, igloos, icebergs |
| `30_world.js` | World layout, particles, post-processing |
| `35_vfx.js` | Ripples, light trails, glows, minimap |
| `40_audio.js` | Sound effects and music |
| `50_game.js` | Controls, sled physics, scoring |
| `thumbs.js` | World preview images |

To add a world, add an object to `THEMES` in `10_core.js`.

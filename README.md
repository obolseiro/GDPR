# GDPR · Gradient editor

[Open the editor](https://obolseiro.github.io/GDPR/) · **English** · [Português (Brasil)](docs/README.pt-BR.md) · [Contributing](CONTRIBUTING.md) · [Report a bug](https://github.com/obolseiro/GDPR/issues/new)

Create grainy wallpapers, banners and covers in your browser. Start with one of **18 palettes**, edit five colors and export a PNG at the exact size you need. Canvas 2D renders everything locally, so your artwork stays on your device.

![GDPR in English with the Apricot palette and a warm glow below the preview](docs/editor.jpg)

## Run locally

Install Git, Node.js 22.12 or later and npm. Then run these commands in a terminal.

```sh
git clone https://github.com/obolseiro/GDPR.git
cd GDPR
npm ci
npm run dev
```

Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173). The editor starts in Portuguese. Click **English** in the footer to switch languages. The browser remembers your language, but reloading resets the artwork and undo history. Download your image before leaving.

## Make your first banner

1. Select **Soft → Apricot** to recreate the warm palette above. Click any of the five swatches to change its color.
2. Start with **Noise 38%**, **Softness 64%** and **Distortion 55%**. Set noise to zero for a smooth surface, then bring it back until you like the texture.
3. Click the dimensions below the preview. Select **Banner**, check the 3:1 ratio and click **Apply**.
4. Click **Download PNG** to save `gdpr-1500x500.png`.

<details>
<summary>See all six presets and custom size controls</summary>

![Image size dialog with the 1500 × 500 banner selected](docs/size.png)

Enter whole numbers from 1 to 6000 pixels per side. Use the arrows between the fields to swap width and height. The preview is capped at 1700 pixels on its longest side. Export renders at the requested resolution, so grain can look different at full size. Large images need more browser memory.

</details>

## Explore variations

| Goal | Control |
| --- | --- |
| Keep the shape and try another palette | **New colors** cycles through the six palettes in the current collection before repeating. |
| Move the same colors around | Click the shuffle icon next to **New colors**. |
| Try another composition | **Randomize** changes the palette, orientation and distortion while keeping noise and softness. |
| Inspect the artwork | Click the expand icon below the preview. Press **Esc** to return. |
| Restore the original gradient | Click the circular arrow in the header. Your chosen dimensions stay in place. |

### Ambient light

Switch from **Soft → Apricot** to **Night → Amethyst** and watch the lower-left corner shift from peach to violet. The editor samples the rendered gradient, giving more weight to colors near that corner. The glow follows custom colors and undo history, stays out of exported images and changes instantly when reduced motion is enabled.

![Amethyst gradient with a violet glow in the lower-left corner](docs/night.jpg)

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| Space | Randomize when focus is outside buttons and input fields |
| Cmd / Ctrl + Z | Undo |
| Cmd / Ctrl + Shift + Z | Redo |
| Esc | Close the size dialog or expanded preview |

## Development

GDPR stands for *Gradientes, Distorção, Paletas e Ruído*. The project uses React, TypeScript and Vite. Start with [main.tsx](main.tsx) for editor state and translations, [render.ts](render.ts) for palette data, gradient rendering and ambient light, and [style.css](style.css) for layout and motion.

| Command | Purpose |
| --- | --- |
| `npm run build` | Type-check and build the static site in `dist/` |
| `npm run preview` | Serve the latest production build locally |
| `npx playwright install chromium` | Install the test browser once |
| `npm test` | Run the [Playwright suite](editor.spec.ts) |

Have a palette idea or a fix? Follow the [contribution guide](CONTRIBUTING.md) to set up a fork, test your changes and open a pull request.

Created by [@obolseiro](https://github.com/obolseiro) · Color references include [Catppuccin](https://catppuccin.com/palette/) and [Nord](https://www.nordtheme.com/docs/colors-and-palettes/).

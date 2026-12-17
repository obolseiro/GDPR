# GDPR · Gradient editor

[Open the editor](https://obolseiro.github.io/GDPR/) · **English** · [Português (Brasil)](docs/README.pt-BR.md) · [Feature guide](FEATURES.md) · [Contributing](CONTRIBUTING.md) · [Report a bug](https://github.com/obolseiro/GDPR/issues/new) · [Product roadmap (Portuguese)](ROADMAP.md)

Create still or animated gradients in your browser. **Pick five colors from a photo**, lock the ones you love and generate **six variations** at a time. Download the result or send someone an editable copy. Free to use, with no sign-up.

**[Open the three-capsule example](https://obolseiro.github.io/GDPR/#g=eyJ2ZXJzaW9uIjoxLCJhcnQiOnsiY29sb3JzIjpbIiMyNTA0MTYiLCIjNjIxYTE5IiwiI2I3M2YyNyIsIiNkODhlNDUiLCIjZjJjNDVmIl0sImNvbGxlY3Rpb24iOjEsImdyYWluIjowLCJmbG93Ijo1NSwic29mdCI6MTAwLCJzZWVkIjowLCJzdHlsZSI6OSwieCI6MCwieSI6MCwiYW5nbGUiOjAsImdyYWluU2l6ZSI6MSwidGV4dHVyZSI6MCwiYmFuZHMiOjMsInJpcHBsZSI6MCwiYmFja2dyb3VuZCI6LTEsImZ4Ijp7ImR1cmF0aW9uIjozfX0sInNpemUiOlsxOTIwLDEwODBdfQ==)** and press **Play**. Each shape takes on its neighbor’s color every second. Open **Style → Color cycle** to reverse the loop or set its duration from 2 to 30 seconds.

![Capsules in Wave mode with the Honey wine palette](docs/editor.jpg)

## What's new

Open **Tools** with **Cmd/Ctrl + K** and search by name.

| Goal | Where to start |
| --- | --- |
| Start with a photo | The mesh editor maps image regions to five editable points. |
| Refine the composition | Blend up to four layers over the base, add type and check contrast. Hold **B** to compare with the previous edit. |
| Animate | In Motion, add keyframes or react to local audio. Exported videos are silent. |
| Keep editing | Save an editable `.gdpr` file, export up to 8K PNG or create GIFs and wallpaper packs. |
| Build for the web | Linear and Radial support CSS, React, Tailwind and a WebGL demo. Use PNG to preserve every texture. |

The GitHub Pages editor supports sharing by link. Temporary codes require the [optional Gradient DNA service](server/README.md).

- **50 palettes and 10 styles.** Open **View all** and search by name. Try Honey wine with Capsules or Orchid with Fluted halo.
- **Capsules.** Switch between Straight and Wave. The background follows the palette. Click **Background** to preview a different tint.
- **Fine adjustments.** Use the arrow keys on the count slider or double-click to restore its default. **Center** keeps your colors and settings.

<details>
<summary>Preview the new color picker</summary>

![Background preview and palette suggestions in Portuguese](docs/picker.jpg)

Click any color to edit it. Paste a six-digit HEX code and press Enter to apply. Escape discards the preview.
</details>

## Gallery

Click a thumbnail to open that design in GDPR. Drag the artwork, change the grain or press **Play**. Save your current design with the heart before opening a sample if you want to keep it.

| [![Organic](docs/styles/0.jpg)](https://obolseiro.github.io/GDPR/#g=eyJhcnQiOnsiY29sb3JzIjpbIiNmM2VlZTMiLCIjYjVkMGRmIiwiIzU5OWVhOCIsIiM4YmI4YTEiLCIjZGNlMWJkIl0sImNvbGxlY3Rpb24iOjAsImdyYWluIjoyOCwiZmxvdyI6NzQsInNvZnQiOjY0LCJzZWVkIjowLCJzdHlsZSI6MCwieCI6MCwieSI6MCwiYW5nbGUiOjMyLCJncmFpblNpemUiOjEsInRleHR1cmUiOjB9LCJzaXplIjpbMTkyMCwxMDgwXX0=) | [![Aurora](docs/styles/1.jpg)](https://obolseiro.github.io/GDPR/#g=eyJhcnQiOnsiY29sb3JzIjpbIiNjY2RmZmYiLCIjNmRhNWVmIiwiIzIwMjk3NiIsIiM0MTY2Y2UiLCIjOTllZmU3Il0sImNvbGxlY3Rpb24iOjEsImdyYWluIjoyOCwiZmxvdyI6NzQsInNvZnQiOjY0LCJzZWVkIjoxLjQsInN0eWxlIjoxLCJ4IjowLCJ5IjowLCJhbmdsZSI6MzIsImdyYWluU2l6ZSI6MSwidGV4dHVyZSI6MH0sInNpemUiOlsxOTIwLDEwODBdfQ==) | [![Mesh](docs/styles/2.jpg)](https://obolseiro.github.io/GDPR/#g=eyJhcnQiOnsiY29sb3JzIjpbIiNmZmYzZTYiLCIjZjQ5YWMwIiwiI2E2NDM4MSIsIiNmZTk1ODgiLCIjZmZkM2FkIl0sImNvbGxlY3Rpb24iOjEsImdyYWluIjoyOCwiZmxvdyI6NzQsInNvZnQiOjY0LCJzZWVkIjowLjYsInN0eWxlIjoyLCJ4IjowLCJ5IjowLCJhbmdsZSI6MzIsImdyYWluU2l6ZSI6MSwidGV4dHVyZSI6MH0sInNpemUiOlsxOTIwLDEwODBdfQ==) | [![Silk](docs/styles/3.jpg)](https://obolseiro.github.io/GDPR/#g=eyJhcnQiOnsiY29sb3JzIjpbIiNmNGRjZmYiLCIjOTI5ZGVhIiwiIzU3NDhhZCIsIiNjOTk3ZWQiLCIjZmZiYWNiIl0sImNvbGxlY3Rpb24iOjEsImdyYWluIjoyOCwiZmxvdyI6NzQsInNvZnQiOjY0LCJzZWVkIjoxLjgsInN0eWxlIjozLCJ4IjowLCJ5IjowLCJhbmdsZSI6MzIsImdyYWluU2l6ZSI6MSwidGV4dHVyZSI6MH0sInNpemUiOlsxOTIwLDEwODBdfQ==) |
| :---: | :---: | :---: | :---: |
| Organic | Aurora | Mesh | Silk |
| [![Liquid](docs/styles/4.jpg)](https://obolseiro.github.io/GDPR/#g=eyJhcnQiOnsiY29sb3JzIjpbIiNmZmYxYzkiLCIjZmZhNjg4IiwiI2Q4NTI2MSIsIiNmNTg5NTIiLCIjZmZkODliIl0sImNvbGxlY3Rpb24iOjEsImdyYWluIjoyOCwiZmxvdyI6NzQsInNvZnQiOjY0LCJzZWVkIjoyLCJzdHlsZSI6NCwieCI6MCwieSI6MCwiYW5nbGUiOjMyLCJncmFpblNpemUiOjEsInRleHR1cmUiOjB9LCJzaXplIjpbMTkyMCwxMDgwXX0=) | [![Bloom](docs/styles/5.jpg)](https://obolseiro.github.io/GDPR/#g=eyJhcnQiOnsiY29sb3JzIjpbIiNjYmE2ZjciLCIjODE1NGEwIiwiIzFlMWUyZSIsIiM0MzMzNjgiLCIjZjVjMmU3Il0sImNvbGxlY3Rpb24iOjIsImdyYWluIjoyOCwiZmxvdyI6NzQsInNvZnQiOjY0LCJzZWVkIjoxLCJzdHlsZSI6NSwieCI6MCwieSI6MCwiYW5nbGUiOjMyLCJncmFpblNpemUiOjEsInRleHR1cmUiOjB9LCJzaXplIjpbMTkyMCwxMDgwXX0=) | [![Linear](docs/styles/6.jpg)](https://obolseiro.github.io/GDPR/#g=eyJhcnQiOnsiY29sb3JzIjpbIiM5MGFhZmEiLCIjNDA0Y2IyIiwiIzEwMTUyZCIsIiMyMjI2NjIiLCIjNzg4NGVkIl0sImNvbGxlY3Rpb24iOjIsImdyYWluIjoyOCwiZmxvdyI6NzQsInNvZnQiOjY0LCJzZWVkIjowLCJzdHlsZSI6NiwieCI6MCwieSI6MCwiYW5nbGUiOjMyLCJncmFpblNpemUiOjEsInRleHR1cmUiOjB9LCJzaXplIjpbMTkyMCwxMDgwXX0=) | [![Radial](docs/styles/7.jpg)](https://obolseiro.github.io/GDPR/#g=eyJhcnQiOnsiY29sb3JzIjpbIiNlZGY0ZTciLCIjYTZlM2QxIiwiIzVhOWU5MCIsIiNhNmNkYTYiLCIjZjRlYmM0Il0sImNvbGxlY3Rpb24iOjAsImdyYWluIjoyOCwiZmxvdyI6NzQsInNvZnQiOjY0LCJzZWVkIjowLjEsInN0eWxlIjo3LCJ4IjowLCJ5IjowLCJhbmdsZSI6MzIsImdyYWluU2l6ZSI6MSwidGV4dHVyZSI6MH0sInNpemUiOlsxOTIwLDEwODBdfQ==) |
| Liquid | Bloom | Linear | Radial |

| Fluted halo · 3:1 | Capsules · 16:9 |
| :---: | :---: |
| ![Fluted halo](docs/styles/8.jpg) | ![Capsules](docs/styles/9.jpg) |

In **Style**, select either of these two styles and click **Load preset** to open the example.

## Make your first banner

1. Select **Soft → Apricot**. Click any of the five swatches to change its color.
2. Start with **Noise 38%**, **Softness 64%** and **Distortion 55%**. Set noise to zero for a smooth surface, then bring it back until you like the texture.
3. Click the dimensions below the preview. Select **Banner**, check the 3:1 ratio and click **Apply**.
4. Click **Download PNG** to save `gdpr-1500x500.png`.

<details>
<summary>See all seven presets and custom size controls</summary>

![Image size dialog with the 1500 × 500 banner selected](docs/size.png)

Enter whole numbers from 1 to 7680 pixels per side, up to 36 megapixels total. Use the arrows between the fields to swap width and height. The preview is capped at 1700 pixels on its longest side. Export renders at the requested resolution, so grain can look different at full size. Large images need more browser memory.

</details>

## Explore variations

| Goal | Control |
| --- | --- |
| Keep the shape and try another palette | **New colors** cycles through all palettes in the current collection before repeating. |
| Move the same colors around | Click the shuffle icon next to **New colors**. |
| Try another composition | Use the arrow next to **Randomize** to choose what changes. The default is palette and composition. |
| Inspect the artwork | Click the expand icon below the preview. Press **Esc** to return. |
| Restore the original gradient | Click the circular arrow in the header. Your chosen dimensions stay in place. |

### Ambient light

Switch from **Soft → Apricot** to **Night → Amethyst** and watch the background shift from peach to violet. Each corner samples its own region of the rendered gradient. The glow follows custom colors and undo history, stays out of exported images and changes instantly when reduced motion is enabled.

![Amethyst gradient with a violet glow in the lower-left corner](docs/night.jpg)

## Creative tools

Press **Cmd/Ctrl + K** or click **Tools** for a searchable list of tools and the system, light and dark themes.

- **Style** offers Organic, Aurora, Mesh, Silk, Liquid, Bloom, Linear, Radial, Fluted halo and Capsules. Drag the artwork to move it or double-click to recenter. Use the angle slider for Linear.
- **View all** searches all 50 palettes. Under **Style**, choose **Fluted halo** or **Capsules** to customize the background and set 2–32 shapes. Click **Center** below the image to restore alignment without losing your edits. In **Capsules**, select **Straight** or **Wave**. The palette adapts to the count. **Background** follows the palette, including custom colors. Preview a tint or enter a HEX code and click **Apply**. A manual override lasts until you change colors or select **Automatic**. **Load preset** resets colors, locks, adjustments and size for the violet halo at 3:1 or warm capsules at 16:9.
- **Variations** generates six related compositions. The heart saves the current image settings and dimensions to **Library**, alongside the session history.
- **Color harmony** suggests five color harmonies using the middle swatch. Lock individual swatches before shuffling or extracting a palette from a local image.
- **Advanced settings** controls grain size and texture. Edit a percentage directly or double-click a slider to reset it.
- **Mockups** simulates six contexts. Applying a size exports only the artwork, without the device frame.
- **Share link** encodes the design and dimensions in the URL. The recipient needs access to the same editor address. A localhost link only works on a machine running the editor there.

## Motion and export

Click Play to preview a loop. Use the arrow beside **Download PNG** to copy a PNG, export JPEG or WebP with adjustable quality, or record a video lasting 2–30 seconds. Video uses WebM or MP4 according to browser support, with a 960 px longest edge. Keep the tab active while recording. Still images use the base composition and the dimensions you selected.

Clipboard access requires a secure context such as HTTPS or localhost and may require browser permission.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| Cmd / Ctrl + K | Open the command menu |
| Space | Randomize when focus is outside buttons and input fields |
| Hold B | Preview the previous edit without undoing it |
| Alt or Option + drag | Bypass snapping to the center guides |
| Cmd / Ctrl + Z | Undo |
| Cmd / Ctrl + Shift + Z | Redo |
| Esc | Close the size dialog or expanded preview |

## Run locally

Install Git, Node.js 22.12 or later and npm. Then run these commands in a terminal.

```sh
git clone https://github.com/obolseiro/GDPR.git
cd GDPR
npm ci
npm run dev
```

Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173). The editor starts in Portuguese. Click **English** in the footer to switch languages. The browser remembers your language, theme, latest artwork and favorites on this device. Undo history resets on reload.

## Development

GDPR stands for *Gradientes, Distorção, Paletas e Ruído*. The project uses React, TypeScript and Vite. Start with [main.tsx](main.tsx) for editor state and translations, [render.ts](render.ts) for palette data, rendering and ambient light, [studio.ts](studio.ts) for image extraction, sharing and export, and [style.css](style.css) for layout and motion.

| Command | Purpose |
| --- | --- |
| `npm run build` | Type-check and build the static site in `dist/` |
| `npm run preview` | Serve the latest production build locally |
| `npx playwright install chromium` | Install the test browser once |
| `npm test` | Run [editor tests](editor.spec.ts), [creative tool tests](studio.spec.ts) and [motion and export tests](motion.spec.ts) |

Have a palette idea or a fix? Follow the [contribution guide](CONTRIBUTING.md) to set up a fork, test your changes and open a pull request.

Created by [@obolseiro](https://github.com/obolseiro) · Color references include [Catppuccin](https://catppuccin.com/palette/) and [Nord](https://www.nordtheme.com/docs/colors-and-palettes/).

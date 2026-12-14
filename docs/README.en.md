# GDPR · Gradient editor

[Português](../README.md) · [Contributing](../CONTRIBUTING.md)

Design grainy wallpapers, banners and covers with five editable colors. Rendering runs locally in your browser using Canvas 2D. No image uploads or API keys are needed.

![English editor with the Amethyst palette](night.jpg)

## Run locally

Install Git, Node.js 22.12 or newer and npm.

```sh
git clone https://github.com/obolseiro/GDPR.git
cd GDPR
npm ci
npm run dev
```

Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173). Select **English** in the footer. Your language preference survives a refresh. Download your work before reloading, as the drawing and undo history are temporary.

## Create a banner

1. Choose **Soft**, **Vivid** or **Night**. Each collection has six palettes. Click any of the five swatches to edit it.
2. **New colors** cycles through the collection without repeating palettes. The shuffle icon rearranges your existing colors. **Randomize** changes palette, orientation and distortion together.
3. Adjust **Noise** for grain, **Softness** for smoother blends and **Distortion** for curved shapes. Try 38%, 64% and 55% respectively. Set noise to zero for a clean finish.
4. Click the dimensions under the preview, choose **Banner** and click **Apply**. Click **Download PNG** to save a 1500 × 500 image.

![Image size dialog](size.png)

Enter whole numbers from 1 to 6000 pixels per side or use the arrows to swap dimensions. Preview resolution is capped at 1700 pixels on the longest side. Export renders at the requested size, so the grain may look different at full resolution.

Press **Space** outside buttons and inputs to randomize. Use **Cmd/Ctrl + Z** to undo, add **Shift** to redo and press **Esc** to close the dialog or expanded preview.

## Contribute

Fork the project, clone your fork, run `npm ci` and create a topic branch. Keep UI changes bilingual. Run `npm run build`, `npx playwright install chromium` and `npm test`. Open a pull request against `obolseiro/GDPR` on `main` with a summary, verification steps and screenshots for visual changes. [Report a bug](https://github.com/obolseiro/GDPR/issues/new) with your browser, OS, steps and expected result.

Created by [@obolseiro](https://github.com/obolseiro).

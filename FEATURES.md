# GDPR feature guide

[Open the editor](https://obolseiro.github.io/GDPR/) · [Português](docs/FEATURES.pt-BR.md) · [Editable examples](README.md#gallery)

Open **⌘** or press **Cmd/Ctrl + K** to search by tool name. Select **English** in the footer if the editor opens in Portuguese.

## Color

| Tool | What it does |
| --- | --- |
| Palettes | 50 searchable palettes across Soft (16), Vivid (17) and Night (17). |
| Swatches | Edit each of five colors. Hover over the palette to reveal the locks. On touchscreens, tap the lock directly. |
| New colors | Pick another palette in the current collection. Keep the layout and locked colors. |
| Shuffle | Rearrange unlocked swatches without picking new colors. |
| Randomize | Change the palette and composition while retaining the style, grain and softness. |
| Color harmony | Build analogous, complementary or monochrome palettes around the middle swatch. |
| Extract image palette | Select a local PNG, JPEG or WebP. The editor samples the image in your browser and groups similar pixels into five colors. Locked swatches stay in place. |

## Style and texture

- Choose **Organic, Aurora, Mesh, Silk, Liquid, Bloom, Linear, Radial, Fluted halo and Capsules**. Linear adds an angle control. Drag the canvas to reposition the pattern and double-click to recenter it.
- **View all** searches all 50 palettes. Under **Style**, choose **Fluted halo** or **Capsules** to customize the background and set 2–32 shapes. Use the arrow keys on the count slider and double-click to reset to 10 capsules or 16 bands. Click **Center** below the image to restore alignment without losing your edits. In **Capsules**, select **Straight** or **Wave**. The palette adapts to the count. **Background** follows the palette, including custom colors. Preview a tint or enter a six-digit HEX code and press Enter or click **Apply**. A manual override lasts until you change colors or select **Automatic**. **Load preset** resets colors, locks, adjustments and size for the violet halo at 3:1 or warm capsules at 16:9.
- Set **Noise** to zero for a smooth finish. Increase **Softness** to blend colors. **Distortion** bends organic patterns. Linear and Radial use straight and circular geometry.
- Type a percentage or double-click a main slider to reset it. **Advanced settings** provides grain sizes from 1 to 5 px and Fine, Color or Uniform texture.
- **Variations** generates six options with the same style and colors. Choose one or generate a new set.

## Preview and workspace

| Control | Behavior |
| --- | --- |
| Animate | Play or pause a repeating six-second motion preview. |
| Zen mode | Expand the artwork. Press Esc to leave. |
| Mockups | Preview macOS, iPhone, iPad, GitHub, LinkedIn and Website layouts. Apply the simulated dimensions without exporting the frame. |
| Appearance | System, Light and Dark themes. Four ambient highlights follow the gradient corners. The browser tab icon follows your palette. |
| Accessibility | The system reduced-motion preference disables decorative transitions. Playback starts on request. |
| Language | Choose English or Brazilian Portuguese. The browser remembers the language and theme. |

## Save, revisit and share

- **Autosave** restores the last composition and dimensions on this browser. **Favorites** keeps saved designs in local storage. Clearing site data removes them.
- **Library** shows favorites and the session's visual undo history, up to 80 states. Reloading resets history. Undo and redo affect artwork settings.
- **Share link** puts colors, style, grain, position and dimensions in the URL fragment. Anyone with the link can open an editable copy. The source photo, favorites and history stay local. Subsequent changes do not sync between people.

## Export

| Output | Options and limits |
| --- | --- |
| PNG | One-click download or copy the image to the clipboard. |
| JPEG and WebP | Adjustable quality from 1 to 100%. Format availability depends on the browser. |
| Still dimensions | Landscape 1800 × 1200, Banner 1500 × 500, Full HD, Square 1080 × 1080, Stories 1080 × 1920 and 4K UHD. Swap width and height or enter 1–6000 px per side. |
| Video | A six-second loop with a 960 px long edge. Compatible browsers record WebM or MP4. Keep the tab active during recording. |

The preview uses up to 1700 px on its long edge, or 900 px during playback. Still exports render the base design at the selected size. Large images require more memory. Clipboard access requires HTTPS or localhost and may need permission.

## Shortcuts

| Keys | Action |
| --- | --- |
| Cmd/Ctrl + K | Search commands |
| Space | Randomize outside buttons and fields |
| Cmd/Ctrl + Z | Undo |
| Cmd/Ctrl + Shift + Z | Redo |
| Esc | Close a dialog or exit Zen mode |

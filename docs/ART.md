# Pixel art sources

The two original PNG strips were made with the built-in OpenAI ImageGen tool using the Pocket Arcade V2 lobby concept as a visual reference. No old repository art is used. Each strip contains three illustrations in the same order. CSS selects each band and slightly overscans the edges to prevent bleeding.

- [Game covers](../public/covers.png) · 887 × 1774 · 359,366 bytes (previously 1,718,859)
- [Landscapes](../public/scenes.png) · 1536 × 1024 · 383,779 bytes (previously 1,722,585)

Both strips use indexed PNG with 256 colors per file. Palette conversion retained the pixel grid and strip boundaries without resampling.

## Prompt set

Each prompt joins the common opening, the corresponding strip instructions and the common ending below.

### Opening

Use case: game art asset extraction and repaint. Create only ARTWORK, no UI, no words, no numbers, no chrome, no borders, absolutely no buttons. From the reference Pocket Arcade screen, take ONLY the three illustrated pixel landscapes from the three desktop game covers. Make a production-ready vertical sprite strip comprising EXACTLY THREE EQUAL HEIGHT full-bleed illustrations stacked vertically in order top mint, middle coral, bottom lavender. No divider, no gaps, no margins, no radius. Boundaries exactly at y=33.33% and 66.67%.

### Covers

Overall portrait canvas aspect ratio 1:2. Each full-width row is landscape 3:2. Preserve the foreground iconic pixel-art items exactly OVER the scenery in all three panels. Center each sprite within its own frame, compositionally beautiful like original. Keep all of each foreground item within central 65 percent of the width and 76 percent of the height. Top foreground three staggered ivory navy edged pixel letter tiles with perfectly readable A B C. Middle foreground two tilted pixel art playing cards, one ivory with red twin cherries, one with coral gingham back. Bottom foreground big yellow shiny pixel question mark sitting on cream index cards. Include two tiny golden glints per panel like reference. No card numbers or extra text.

### Landscapes

Overall horizontal canvas 3:2. Each individual strip is an ultra-wide panoramic landscape. Clean backgrounds ONLY. Completely remove every foreground icon, object, sticker and letter, leave just unbroken beautiful scenery in each of the three bands.

### Ending

Top scene fresh sunny mint-green grassland hills full of daisies, tiny distant tower and soft blocky ivory clouds. Middle scene warm peach sky over coral orange sunset reflecting in a lake with red pine forests on edges, distant mountains. Bottom scene luminous lavender violet snowy alpine mountains and pine trees under purple twilight with four-point white stars reflected in lake. Carefully match lush detailed 16-bit pixel art of reference. Crisp pixel steps, deliberate limited colors. These three bands must fill the whole image edge to edge top to bottom and left to right.

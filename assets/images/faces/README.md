# Face photos for the elves

The card loads the **optimised** photos in `web/` (square JPGs, about 320×320,
under 40 KB each). The larger originals in this folder are kept as sources and
are not loaded by the card.

## Adding someone

1. Make a square crop with the face in the upper-middle part of the image:

   ```bash
   magick original.png -auto-orient -strip -background white -flatten \
     -resize '320x320^' -gravity north -extent 320x320 -quality 82 web/name.jpg
   ```

2. Add a block `{ name: "Name", file: "name.jpg" }` to `members` in `team.js`.
   Add `tags` and `lines` there to give the elf a personality.

The name shows in the elf's speech bubble and in its screen-reader label.
Use only ASCII characters in file names (`andre.jpg`, not `andré.jpg`).
6–10 elves works best. With more than that, the snow gets crowded.

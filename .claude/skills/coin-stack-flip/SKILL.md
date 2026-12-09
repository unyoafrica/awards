---
name: coin-stack-flip
description: Turn a coin-stack image (a stack of coins plus one coin floating above it, transparent PNG/WEBP) into a GIF/MP4 where the stack settles in subtly, then the top coin flips up and floats in the exact pose of the source image. Use when asked to animate coins stacking, a coin flipping off a stack, or to "make the coin flip like the reference".
---

# Coin stack → drop → flip → float

Pixel-faithful: the source image's own pixels are used for every coin at rest, so
colour, light direction and density match the source, and the final frame equals
the source (checked automatically: max diff ≤ 1/255). Only the coin in mid-flip is
synthesised, from face and rim textures lifted from the source.

## Run
```bash
pip install opencv-python-headless scipy pillow numpy cairosvg   # ffmpeg must be on PATH
python3 .claude/skills/coin-stack-flip/scripts/coin_stack_flip.py SOURCE.png OUT_DIR [--logo LOGO.svg]
```
This repo's version: `--logo public/coin/assets/logo.svg` with the source image of the coin stack.
Options: `--fps 25`, `--gif-width 480`, `--bg none` (default: transparent background) or a hex
colour such as `--bg ffffff` for an opaque GIF, `--keep-frames` (RGBA PNG frames).
Writes `coin-stack-flip.gif`, `coin-stack-flip.webp` (transparent only, smooth 8-bit alpha),
`coin-stack-flip.mp4` (no alpha: on white or the `--bg` colour), `geometry.json`.

Logo: `--logo` (SVG or PNG; its alpha is the shape, colour is ignored) is stamped as a raised
emblem on the face of the coin that flips: slightly richer gold, fine sandblasted grain, a bevel
lit from the image's upper right and a soft contact shadow. It is applied in the coin's disc
coordinates, so it foreshortens and flips with the coin. `--logo-width 0.5` (fraction of the
diameter), `--logo-rotate 0` (level with the coin's tilt). The final frame then equals the
source with the logo stamped on the floating coin.

Transparent GIF: alpha is on/off, thresholded at 50 % with un-premultiplied colours, so
edges have no white halo on any background. Use the WebP where smooth edges matter.

## Source requirements
- Transparent background (alpha), front view slightly from above.
- A vertical stack (coins equally spaced) and one floating coin, with at least one
  fully empty row between the floating coin and the stack.
- The floating coin's rim shows on one side (it is tilted toward the viewer).

## How it works
1. **Measure** (`measure`): splits floating coin / stack at the empty rows; fits the
   floating silhouette as face-ellipse ∪ shifted-ellipse ∪ band (centre, radius,
   minor radius, tilt θ, rim depth d); fits the stack's top face ellipse; finds the
   coin pitch by autocorrelation of the stack's centre column.
2. **Cut-outs**: each stack coin is its own source pixels plus the full top face and
   lip from the source's top coin, so no coin is ever cut out while the stack is spread; the top stack coin
   (face + rim) is the sprite for the coin that will flip. Once settled, it crossfades
   to the exact source stack.
3. **Textures**: face texture = floating face unwarped to a disc; rim texture = the
   top stack coin's rim unrolled (x across, depth down).
4. **Flip renderer** (`render_coin`): orthographic disc — face ellipse `ry = R·|sin α|`,
   rim depth `h·cos α`, 2× supersampled, 9-sample motion blur while spinning fast.
5. **Hand-off**: crossfades from the source sprite into the synthetic coin during the
   wind-up, and back to the source floating coin as it settles.

## Motion (copied from the reference coin-flip clip)
| Beat | Timing | Notes |
|---|---|---|
| Stack settles | 0–0.9 s | subtle: coins start spread upward 26 px per level, fade in as one layer and close together with ease-out-cubic, bottom coin first (3-step stagger) |
| Hand-over | 0.95–1.1 s | crossfade to the exact source stack (no pop) |
| Hold | 0.9–1.4 s | let the eye read the stack |
| Wind-up | 1.4–1.56 s | top coin tips back 5° (anticipation) |
| Flip | 1.5 s | spin eases in over the first 25 %, then long ease-out deceleration; position eases out with a slight overshoot (back 1.15); one full turn + final tilt |
| Flash | mid-flip | face brightens as it turns to camera (≤12 % gain) |
| Edge-on | ~0.2 s in | rim flare + burst of gold dust |
| Light sweep | as it settles | soft warm band crosses the face (~1 s) |
| Float | 3.2 s | one ±11 px bob, ends exactly at the source pose |
| Hold / loop | 0.9 s hold, 0.35 s fade | GIF loops cleanly |

Tune these in `build_timeline` and `pose_at`; change geometry only through
`measure` so the end frame keeps matching the source.

## Verify
- Script prints `final-frame max abs diff vs source` — must be ≤ 1.
- Make a contact sheet of `--keep-frames` output around the flip and look at it.

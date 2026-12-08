---
name: motion-design
description: Plan and build product/brand motion (logo reveals, hero animations, object animations such as coins, cards or icons) as SVG/HTML that is smooth, physical and loopable. Use when asked to animate an illustration, recreate an image as animated vector art, or "use motion design".
---

# Motion design

## 1. Model before you animate
- Rebuild the subject as **parametric geometry**, not frozen paths. One render
  function `draw(params)` produces every frame and the static export, so the
  still and the animation never drift apart.
- For pseudo-3D objects (coins, discs, cards) use orthographic projection:
  a disc of radius R tilted by angle α shows a face ellipse with `ry = R·|sin α|`
  and an edge of depth `h·cos α`. Draw in a local frame
  (`translate(center) rotate(θ)`) so gradients can use `objectBoundingBox`.
- Paint order: hidden face → edge band → edge detail lines → visible face → highlights.

## 2. Storyboard the beats
Write the timeline as named beats with millisecond ranges before coding:
**establish → hold → anticipation → action → overshoot → settle → idle loop.**
- Establish: 400–800 ms, staggered (60–100 ms per element).
- Hold: give the eye ~500 ms to read the scene before the action.
- Anticipation: 120–250 ms, small and opposite to the main move.
- Action: 900–1600 ms for a hero move. Spin fast early, decelerate late.
- Overshoot/settle: 5–10 % past the target, then ease back.
- Idle loop: sine-based, 3–5 s periods, tiny amplitudes (y ±8–12 px,
  rotation ±1–2°). Use incommensurate periods so the loop never looks mechanical.

## 3. Easing
- Never linear for physical objects. Defaults: `easeOutCubic` for spins,
  `easeInOutCubic` for repositioning, `easeOutBack` (s≈1.4) for arrivals.
- Separate channels (position, rotation, spin, scale) get separate curves and
  slightly offset timings — that offset is what reads as "physical".
- Start idle offsets at zero so action → idle has no jump.

## 4. Craft details
- Specular glints that sweep across a face sell metal; clip them to the face.
- Disguise geometry changes (thickness, scale) inside the fastest part of the move.
- Keep 60 fps: re-render only the moving element each frame; static parts once.

## 5. Accessibility and delivery
- Honour `prefers-reduced-motion`: show the final pose, no loop.
- Provide replay control; pause the loop when the tab is hidden (rAF does this).
- Deliver: static `.svg` (final pose), an `.html` animation, and when useful a
  recorded video preview.

## 6. Verify
- Capture frames at each beat boundary with Playwright and look at them.
- Overlay the reference image at ~50 % opacity on the final pose to check
  position, rotation and proportions; adjust parameters, not paths.

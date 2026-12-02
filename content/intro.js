/* The opening intro of a new game (pure data). The ship's computer speaks the player's language, English:
   the first Portuguese is the story's own "Hã? Onde… onde eu tô?" (content/story.js). It must not name São Paulo or B-17: the letter does.
   ms: how long a scene lasts. at: when a line appears, in ms from the start of its scene. */
(window.VIDA = window.VIDA || { content: {} }).content.intro = {
  who: "Ship's computer",
  skip: 'Skip',
  fly: { ms: 6000, lines: [{ at: 900, text: 'Routine mission. All systems normal.' }] },
  warp: { ms: 7000, lines: [{ at: 400, text: 'Warning. Rift ahead.', alarm: true }, { at: 3000, text: 'Destination: unknown.', alarm: true }] },
  wake: { ms: 5600 }
};

/* The opening intro of a new game (pure data). The ship's computer speaks the player's language, English:
   the first Portuguese is the story's own "Hã? Onde… onde eu tô?" (content/story.js). It must not name São Paulo or B-17: the letter does.
   ms: how long a scene lasts. at: when a line appears, in ms from the start of its scene. */
(window.VIDA = window.VIDA || { content: {} }).content.intro = {
  who: "Ship's computer",
  skip: 'Skip',
  fly: { ms: 6000, lines: [{ at: 900, text: 'Routine mission. All systems normal.' }] },
  warp: { ms: 7000, lines: [{ at: 400, text: 'Warning. Rift ahead.', alarm: true }, { at: 3000, text: 'Destination: unknown.', alarm: true }] },
  wake: { ms: 5600 },
  // the title screen. {rent} and {money} come from content/day.js. It must not give the story away
  title: {
    name: 'Estelar Vida', lead: 'Learn Portuguese by living a new life.', howBtn: 'How to play', close: 'Got it',
    how: [
      { icon: '🗺️', text: 'Walk around the city. Every place has people to meet.' },
      { icon: '💬', text: 'Talk to people. They teach you phrases and offer side jobs.' },
      { icon: '❔', text: 'Stuck on an answer? Tap Help for the English and a grammar tip.' },
      { icon: '📱', text: 'Your phone shows what to do next.' },
      { icon: '🥖', text: 'A shift, a side job or a nap uses the morning, afternoon or evening. Work takes energy; food and naps give it back.' },
      { icon: '🏠', text: 'Rent is due at night: {rent}. You start with {money}.' }
    ]
  }
};

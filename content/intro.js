/* The opening intro of a new game (pure data). The ship's computer speaks the player's language, English:
   the first Portuguese is the story's own "Hã? Onde… onde eu tô?" (content/story.js). It must not name São Paulo: you find that out after waking up.
   ms: how long a scene lasts. at: when a line appears, in ms from the start of its scene. */
(window.VIDA = window.VIDA || { content: {} }).content.intro = {
  who: "Ship's computer",
  skip: 'Skip',
  fly: { ms: 6000, lines: [{ at: 900, text: 'Routine mission. All systems normal.' }] },
  warp: { ms: 7000, lines: [{ at: 400, text: 'Warning. Rift ahead.', alarm: true }, { at: 3000, text: 'Destination: unknown.', alarm: true }] },
  // the alien council, between the warp and waking up. Each line waits for a tap. `at`: where the speaker sits in art/intro/council.webp (%)
  council: {
    next: 'Continue',
    who: { me: { name: 'You' }, chair: { name: 'The Chair', at: [50, 22] }, clerk: { name: 'The Clerk', at: [85, 28] }, translator: { name: 'The Translator', at: [14, 21] } },
    lines: [
      { who: 'chair', text: 'You crossed our space without a permit.' },
      { who: 'me', text: 'Your space? I got swallowed by a warp!' },
      { who: 'clerk', text: 'That is how everyone gets here. The crossing fee is R$ 5.000.' },
      { who: 'me', text: 'Fine. Can I pay by card?' },
      { who: 'chair', text: 'No. You will go back to Earth, Dimension B-17, and earn it.' },
      { who: 'translator', text: 'And you will learn the language. People there do not have translators.' },
      { who: 'me', text: 'Which language? Where on Earth?' },
      { who: 'clerk', text: 'Random location… selected.' },
      { who: 'chair', text: 'Earn the money. Learn the language. Then you may leave.' },
      { who: 'translator', text: 'Good luck. Translator off.' }
    ]
  },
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

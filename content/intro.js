/* The opening intro of a new game (pure data). The ship's computer speaks the player's language, English:
   the first Portuguese is the translator's "Boa sorte!", then the story's own "Hã? Onde… onde eu tô?" (content/story.js). It must not name São Paulo: you find that out after waking up.
   ms: how long a scene lasts. at: when a line appears, in ms from the start of its scene. */
(window.VIDA = window.VIDA || { content: {} }).content.intro = {
  who: "Ship's computer",
  skip: 'Skip',
  fly: { ms: 6000, lines: [{ at: 900, text: 'Routine mission. All systems normal.' }] },
  warp: { ms: 7000, lines: [{ at: 400, text: 'Warning. Rift ahead.', alarm: true }, { at: 3000, text: 'Destination: unknown.', alarm: true }] },
  // the alien council, between the warp and waking up. Each line waits for a tap.
  // at: where the speaker sits, in % from the left of art/intro/council.webp (the speech bubble points there).
  // mood: the main character's face from this line on (a name in `faces`).
  council: {
    next: 'Continue',
    faces: { neutral: 'art/people/suit/neutral.webp', angry: 'art/people/suit/angry.webp', amused: 'art/people/suit/amused.webp', smile: 'art/people/suit/smile.webp',
      happy: 'art/people/suit/happy.webp', doubt: 'art/people/suit/doubt.webp', serious: 'art/people/suit/serious.webp', sad: 'art/people/suit/sad.webp', wonder: 'art/people/suit/wonder.webp' },
    who: { me: { name: 'You', at: 22 }, chair: { name: 'The Chair', at: 50 }, clerk: { name: 'The Clerk', at: 83 }, translator: { name: 'The Translator', at: 14 } },
    lines: [
      { who: 'chair', mood: 'doubt', text: 'Next case! Flying through our space without a permit.' },
      { who: 'me', mood: 'angry', text: 'Flying? Your warp ate my ship!' },
      { who: 'clerk', mood: 'serious', text: 'Form 12-B: “The warp ate my ship.” Very common.' },
      { who: 'me', mood: 'amused', text: 'So… I can go?' },
      { who: 'chair', mood: 'neutral', text: 'After you pay the crossing fee. R$ 5.000.' },
      { who: 'me', mood: 'smile', text: 'No problem. Do you take cards?' },
      { who: 'clerk', mood: 'doubt', text: 'Cash only. You will earn it on Earth. We call it Dimension B-17.' },
      { who: 'me', mood: 'happy', text: 'Earth? Great! I know Earth!' },
      { who: 'translator', mood: 'doubt', text: 'Not this part. We pick a place at random. Nobody there will understand you.' },
      { who: 'me', mood: 'serious', text: 'Then come with me. You’re the translator!' },
      { who: 'translator', mood: 'sad', text: 'I don’t travel.' },
      { who: 'chair', mood: 'wonder', text: 'Earn the money. Learn the language. Then you are free to go.' },
      { who: 'translator', mood: 'doubt', text: 'Translator off. Boa sorte!' },
      { who: 'me', mood: 'wonder', text: 'Boa… what? What does that me—' }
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

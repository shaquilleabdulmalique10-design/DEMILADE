// Edit this file only. Put photos in public/images and set src, e.g. "/images/smile.jpg".
export const child = { name: "Demilade" };
export type Memory = { group: string; caption: string; src?: string; date?: string };
export const memories: Memory[] = ["The beginning","First smiles","First adventures","Special family moments","Growing up","His first birthday"]
  .map(group => ({ group, caption: `Add a caption for “${group.toLowerCase()}”.` }));
export const messages = [
  { from: "Sample: Mum", text: "You made our home louder, brighter and completely ours." },
  { from: "Sample: Dad", text: "I will be cheering for every step, including the wobbly ones." },
  { from: "Sample: Grandparents", text: "May you always know how deeply you are loved." },
];
export const wishes = ["May you stay curious about everything.","May you be brave enough to try and kind enough to help.","May your adventures be wide and your way home easy.","May you grow into someone who is happy being himself."];
export const capsules = [
  { age: 5, text: "Five already! Keep asking why. We love answering, even the tenth time." },
  { age: 10, text: "Ten years of you. Make things, make friends and make a little mess." },
  { age: 16, text: "Some days will feel big. You never have to face them alone." },
  { age: 18, text: "The world is yours to explore. Our door and our hearts stay open." },
];
export const worlds = [
  { name: "The Beginning", sky: "#2b4a8f", line: "Before the first step, there was a first hello. This is where your story starts.", hint: "Tap the crystal." },
  { name: "Memory Island", sky: "#1d6170", line: "A year of small moments that turned out to be the big ones.", hint: "Tap a floating frame." },
  { name: "Love Kingdom", sky: "#7a3358", line: "Every light here is someone who loves you.", hint: "Tap a glowing heart." },
  { name: "Dream Observatory", sky: "#171452", line: "Wishes for the person you are still becoming.", hint: "Tap a planet." },
  { name: "Time Capsule", sky: "#3b2466", line: "Four letters, waiting for four birthdays.", hint: "Tap a capsule to open it." },
  { name: "Celebration", sky: "#4a1f4f", line: "Happy first birthday.", hint: "Tap the cake to blow out the candle." },
];

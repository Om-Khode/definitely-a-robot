const WAYS = ['up', 'right', 'down', 'left'];
const SIGN = { bell: 'the bell rings', lamp: 'the lamp lights up', phone: 'the phone rings', clock: 'the cuckoo pops out', printer: 'the printer jams', radio: 'the radio plays' };
const REACT = {
  freeze: () => 'freeze', spin: () => 'spin round', march: dir => `walk ${WAYS[dir]}`,
  dance: () => 'step side to side', wall: () => 'go to the wall', buddy: () => 'stand next to a robot',
};
export const reactWords = ({ react, dir }) => REACT[react](dir);

export function whyCaught(slip) {
  if (slip.why === 'sign') return `Today, when ${SIGN[slip.sign]}, robots ${slip.react === 'buddy' ? 'stand next to each other' : reactWords(slip)}.`;
  return { still: 'Robots never stand still for no reason.', lean: 'Robots don’t walk into walls.', nospin: 'Nobody else was spinning.', rumble: 'Robot tummies don’t rumble. Eat sooner.' }[slip.why];
}
export const HOW = { worked: 'worked it out', slip: 'learned the hard way' };

export const TITLE = {
  head: 'Definitely a Robot',
  story: 'Your company replaced everyone with robots. You still need the salary. You have a cardboard box.',
  rules: ['Stand on food to eat it. Crunching brings the light.', 'In the light, keep moving and copy the robots.', 'Bells, lamps and phones mean something to robots. It changes every shift, so watch them.'],
  keys: 'Walk with the arrow keys or WASD. Space spins you round.',
  touch: 'Drag anywhere to walk.',
};
export const INTRO = [
  null,
  ['New day, new rules', 'It’s the same thing on the wall as yesterday. It means something else now.'],
  ['Two signs today', 'Yesterday’s rules are gone. Watch the robots when a sign goes off for the first time.'],
  ['Everything moved again', 'Two signs, new meanings, and the boss has had coffee.'],
  ['Friday', 'Three signs. The boss wants to see everyone working.'],
];

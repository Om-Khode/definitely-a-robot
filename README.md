# Definitely a Robot

Your company replaced everyone with robots. You still need the salary. You have a cardboard box.

**Play it in your browser: https://om-khode.github.io/definitely-a-robot/**

![A person in a cardboard box among office robots, under the eye of the boss](public/preview.jpg)

Eat the office snacks, then go home. Crunching is noisy and brings the searchlight. In the light, keep moving and do what the robots do. The first slip gets you a long stare. The second gets you found out.

The trick is that nobody tells you what the robots do. A bell, a lamp, a phone, a cuckoo clock, a printer and a radio each mean something to them: freeze, spin round, walk one way, go to the wall. The meanings are shuffled every shift, so you have to watch the crowd and work them out.

There are two ways to play.

**The week.** Monday to Friday, each day harder than the last. The page remembers where you were.

**Daily shift.** The same three secret rules for everyone, and three boxes. At the end you can copy a short result that gives nothing away. A new shift comes at midnight.

## Controls

| | Keyboard | Touch |
| --- | --- | --- |
| Walk | Arrow keys or WASD | Drag anywhere |
| Spin round | Space | Spin button |

Walk into a robot and you swap places. Stand on food to eat it.

## Run it yourself

```
npm install
npm run dev
npm test
```

The rules live in `src/sim.js` and `src/shifts.js` and know nothing about the page. The tests let pretend players work whole shifts, and check that every daily shift for a year can be won with three boxes.

All pictures and sounds are made by code, so there are no image or sound files in the game. The fonts are Bagel Fat One, Familjen Grotesk and Nanum Pen Script. Their licences are in [public/licenses.txt](public/licenses.txt).

Made with [Claude Code](https://claude.com/claude-code).

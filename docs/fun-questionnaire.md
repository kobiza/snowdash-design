# Swish Run: "Fun & Feeling" Questionnaire

Based on Riot URF Academy, Module 1: *Game Feeling & 8 Kinds of Fun* (itself built on the MDA Framework by Hunicke, LeBlanc and Zubek).

**The guide's principles in short:**
1. Games exist to evoke emotions. A game built around a **predefined** feeling comes out the most cohesive.
2. "Fun" as a general concept isn't useful. It splits into 8 kinds: Sensation, Fellowship, Challenge, Fantasy, Narrative, Discovery, Expression, Submission.
3. Some kinds blend well (Sensation + Fantasy + Narrative), and some clash (Challenge vs. Narrative).
4. Every part of the game should serve the whole.
5. Different players enjoy different things, and the same feeling can come from different kinds of fun.
6. Frustration isn't necessarily bad. In Challenge games it's what makes success satisfying. But a challenge should be **hard, not unfair**.

**How to fill it in:** each question has a proposed answer (💡). Mark whether you agree, or write your own answer on the ✍️ line.

---

## Part 1: The feeling we want to evoke

**1.1 If a player finishes a session and describes it in a word or two, what would we want them to say?**
💡 *"In the zone"* (flow), *"one more try"*, and *"finally!"* (winning after many attempts).
✍️

**1.2 What's the best moment in the game? Describe one specific moment.**
💡 After 15 attempts, you pass the last gate with a green split and get gold by 0.08 seconds.
✍️

**1.3 What's the second-to-second feeling while skiing?**
💡 Speed and control. Your body feels the rhythm of the slalom, the sound of the snow, and a pump timed just right.
✍️

**1.4 Which negative feelings do we accept, and which don't we?**
💡 Accepted: frustration from your own mistake ("I knew I should have turned earlier"). Not accepted: frustration from unfairness ("there was no way to see that"), boredom from repetition, confusion about why I crashed.
✍️

---

## Part 2: Our kinds of fun

**2.1 What is the primary kind of fun?** (one only)
💡 **Challenge**: meaningful decisions and skill that grows over time, against challenges that keep getting harder.
✍️

**2.2 What secondary kinds support the primary one?**
💡
- **Sensation:** the feel of movement, the sound, the trail, the speed. This is what makes the 30th attempt at the same level pleasant, not just necessary.
- **Fellowship (asynchronous):** ghosts, leaderboards and friend challenges. Not cooperation, but shared competition.
- **Expression (light):** line choice. Two players reach the same time on different lines.
✍️

**2.3 Which kinds are we deliberately giving up?**
💡
- **Narrative:** clashes with Challenge (the guide says so explicitly). No story.
- **Fantasy:** minimal. "Elite skier" as a backdrop only.
- **Submission:** clashes with the core. **Maybe later** as a separate Free Ride mode (like GMA2) that combines Submission and Sensation for players who just want to ski.
- **Discovery:** very secondary. Hidden shortcuts in levels can give a small taste.
✍️

**2.4 Does any system from the existing game clash with the primary kind?**
💡 Yes. The skill system, the Prize Wheel and Lucky Socks from the previous game are randomness and "builds", meaning Expression and luck. In a time trial they hurt Challenge, because the outcome depends on a roll rather than skill. That's why they're not in the new version.
✍️

---

## Part 3: Checking Challenge (the primary kind)

**3.1 What meaningful decisions does the player make?**
💡 When to start a turn, when to release, when to switch sides (pump), when to tuck and when not to, when to jump, which route to take (safe vs. shortcut).
✍️

**3.2 What's the difference between a new player and an expert? Can you see it?**
💡 The beginner skids through turns (wide trail, spray), crashes on landings and takes the safe route. The expert carves cleanly (thin trail), times the pump, pre-jumps and takes shortcuts. The difference should be **visible** to the player themselves, in the trail and the splits.
✍️

**3.3 How does a player know they're improving?**
💡 Splits at every gate (green/red), a ghost of their personal best, medals, ranking against friends.
✍️

**3.4 What makes a player return to a level they already finished?**
💡 The next medal, a friend's ghost, and the sense that there's a faster line they haven't found yet.
✍️

**3.5 "Hard, not unfair": what are our rules?**
💡
- Every gate is passable (checked by bots).
- At least 2.5–3 seconds of readable view, except for a deliberate blind crest.
- Every crash is shown with its cause.
- No randomness that affects the outcome.
- The same physics and field of view on every platform.
✍️

**3.6 What's the difficulty curve? When does a player first get stuck?**
💡 The first levels teach one element at a time, and bronze is easy. The first intended wall is gold on one of the early levels, not bronze.
✍️

---

## Part 4: Checking Sensation (the important secondary kind)

**4.1 Is skiing with no goal, in an empty sandbox, fun for at least a minute?**
💡 This is the core test of the movement branch. If the answer is no, there's no point moving on to levels.
✍️

**4.2 What does the player hear, see and feel in a perfect carve vs. a skid?**
💡 Carve: thin trail, clean slicing sound, light spray. Skid: wide trail, scraping sound, a cloud of snow, noticeable slowdown.
✍️

**4.3 How do you feel speed?**
💡 Widening FOV, wind in the audio, the camera pulling back, trees rushing by.
✍️

**4.4 Is a crash fun to watch?**
💡 It should be. In a game where you fail hundreds of times, a simple funny ragdoll takes the edge off frustration.
✍️

---

## Part 5: Checking Fellowship (asynchronous competition)

**5.1 Who does the player compete with?**
💡 Stage 1: themselves (ghost). Stage 2: friends (challenge link). Stage 3: a global leaderboard.
✍️

**5.2 What makes a player share?**
💡 A new gold, beating a friend, a tiny margin ("beat you by 0.02").
✍️

**5.3 Do we need real-time competition (multiplayer)?**
💡 Not at this stage. Ghosts give 80% of the feeling without networking and sync problems.
✍️

---

## Part 6: Audiences

**6.1 Who is the primary player?**
💡 A player who loves mastering something hard and getting better at it: Trackmania, SpiderHeck and Celeste players, as well as mobile players looking for "one more try".
✍️

**6.2 Who else can enjoy it, and what do they need?**
💡 A casual player who just wants to ski nicely. They need levels where bronze is reachable without effort, and maybe a Free Ride mode later.
✍️

**6.3 What would make the primary player leave?**
💡 Unfairness, physics that feels "floaty" or unresponsive, slow restart, a leaderboard full of cheaters, too few levels.
✍️

---

## Part 7: Cohesion (every part serves the whole)

For each system: which kind of fun does it serve? If the answer is "none" or a kind we dropped, that's a warning sign.

| System | Serves | Note |
|---|---|---|
| Carve/skid/pump physics | Challenge + Sensation | The core |
| Terrain (heightfield) | Challenge + Sensation | |
| Hand-designed levels | Challenge (+ light Discovery) | |
| Timer, splits, medals | Challenge | |
| Ghosts, leaderboards | Fellowship + Challenge | |
| Audio, trail, spray | Sensation | Also skill feedback |
| Instant restart | Challenge | Lowers the cost of failure |
| Ragdoll | Sensation | Makes failure fun |
| ✍️ A new system we want to add | | |

---

## Part 8: How we'll know we succeeded (tests)

**8.1 Sandbox test (end of the movement branch)**
- [ ] Someone who doesn't know the game skis for a minute with no goal, and smiles.
- [ ] After 5 minutes they discover on their own that a certain timing gives speed (pump).
- [ ] They can explain why they skidded or crashed.

**8.2 First level test**
- [ ] A new player finishes with bronze on the first or second attempt.
- [ ] They press restart of their own accord, to improve.
- [ ] After 10 attempts, their time has improved noticeably.

**8.3 "One more try" test**
- [ ] A player keeps trying a level after already getting silver, to reach gold.
- [ ] When they get gold, they want to show someone.

**8.4 Metrics to collect**
- Average time until restart, attempts per level, share of players reaching each medal, share of players returning the next day.

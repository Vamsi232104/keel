# Keel - read this first

This is the one file that explains Keel: what was decided, why, and how to change the app.
Read all of it before changing anything. When a rule changes, change it here in the same update.

- **App:** https://vamsi232104.github.io/keel/
- **Status:** version 1 is online since 27 December 2026. Every tab was checked by Vamsi.
- **Programme:** starts Monday 4 January 2027 and runs 26 weeks.

Part A is what the app does (sections 1-13). Part B is how to develop it (14-18).

---

## 1. Identity

| Item | Decision |
|---|---|
| Name | Keel |
| Tagline | Slowly but surely |
| Logo | Bow: the front of a ship seen head-on, in two halves |
| Theme | Deep sea: navy with aqua |
| Font | Outfit, included in the app so it works offline |
| Credit | "Designed by Vamsi L" on the opening screen and at the bottom of Settings |
| Phone | Android, installed from Chrome as an icon. Designed for 412 x 870, checked at 360 x 640 |
| Start | Monday 4 January 2027, with Workout 1 |

**Colours:** background `#0B1420`, card `#15233A`, line `#263A55`, text `#EAF2F8`,
quiet text `#9DB0C2`, accent `#4FD8C4`, second accent `#2FA596`, text on accent `#04302A`.
No orange. No red for missed days.

**Opening screen:** logo, name, tagline, credit. About one second, then Today.
No workout details on it.

---

## 2. Tabs

Today, Workout, Food, Shop, Progress. Settings opens from a small icon on Today.
During a workout the tabs are hidden.

---

## 3. The week

- Goal: 3 workouts, Monday to Saturday. Normal days are Mon, Wed, Fri.
- Sunday is always rest. No workout can be started on Sunday.
- Workouts go in order: 1, 2, 3, then 1 again. The next one waits, whatever the day.
- Never three days in a row.
- No debt: every Monday starts at 0 of 3.

**When a workout is due.** By Monday 1 should be done, by Wednesday 2, by Friday 3.
If fewer are done, a workout is due today, unless the last two days were both workouts.

| What happened | Result |
|---|---|
| Nothing missed | Mon, Wed, Fri |
| Missed Monday | Tue, Wed, Fri |
| Missed Wednesday | Mon, Thu, Fri |
| Missed Friday | Mon, Wed, Sat |
| Nothing until Wednesday | Wed, Thu, Sat |
| Nothing until Thursday | Thu, Fri (2 that week) |

**On a due day, Today offers:** Start workout, 10-minute version, Move to tomorrow.
- 10-minute version: a 1-minute walk, one light set, then the first two exercises with 2 sets
  each. It counts as a workout, but not towards weight increases, because it has fewer sets.
- Away or busy: do nothing. The day shows "Not logged in" in grey, with no penalty.
- After 14 or more days away, the first workout back uses one weight step lower.

**Counting**
- Training week: a week with at least one workout. Only these move the plan forward.
- Good week: 3 of 3. The app shows the total, not a streak that resets.

---

## 4. The workouts

Equipment: dumbbells 2-20 kg, dual cable tower, adjustable bench, treadmill. Nothing else.

**Warm-up, about 6 minutes, guided one step at a time**
1. Treadmill walk, 3-minute countdown
2. Arm circles, 10 each way
3. Bodyweight squats, 10
4. First exercise of the day, very light, 12 reps

**Workout 1**

| Exercise | Reps | Start | Rest |
|---|---|---|---|
| Goblet squat | 10-12 | 12 kg | 2 min |
| Flat dumbbell press | 8-10 | 8 kg pair | 2 min |
| One-arm row | 10-12 per arm | 10 kg | 90 s |
| Lateral raise | 12-20 | 4 kg pair | 60 s |
| Rope pushdown | 12-15 | Light pin | 60 s |

**Workout 2**

| Exercise | Reps | Start | Rest |
|---|---|---|---|
| Romanian deadlift | 10-12 | 10 kg pair | 90 s |
| Seated shoulder press | 8-10 | 6 kg pair | 90 s |
| Kneeling cable pulldown | 10-12 | Pin where the last 3 reps are hard | 90 s |
| Walking lunges | 12 per leg | Bodyweight | 90 s |
| Hammer curl | 10-12 | 6 kg pair | 60 s |

**Workout 3**

| Exercise | Reps | Start | Rest |
|---|---|---|---|
| Step-ups (weeks 1-8) | 10 per leg | 4 kg pair | 90 s |
| Bulgarian split squat (from week 9) | 10 per leg | Bodyweight | 90 s |
| Incline dumbbell press | 8-10 | 6 kg pair | 2 min |
| One-arm row | 10-12 per arm | Same as Workout 1 | 90 s |
| Romanian deadlift, light | 12 | 2 kg under Workout 2 | 90 s |
| Calf raise | 15-20 | 10 kg pair | 60 s |

The light Romanian deadlift is skipped if Workout 2 was the day before.

**The plan, in training weeks**

| Weeks | Sets |
|---|---|
| 1-2 | 2 each, learning the form |
| 3-8 | 3 each |
| 9-16 | 4 on the first two exercises, 3 on the rest |
| 17-26 | Same sets, heaviest weights |
| After 26 | Continues with the same rules |

---

## 5. When the weight goes up

Both must be true:
1. At least 3 training weeks at the current weight. Weeks 1-2 do not count, so the
   first increase is around week 6.
2. The top rep number on every set, two sessions in a row.

After the last set the app asks: "Did you complete all the reps?" Yes or No.
When both are true it shows, for example, "Time to go from 8 kg to 10 kg".
The message returns each time that exercise comes up, until "Done, I increased it".
"Not yet" keeps it coming.

| Type | Step |
|---|---|
| Dumbbells | +2 kg each, up to 20 kg |
| Cable | +1 pin |
| Bodyweight | +2 reps, up to +6, then a 4 kg pair at the original reps |

- "Too heavy" is always available: one step down, and the 3 weeks start again.
- At 20 kg: lower more slowly and add reps.
- No increase for 6 training weeks: suggest longer rest, checking food and sleep, or one
  step down to build back up.
- On the first cable session you enter the pin you used. The app remembers it.
- The light Romanian deadlift does not count towards increases.

---

## 6. Workout screen

One exercise per screen, with "2 of 5" at the top. It shows:
- name, large weight, sets, reps and rest time
- set dots to tap; each tap starts the rest timer, which gives a small
  buzz at 3, 2 and 1 seconds and a longer one at the end
- after the last set: the next exercise, its weight and the bench or cable setup, to get ready
- a moving figure drawn by the app (offline, tap to pause), aqua on the working parts, with
  the tempo written under it. Every exercise and warm-up step has one
- one video link per exercise (needs internet); the warm-up has figures only
- what it builds, 4 steps, one common mistake; open at first, then folded away

Leaving early counts as a workout once 2 exercises are complete.
The screen stays on during a workout, and an interrupted workout can be continued that day.

Finish screen: exercises done, time taken, "2 of 3 this week".
Before 4 January everything can be opened and tried, but workouts are not saved.

**Videos**

| Exercise | Video |
|---|---|
| Goblet squat | [Physique Development, 1:27](https://www.youtube.com/watch?v=CkFzgR55gho) |
| Flat dumbbell press | [Jack Hanrahan Fitness, 10:03](https://www.youtube.com/watch?v=5Y3VZsLb1Ys) |
| One-arm row | [Max Euceda, 2:00](https://www.youtube.com/watch?v=dFzUjzfih7k) |
| Lateral raise | [Physique Development, 3:40](https://www.youtube.com/watch?v=Y29xKcze8Ik) |
| Rope pushdown | [ScottHermanFitness, 1:33](https://www.youtube.com/watch?v=vB5OHsJ3EME) |
| Romanian deadlift | [Mike Dewar, 1:19](https://www.youtube.com/watch?v=hQgFixeXdZo) |
| Seated shoulder press | [Max Euceda, 2:00](https://www.youtube.com/watch?v=rO_iEImwHyo) |
| Kneeling cable pulldown | [Dr. Joel Seedman, 0:36](https://www.youtube.com/watch?v=6Rh_F5Zk0MA) |
| Walking lunges | [Buff Dudes Workouts, 1:50](https://www.youtube.com/watch?v=Pbmj6xPo-Hw) |
| Hammer curl | [ScottHermanFitness, 2:03](https://www.youtube.com/watch?v=zC3nLlEvin4) |
| Step-ups | [Bodybuilding.com, 0:48](https://www.youtube.com/watch?v=7AtIjR-QqVA) |
| Bulgarian split squat | [Max Euceda, 2:00](https://www.youtube.com/watch?v=SkNsa3eBwLA) |
| Incline dumbbell press | [Max Euceda, 2:00](https://www.youtube.com/watch?v=IP4oeKh1Sd4) |
| Romanian deadlift, light | [Mike Dewar, 1:19](https://www.youtube.com/watch?v=hQgFixeXdZo) |
| Calf raise | [Bodybuilding.com, 0:48](https://www.youtube.com/watch?v=wxwY7GXxL4k) |

---

## 7. Food

No calories, grams or inventory in the app. Meals are ticked.
Aim: gain about 0.25 kg a week.

| Day | Breakfast | Lunch: rice, salad and | Snack | Dinner: rice, dal and |
|---|---|---|---|---|
| Mon | Omelette, toast | Chicken curry | Shake | Fish |
| Tue | Egg bhurji, toast | Fish curry | Shake | Boiled eggs |
| Wed | Omelette, toast | Mutton curry | Shake | Yogurt |
| Thu | Peanut butter banana toast, milk | Chicken curry | Shake | Boiled eggs |
| Fri | Omelette, toast | Beef curry | Shake | Fish |
| Sat | Egg bhurji, toast | Fish curry | Shake | Chicken |
| Sun | Omelette, toast | Mutton curry | Shake | Yogurt |

- Times, about: pre-workout 5:50, breakfast 7:15, lunch 12:30, shake 4:00, dinner 7:30, second shake
  9:00. An hour early or late is fine.
- Pre-workout (banana and coffee) appears only on days a workout is due, and goes away if you
  move the workout.
- "Tonight" reminds you which meat or fish to move from the freezer for tomorrow.
- Swap changes the protein: chicken, fish, mutton, beef, eggs, tinned tuna.
- Portions: 3 eggs at breakfast, 2 at dinner; meat or fish the size of a palm; a big
  bowl of rice at lunch, smaller at dinner; one thick bowl of dal; one bowl of yogurt.
- Missed a meal: have a second shake.
- Weight not moving for 2-3 weeks: the app suggests more rice or a second shake.
- No supplements to start.

---

## 8. Shop

One weekly list, in the order you walk the shop, one swipeable page per section with a drawn
picture for each item. The last page, Mine, is for your own items. Tap to tick, add your own items,
"Start a new week" clears the ticks and keeps your own items. Works offline, and is saved
from the first use, so you can shop before 4 January. Things that last for weeks say
"Only if finished" and are not counted as left to get. Shopping day: Sunday.
Amounts are for one person.

| Section | Items |
|---|---|
| Dry | Rice 1.2 kg, lentils 400 g, plain quick oats, peanut butter, bread, coffee, oil, spices |
| Fresh | Onions, tomatoes, cucumber, carrots, garlic, ginger |
| Fruit | Bananas 12, lemons |
| Dairy | Whole milk 3 L, yogurt 500 g, butter |
| Protein | Eggs 30, chicken 400 g, mutton 300 g (more with bone), beef 150 g |
| Frozen, last | Fish 500 g (or tinned tuna), mixed vegetables |

Good extras: optional ideas on every page with a picture and a few words on why, never counted
as left to get.

| Section | Good extras |
|---|---|
| Dry | Tinned tuna, soya chunks, peanuts, chickpeas, red beans, milk powder |
| Fresh | Spinach, mushrooms, green beans, potatoes |
| Fruit | Guava, avocado, jackfruit, mango, lychees, watermelon, papaya, pineapple |
| Dairy | Greek yogurt, cheese, paneer |
| Protein | Tofu, minced beef |
| Frozen | Edamame, prawns, green peas, broccoli, sweet corn, mixed berries |

Fruit gives vitamins and energy, not much protein (guava about 2.5 g per 100 g).

---

## 9. Sleep and weight

- Training is at 6:15.
- One tap each morning: "Did you sleep 7 hours last night?" Yes or No.
- The question shows on Today from 4 January, and the answer can be changed that day.
- After a No, Today suggests the 10-minute version and no weight message is shown.
- Weigh-in once a week, Sunday morning. The first one sets your starting weight.

---

## 10. Progress tab

Good weeks, training week number, calendar, weight graph, start weight against current
weight for each exercise, sleep, daily note.

Three pages:
- **Peacock:** each workout adds one feather. 78 feathers (26 weeks) make the full tail, in 7 rows;
  the next workout starts a new tail. This page must be fine to show to anyone. Bible verses stay on
  Today. Also totals, kilos lifted and badges.
- **Calendar:** good weeks, calendar, daily note, workouts each week, sleep.
- **Body:** weight graph, starting and current weights, one graph per exercise.

Kilos lifted is an estimate: dumbbells only, target reps, both hands and sides. The comparisons
(dodo to tugboat) use rounded weights. Badges stay once earned, and none is lost by missing days.

Calendar: aqua for a workout, dim for rest, grey outline for not logged in (Keel was not opened).
Sundays are always rest. Never red. Tap a day to see it and to read or write its note.
Weight: a graph; touch it to read each weigh-in. Weight and notes save from the first use, before
4 January. Starting weight is the last weigh-in up to 4 January. If the last two weigh-ins are not
higher than the two from 2 weeks before, the app suggests more rice or a second shake. Today asks for it on Sundays.
Start weights are the loads used in the first finished workout of each exercise.

God's word on Today: one highlighted verse a day, 31 verses about work, wisdom, building,
strength, rest and hope. World English Bible, British Edition (public domain, exact text).
The 16 quotes kept from the old app show when a workout is finished.

---

## 11. Data

- The phone holds the master copy. Nothing is uploaded unless Vamsi connects GitHub.
- **GitHub backup (optional):** one file, `keel.json`, in a private repository `keel-data`.
  - The key is a fine-grained token for that one repository (Contents: read and write, 365 days). It
    stays in the phone's storage, goes only to api.github.com, and is never part of a backup.
  - Keel refuses a public repository and broad (classic) keys.
  - It sends after a workout, about 20 seconds after other changes, when the app closes, and when the
    internet comes back. Only when something changed.
  - It never guesses between two copies. If GitHub already has a copy, or another phone saved there,
    it stops and asks which one to keep. GitHub's history keeps the older versions.
  - Settings shows the state; Today shows a line only when saving has stopped.
- Fresh start. Nothing is read from the old app.
- Backup file: export and import from Settings. Monthly reminder only when nothing was saved to GitHub.
- Settings opens from the icon on Today and Progress: backup, own quotes (shown when a workout is
  finished), own YouTube links, credit.
- A backup file is checked before it is used, and it replaces what is on the phone.
- Clearing Chrome's site data deletes the history, so the backup matters.
- No personal measurements are written in the code, because the code is public.
- Messages appear when the app is open. For a wake-up reminder, use a phone alarm.

---

## 12. Publishing

- Repository `Vamsi232104/keel` (public). GitHub Pages serves the `main` branch.
- The backup is in a different, private repository, `keel-data`. Never put data or keys in this one.
- The old MH370 app (`mh370`) is a separate project and stays untouched.

## 13. Not included

Calorie counting, food inventory, accounts, using two phones at once, streaks that reset, any message
that blames you for a missed day.

---

# Part B - how to develop Keel

## 14. Rules for every change

1. **Agree first, then build.** Say in a few words what will change. One part at a time, then stop for
   Vamsi to check it.
2. **Ask before putting anything online.** Build and test on the computer first.
3. **Simple words.** In the app and when explaining: short sentences, no technical terms. When Vamsi has
   to do something, give one step, wait, then the next.
4. **No private details in this repository.** It is public: no body measurements, keys, emails or data.
5. **Old data must keep working.** The phone holds real history. New fields need a default when missing,
   and `readBackup` in settings.js must accept them, or a restore drops them.
6. **Keep it plain.** HTML, CSS and JavaScript only. No framework, no build step, no outside scripts.
7. **It must work without internet.** Only YouTube videos and the GitHub backup need it.
8. **Colours, text size and spacing** follow section 1 and style.css. Respect "reduce motion".

## 15. The files

| File | What is in it |
|---|---|
| `index.html` | The page. Loads the files in this order; the order matters |
| `data.js` | Exercises, workouts, videos, verses, quotes, food week, shop list |
| `logic.js` | The rules: days, sets, weight increases. No screen code |
| `anim.js` | The moving figures |
| `app.js` | Today, Workout, sheets, timers, taps, start-up |
| `pics.js` | Drawn pictures |
| `food.js` | Food and Shop tabs |
| `progress.js` | Calendar and Body pages, graphs, reminders |
| `peacock.js` | Peacock page, kilos lifted, badges, news on the finish screen |
| `settings.js` | Settings, backup file, `readBackup` (checks every backup) |
| `sync.js` | Backup to GitHub |
| `phone.js` | Offline start, install button, Android back button |
| `sw.js` | Keeps the app on the phone. Holds `VERSION` |
| `style.css`, `fonts/`, `icon*`, `manifest.webmanifest` | Look, font, icons, install details |
| `dev/` | Test tools. Not part of the app |

**How the screen works.** `render()` draws the current tab as text into `#app`. Buttons have
`data-act="name"` and run `ACT.name`; forms have `data-form` and run `FORM.name`. Text typed by the user
goes through `esc()`. All files share one space, so a name can be used only once across all files.

**What is saved on the phone (localStorage)**

| Name | Content |
|---|---|
| `keel_v1` | Workouts, weights used, sleep, food ticks, days opened |
| `keel_v1_shop` | Shop ticks and own items |
| `keel_v1_more` | Body weight, notes, own quotes, own videos, badges, feathers seen |
| `keel_v1_sync` | The GitHub key and the state of the backup. Never copied into a backup |

## 16. Testing

There is no automatic test suite. Before every update:

1. `python dev/test_page.py`, then `python -m http.server 8765 --bind 127.0.0.1`, then open
   `http://127.0.0.1:8765/test.html?today=2027-02-10`. The date is pretended; the real app is untouched.
2. Do a full workout on it. Try a Sunday, a missed day, and a day before 4 January 2027.
3. `ACT.sample()` in the console fills 10 weeks. Check every tab with it, and look for `undefined` or `NaN`.
4. Look at the changed screen at 412 x 870 and 360 x 640. Nothing may be cut off or scroll sideways.
5. Save a backup file and open it again: the same workouts must come back.
6. `python dev/offline_test.py` checks installing and opening without internet.
7. For changes in sync.js, replace `fetch` in the console with a pretend GitHub. Try: wrong key, public
   repository, no internet, a new phone, a second phone, a lost answer. Never test with a real key.

## 17. Putting an update online

1. In `sw.js`, raise `VERSION` (`keel-2` to `keel-3`). **Without this, phones keep the old version.**
   A new file must also be added to `FILES` in `sw.js` and to `index.html`.
2. Update this file.
3. Commit and push to `main`. The page updates in about a minute.
4. Compare the live files with the local ones, and open the live address.
5. On the phone, open Keel, close it, and open it again. The new version shows the second time.

Changes only to this file, the README or `dev/` need no new `VERSION`.

## 18. Decisions and reasons

| Decision | Reason |
|---|---|
| New app, not a repair of MH370 | Clean start: new name, look, plan and data |
| 3 days, in order, any day but Sunday | Work gets in the way; a missed day should not break the week |
| No streaks that reset, no red | Missing a day is normal; the app should not make you feel bad |
| Increase only after 3 weeks and all reps twice | Safe without a coach |
| Drawn figures for every exercise | They work without internet, and start at once |
| One video per exercise, none for the warm-up | One good video is enough |
| Fixed 7-day food plan with times | No daily choices to make. Ticking, not counting |
| Shop as picture pages to swipe | A long plain list did not look nice |
| Bible verse on Today | Wanted every day, and highlighted |
| Peacock on Progress | Third version. A map of Mauritius and a mountain were tried first and dropped. It is cheerful and fine to show to anyone |
| Phone keeps the data, GitHub a copy | Works offline; no account or server needed |
| Private `keel-data` with its own key | The app's code is public, so data needs a separate, private place |
| Key for one repository, one year | If the phone is lost, the key opens nothing else |
| Ask when two copies differ | Keel must never replace real history by guessing |

**Problems already met**

- The GitHub phone app catches github.com links and cannot make keys. That is why step 2 has **Copy link**.
- In GitHub's key link, `expires_in` works up to 365. With 366 it falls back to 30 days.
- The old MH370 app can delete offline copies of other apps on the same address. `sw.js` repairs Keel's.
- A save to GitHub can arrive while its answer is lost. `phone` inside `keel.json` tells whether this
  phone wrote it, so it is not mistaken for a second phone.
- Some built-in browsers block the offline feature. Test it in normal Chrome.

**Ideas for later (nothing promised):** use the app for 2-3 weeks first, then decide what is missing.

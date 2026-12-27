'use strict';
/* Only for test.html: fills 10 weeks of made-up data, using the real rules day by day. */
ACT.sample = () => {
  const end = '2027-03-14';
  S = freshState(); MORE = freshMore();
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0, d = START_DATE; d <= end; d = addDays(START_DATE, ++i)) {
    const away = d >= '2027-02-08' && d <= '2027-02-14', c = canStart(S, d);
    if (toDate(d).getDay() === 0 && !away) MORE.weights[d] = Math.round((60 + i * .028 + (rnd() - .5) * .8) * 10) / 10;
    if (away) continue;
    S.seen[d] = 1; S.sleep[d] = rnd() > .3;
    if (d < end) S.food[d] = { done: { breakfast: true, lunch: true, dinner: true }, swap: {} };
    if (!c.ok || !c.due || rnd() < .12) continue;
    const wk = trainingWeek(S, d), items = exercisesFor(S, S.next, d, false).map(it => {
      if (EX[it.key].load === 'cable' && !S.ex[it.key].pin) applyLoad(S, it.key, { kg: null, pin: 4, bonus: 0 }, wk);
      if (S.ex[it.key] && checkIncrease(S, it.key, wk)) applyLoad(S, it.key, stepUp(it.key, S.ex[it.key]), wk);
      return { key: it.key, sets: it.sets, done: it.sets, all: rnd() > .15 };
    });
    finishSession(S, { date: d, w: S.next, short: false, easy: needsEasyReturn(S, d), items }, 2100 + Math.round(rnd() * 700));
  }
  MORE.weights[addDays(START_DATE, -1)] = 60; MORE.notes['2027-03-10'] = 'Felt strong today.'; delete MORE.weights[end];
  localStorage.setItem(KEY, JSON.stringify(S)); localStorage.setItem(MOREKEY, JSON.stringify(MORE));
  location.search = '?today=' + end;
};

'use strict';
/* Keel - plan data. Rules live in SPEC.md; keep the two in step. */

const START_DATE = '2027-01-04';

/* load: pair | single | cable | body   (kg = starting weight in each hand) */
const EX = {
  goblet: {
    name: 'Goblet squat', anim: 'goblet', lo: 10, hi: 12, rest: 120, load: 'single', kg: 12,
    video: 'CkFzgR55gho', by: 'Physique Development', len: '1:27',
    builds: 'Thighs, glutes and core. The main exercise for bigger legs.',
    how: ['Hold one dumbbell upright against your chest, both hands under the top end.',
      'Stand a little wider than your shoulders, toes turned slightly out.',
      'Sit straight down between your knees until your thighs are level with the floor.',
      'Push through your whole foot to stand up, chest tall.'],
    mistake: 'Knees falling inward as you stand. Push them out over your toes.'
  },
  bench: {
    name: 'Flat dumbbell press', anim: 'bench', gear: 'Bench flat', lo: 8, hi: 10, rest: 120, load: 'pair', kg: 8,
    video: '5Y3VZsLb1Ys', by: 'Jack Hanrahan Fitness', len: '10:03',
    builds: 'Chest, front shoulders and triceps. This is what fills out a shirt.',
    how: ['Sit with a dumbbell on each thigh, then lie back on the flat bench, feet planted.',
      'Hold both above your chest with straight arms, palms facing your feet.',
      'Lower for three seconds until your elbows are level with your chest.',
      'Press up until your arms are straight, elbows about 45 degrees from your body.'],
    mistake: 'Elbows straight out to the sides, which strains the shoulder. Keep them tucked.'
  },
  row: {
    name: 'One-arm row', anim: 'row', gear: 'Bench flat', lo: 10, hi: 12, unit: 'per arm', rest: 90, load: 'single', kg: 10,
    video: 'dFzUjzfih7k', by: 'Max Euceda', len: '2:00',
    builds: 'Back thickness and biceps, one side at a time so both sides work equally.',
    how: ['Put one knee and the same-side hand on the bench, back flat.',
      'Let the dumbbell hang straight down from your free hand.',
      'Pull your elbow up past your ribs, towards your hip.',
      'Lower slowly to a full stretch. Finish all reps, then switch sides.'],
    mistake: 'Twisting your body to lift the weight. Keep your shoulders level.'
  },
  lateral: {
    name: 'Lateral raise', anim: 'lateral', lo: 12, hi: 20, rest: 60, load: 'pair', kg: 4,
    video: 'Y29xKcze8Ik', by: 'Physique Development', len: '3:40',
    builds: 'The side of the shoulders, which makes you look wider from the front.',
    how: ['Stand tall with a dumbbell at each side, elbows slightly bent.',
      'Raise both arms out to the side until they reach shoulder height.',
      'Lead with your elbows, not your hands.',
      'Lower for three slow seconds.'],
    mistake: 'Going too heavy and swinging. This one always needs less weight than you expect.'
  },
  pushdown: {
    name: 'Rope pushdown', anim: 'pushdown', gear: 'Rope on the top pulley', lo: 12, hi: 15, rest: 60, load: 'cable', tip: 'Start with a light pin',
    video: 'vB5OHsJ3EME', by: 'ScottHermanFitness', len: '1:33',
    builds: 'Triceps, which make up most of your upper arm.',
    how: ['Attach the rope to the high pulley and stand half a step back.',
      'Hold the rope with palms facing each other, elbows against your sides.',
      'Straighten your arms down and slightly apart, and squeeze at the bottom.',
      'Let your hands rise slowly to chest height, elbows still.'],
    mistake: 'Elbows drifting forward. Keep them pinned to your sides.'
  },
  rdl: {
    name: 'Romanian deadlift', anim: 'rdl', lo: 10, hi: 12, rest: 90, load: 'pair', kg: 10,
    video: 'hQgFixeXdZo', by: 'Mike Dewar', len: '1:19',
    builds: 'The back of your thighs and your glutes.',
    how: ['Stand tall, a dumbbell in each hand in front of your thighs, knees slightly bent.',
      'Push your hips straight back and slide the dumbbells down your legs.',
      'Stop when you feel a strong stretch behind your thighs, around mid-shin.',
      'Drive your hips forward to stand, and squeeze your glutes.'],
    mistake: 'Rounding your lower back. Keep your chest proud and your back flat.'
  },
  seated: {
    name: 'Seated shoulder press', anim: 'seated', gear: 'Bench upright', lo: 8, hi: 10, rest: 90, load: 'pair', kg: 6,
    video: 'rO_iEImwHyo', by: 'Max Euceda', len: '2:00',
    builds: 'Round, strong shoulders and triceps.',
    how: ['Set the bench upright and sit with your back against it.',
      'Hold the dumbbells at shoulder height, elbows slightly in front of you.',
      'Press straight up until your arms are straight.',
      'Lower slowly back to ear height.'],
    mistake: 'Arching your lower back. Squeeze your glutes and keep your ribs down.'
  },
  pulldown: {
    name: 'Kneeling cable pulldown', anim: 'pulldown', gear: 'Bar or rope on the top pulley', lo: 10, hi: 12, rest: 90, load: 'cable', tip: 'Use a pin where the last 3 reps are hard',
    video: '6Rh_F5Zk0MA', by: 'Dr. Joel Seedman', len: '0:36',
    builds: 'Back width, which makes your shoulders look broader than your waist.',
    how: ['Set the pulley to the top and attach the straight bar or rope.',
      'Kneel a step back from the tower, arms straight overhead.',
      'Pull your elbows down towards your ribs until your hands reach your collarbone.',
      'Let your arms go back up slowly until you feel a stretch.'],
    mistake: 'Pulling with your hands. Drive your elbows down instead.'
  },
  lunges: {
    name: 'Walking lunges', anim: 'lunges', lo: 12, hi: 12, unit: 'per leg', rest: 90, load: 'body',
    video: 'Pbmj6xPo-Hw', by: 'Buff Dudes Workouts', len: '1:50',
    builds: 'Thighs, glutes and balance. Evens out your stronger and weaker leg.',
    how: ['Stand tall with your feet together.',
      'Take one long step forward.',
      'Lower your back knee towards the floor until your front thigh is level.',
      'Push through the front heel and step straight into the next one.'],
    mistake: 'Short steps, which push the front knee too far forward. Step long.'
  },
  curl: {
    name: 'Hammer curl', anim: 'curl', lo: 10, hi: 12, rest: 60, load: 'pair', kg: 6,
    video: 'zC3nLlEvin4', by: 'ScottHermanFitness', len: '2:03',
    builds: 'Biceps and forearms, for thicker arms.',
    how: ['Stand with a dumbbell in each hand, palms facing each other.',
      'Keep your elbows against your sides for the whole set.',
      'Curl up until your thumbs are close to your shoulders.',
      'Lower for three seconds until your arms are straight.'],
    mistake: 'Swinging your elbows forward. If they move, your biceps stop working.'
  },
  stepup: {
    name: 'Step-ups', anim: 'stepup', gear: 'Bench flat', lo: 10, hi: 10, unit: 'per leg', rest: 90, load: 'pair', kg: 4,
    video: '7AtIjR-QqVA', by: 'Bodybuilding.com', len: '0:48',
    builds: 'Thighs, glutes and balance. Prepares you for split squats.',
    how: ['Set the bench flat and hold a dumbbell at each side.',
      'Put one whole foot on the bench, heel included.',
      'Push through that heel to stand up on the bench.',
      'Step down slowly. Finish all reps, then switch legs.'],
    mistake: 'Bouncing off the back foot. The leg on the bench should do the work.'
  },
  split: {
    name: 'Bulgarian split squat', anim: 'split', gear: 'Bench behind you', lo: 10, hi: 10, unit: 'per leg', rest: 90, load: 'body',
    video: 'SkNsa3eBwLA', by: 'Max Euceda', len: '2:00',
    builds: 'Thighs and glutes, one leg at a time. The strongest leg builder in the plan.',
    how: ['Stand about 60 cm in front of the bench, facing away.',
      'Rest the top of one foot on the bench behind you.',
      'Lower straight down until your front thigh is close to level.',
      'Push through the front heel to stand. Finish all reps, then switch legs.'],
    mistake: 'Standing too close to the bench. Step further forward.'
  },
  incline: {
    name: 'Incline dumbbell press', anim: 'incline', gear: 'Bench at 30-45 degrees', lo: 8, hi: 10, rest: 120, load: 'pair', kg: 6,
    video: 'IP4oeKh1Sd4', by: 'Max Euceda', len: '2:00',
    builds: 'Upper chest and front shoulders.',
    how: ['Set the bench to 30-45 degrees and sit with a dumbbell on each thigh.',
      'Bring them to shoulder height, palms facing forward.',
      'Press up until your arms are straight above your upper chest.',
      'Lower slowly until your elbows are just below your shoulders.'],
    mistake: 'Setting the bench too steep, which turns it into a shoulder press.'
  },
  rdlLight: {
    name: 'Romanian deadlift, light', anim: 'rdlLight', lo: 12, hi: 12, rest: 90, load: 'pair', follows: 'rdl',
    video: 'hQgFixeXdZo', by: 'Mike Dewar', len: '1:19',
    builds: 'A lighter second session for the back of your thighs. Focus on slow, clean reps.',
    how: null,
    mistake: 'Treating it like a heavy day. It should feel easy to control.'
  },
  calf: {
    name: 'Calf raise', anim: 'calf', lo: 15, hi: 20, rest: 60, load: 'pair', kg: 10,
    video: 'wxwY7GXxL4k', by: 'Bodybuilding.com', len: '0:48',
    builds: 'Calves, the finish on a strong leg.',
    how: ['Hold a dumbbell at each side. Stand on the edge of a step if you have one.',
      'Push up onto your toes as high as you can, and pause for a second.',
      'Lower your heels slowly until you feel a full stretch.',
      'Pause for a second at the bottom before the next rep.'],
    mistake: 'Bouncing through half the movement. Go all the way up and all the way down.'
  }
};
EX.rdlLight.how = EX.rdl.how;

const WORKOUTS = {
  1: { focus: 'Legs, chest and back', ex: ['goblet', 'bench', 'row', 'lateral', 'pushdown'] },
  2: { focus: 'Hamstrings, shoulders and back', ex: ['rdl', 'seated', 'pulldown', 'lunges', 'curl'] },
  3: { focus: 'Legs, upper chest and back', ex: ['stepup', 'incline', 'row', 'rdlLight', 'calf'] }
};

const WARMUP = [
  { name: 'Treadmill walk', anim: 'walk', secs: 180, short: 60, how: 'Walk briskly. You want to feel warm, not tired.' },
  { name: 'Arm circles', anim: 'arms', big: '10', sub: 'each way', how: 'Arms straight out to the sides. Ten big circles forward, then ten backward.' },
  { name: 'Bodyweight squats', anim: 'squat', big: '10', sub: 'reps', how: 'Feet shoulder-width apart. Sit down slowly, then stand back up. No weight.' },
  { name: null, short: true, big: '12', sub: 'very light reps', how: 'Practise your first exercise with no weight or the lightest dumbbells.' }
];

/* God's word, one a day for 31 days. World English Bible, British Edition (public domain). */
const VERSES = [
  { text: "And whatever you do, work heartily, as for the Lord and not for men.", ref: "Colossians 3:23" },
  { text: "I have filled him with the Spirit of God, in wisdom, and in understanding, and in knowledge, and in all kinds of workmanship.", ref: "Exodus 31:3" },
  { text: "But those who wait for the LORD will renew their strength. They will mount up with wings like eagles. They will run, and not be weary. They will walk, and not faint.", ref: "Isaiah 40:31" },
  { text: "Through wisdom a house is built; by understanding it is established; by knowledge the rooms are filled with all rare and beautiful treasure.", ref: "Proverbs 24:3-4" },
  { text: "Haven’t I commanded you? Be strong and courageous. Don’t be afraid. Don’t be dismayed, for the LORD your God is with you wherever you go.", ref: "Joshua 1:9" },
  { text: "For which of you, desiring to build a tower, doesn’t first sit down and count the cost, to see if he has enough to complete it?", ref: "Luke 14:28" },
  { text: "I can do all things through Christ who strengthens me.", ref: "Philippians 4:13" },
  { text: "Commit your deeds to the LORD, and your plans shall succeed.", ref: "Proverbs 16:3" },
  { text: "Everyone therefore who hears these words of mine and does them, I will liken him to a wise man who built his house on a rock.", ref: "Matthew 7:24" },
  { text: "Or don’t you know that your body is a temple of the Holy Spirit who is in you, whom you have from God? You are not your own, for you were bought with a price. Therefore glorify God in your body and in your spirit, which are God’s.", ref: "1 Corinthians 6:19-20" },
  { text: "Let the favour of the Lord our God be on us. Establish the work of our hands for us. Yes, establish the work of our hands.", ref: "Psalm 90:17" },
  { text: "Let’s not be weary in doing good, for we will reap in due season if we don’t give up.", ref: "Galatians 6:9" },
  { text: "But if any of you lacks wisdom, let him ask of God, who gives to all liberally and without reproach, and it will be given to him.", ref: "James 1:5" },
  { text: "For God didn’t give us a spirit of fear, but of power, love, and self-control.", ref: "2 Timothy 1:7" },
  { text: "Do you see a man skilled in his work? He will serve kings. He won’t serve obscure men.", ref: "Proverbs 22:29" },
  { text: "Come to me, all you who labour and are heavily burdened, and I will give you rest.", ref: "Matthew 11:28" },
  { text: "Every man who strives in the games exercises self-control in all things. Now they do it to receive a corruptible crown, but we an incorruptible.", ref: "1 Corinthians 9:25" },
  { text: "Unless the LORD builds the house, they who build it labour in vain. Unless the LORD watches over the city, the watchman guards it in vain.", ref: "Psalm 127:1" },
  { text: "The soul of the sluggard desires, and has nothing, but the desire of the diligent shall be fully satisfied.", ref: "Proverbs 13:4" },
  { text: "In nothing be anxious, but in everything, by prayer and petition with thanksgiving, let your requests be made known to God. And the peace of God, which surpasses all understanding, will guard your hearts and your thoughts in Christ Jesus.", ref: "Philippians 4:6-7" },
  { text: "Whatever your hand finds to do, do it with your might.", ref: "Ecclesiastes 9:10" },
  { text: "Watch! Stand firm in the faith! Be courageous! Be strong!", ref: "1 Corinthians 16:13" },
  { text: "The LORD is near to those who have a broken heart, and saves those who have a crushed spirit.", ref: "Psalm 34:18" },
  { text: "The plans of the diligent surely lead to profit; and everyone who is hasty surely rushes to poverty.", ref: "Proverbs 21:5" },
  { text: "For we are his workmanship, created in Christ Jesus for good works, which God prepared before that we would walk in them.", ref: "Ephesians 2:10" },
  { text: "It is because of The LORD’s loving kindnesses that we are not consumed, because his mercies don’t fail. They are new every morning. Great is your faithfulness.", ref: "Lamentations 3:22-23" },
  { text: "All chastening seems for the present to be not joyous but grievous; yet afterward it yields the peaceful fruit of righteousness to those who have been trained by it.", ref: "Hebrews 12:11" },
  { text: "Iron sharpens iron; so a man sharpens his friend’s countenance.", ref: "Proverbs 27:17" },
  { text: "For bodily exercise has some value, but godliness has value in all things, having the promise of the life which is now and of that which is to come.", ref: "1 Timothy 4:8" },
  { text: "In peace I will both lay myself down and sleep, for you alone, the LORD, make me live in safety.", ref: "Psalm 4:8" },
  { text: "“For I know the thoughts that I think towards you,” says the LORD, “thoughts of peace, and not of evil, to give you hope and a future.”", ref: "Jeremiah 29:11" }
];

/* Shown when a workout is finished. */
const QUOTES = [
  "Discipline is remembering what you want.",
  "You showed up. That already makes you different.",
  "The body you want is built in the days you don't feel like it.",
  "Every rep is a message to your future self.",
  "You don't need motivation. You need a locked-in plan.",
  "Rest Sunday. Attack Monday. Repeat until different.",
  "Trust the program. The program is right.",
  "You chose this. Honor it.",
  "Muscle is built by showing up when it's inconvenient.",
  "Your body is keeping score. Make sure it's a good one.",
  "Hard days are the ones that count.",
  "One year from today, this will all be obvious.",
  "The food is fuel. The sleep is construction. The gym is the blueprint.",
  "You are not behind. You are at the start.",
  "Commitment is deciding in advance so you don't have to decide again.",
  "What you do at 6 AM defines the rest of the day."
];

/* ---------- Food: one row per weekday, 0 = Sunday ---------- */
const PROTEIN = {
  chicken: { lunch: 'Chicken curry', dinner: 'Chicken', meat: 'chicken' },
  fish: { lunch: 'Fish curry', dinner: 'Fish', meat: 'fish' },
  mutton: { lunch: 'Mutton curry', dinner: 'Mutton', meat: 'mutton' },
  beef: { lunch: 'Beef curry', dinner: 'Beef', meat: 'beef' },
  eggs: { lunch: 'Egg curry', dinner: 'Boiled eggs' },
  tuna: { lunch: 'Tinned tuna', dinner: 'Tinned tuna' },
  yogurt: { dinner: 'Yogurt' }
};
const WEEKFOOD = [
  { b: 'omelette', lunch: 'mutton', dinner: 'yogurt' },
  { b: 'omelette', lunch: 'chicken', dinner: 'fish' },
  { b: 'bhurji', lunch: 'fish', dinner: 'eggs' },
  { b: 'omelette', lunch: 'mutton', dinner: 'yogurt' },
  { b: 'toast', lunch: 'chicken', dinner: 'eggs' },
  { b: 'omelette', lunch: 'beef', dinner: 'fish' },
  { b: 'bhurji', lunch: 'fish', dinner: 'chicken' }
];
const BREAKFAST = {
  omelette: { name: 'Omelette and toast', how: '3 eggs, 2 slices with butter' },
  bhurji: { name: 'Egg bhurji and toast', how: '3 eggs, 2 slices with butter' },
  toast: { name: 'Peanut butter banana toast', how: '2 slices, 1 banana, a glass of milk' }
};
const SIZE = { chicken: 'Palm-size piece', fish: 'Palm-size piece', mutton: 'Palm-size portion', beef: 'Palm-size portion', eggs: '2 eggs', tuna: '1 tin', yogurt: '1 bowl' };
/* Best times, around: up 5:45, workout 6:15, lights out 10:15. */
const MEALTIME = { pre: '5:50 am', breakfast: '7:15 am', lunch: '12:30 pm', shake: '4:00 pm', dinner: '7:30 pm', extra: '9:00 pm' };
const SHAKE_VIDEO = { id: 'EmhmyIbD8ic', by: 'Clean & Delicious', len: '4:32' };

/* ---------- Shop: in the order you walk the shop, one person, one week.
   items = needed for the plan. more = good extras, never counted. ---------- */
const SHOPLIST = [
  { name: 'Dry', pic: 'rice', items: [
    { id: 'rice', name: 'Rice', qty: '1.2 kg' }, { id: 'lentils', name: 'Lentils', qty: '400 g' }, { id: 'oats', name: 'Quick oats, plain', qty: '1 pack' },
    { id: 'bread', name: 'Bread', qty: '1 loaf' }, { id: 'pb', name: 'Peanut butter', home: true }, { id: 'coffee', name: 'Coffee', home: true },
    { id: 'oil', name: 'Cooking oil', home: true }, { id: 'spices', name: 'Spices', home: true }],
    more: [
      { id: 'tuna', name: 'Tinned tuna', why: 'High protein' },
      { id: 'soya', name: 'Soya chunks', why: 'High protein' },
      { id: 'peanuts', name: 'Peanuts', why: 'High protein snack' },
      { id: 'chickpeas', name: 'Chickpeas', why: 'Good protein' },
      { id: 'redbeans', name: 'Red beans', why: 'Good protein' },
      { id: 'milkpowder', name: 'Milk powder', why: 'Protein for shakes' }] },
  { name: 'Fresh', pic: 'carrot', items: [
    { id: 'onion', name: 'Onions' }, { id: 'tomato', name: 'Tomatoes' }, { id: 'cucumber', name: 'Cucumber' },
    { id: 'carrot', name: 'Carrots' }, { id: 'garlic', name: 'Garlic and ginger', home: true }],
    more: [
      { id: 'spinach', name: 'Spinach', why: 'Iron, some protein' },
      { id: 'mushrooms', name: 'Mushrooms', why: 'Some protein' },
      { id: 'greenbeans', name: 'Green beans', why: 'Fibre, vitamins' },
      { id: 'potato', name: 'Potatoes', why: 'Energy' }] },
  { name: 'Fruit', pic: 'banana', items: [{ id: 'banana', name: 'Bananas', qty: '12' }, { id: 'lemon', name: 'Lemons' }],
    more: [
      { id: 'guava', name: 'Guava', why: 'Most protein here' },
      { id: 'avocado', name: 'Avocado', why: 'Healthy fat, energy' },
      { id: 'jackfruit', name: 'Jackfruit', why: 'A little protein' },
      { id: 'mango', name: 'Mango', why: 'Best Nov to Jan' },
      { id: 'lychee', name: 'Lychees', why: 'Best in December' },
      { id: 'watermelon', name: 'Watermelon', why: 'Water for hot days' },
      { id: 'papaya', name: 'Papaya', why: 'Vitamin C' },
      { id: 'pineapple', name: 'Pineapple', why: 'Vitamin C' }] },
  { name: 'Dairy', pic: 'milk', items: [
    { id: 'milk', name: 'Whole milk', qty: '3 L' }, { id: 'yogurt', name: 'Yogurt', qty: '500 g' }, { id: 'butter', name: 'Butter', home: true }],
    more: [
      { id: 'greek', name: 'Greek yogurt', why: 'High protein' },
      { id: 'cheese', name: 'Cheese', why: 'High protein' },
      { id: 'paneer', name: 'Paneer', why: 'High protein' }] },
  { name: 'Protein', pic: 'eggs', items: [
    { id: 'eggs', name: 'Eggs', qty: '30' }, { id: 'chicken', name: 'Chicken', qty: '400 g', or: 'eggs or tinned tuna' },
    { id: 'mutton', name: 'Mutton', qty: '300 g', or: 'beef or chicken' }, { id: 'beef', name: 'Beef', qty: '150 g', or: 'chicken' }],
    more: [
      { id: 'tofu', name: 'Tofu', why: 'Good protein' },
      { id: 'mince', name: 'Minced beef', why: 'High protein' }] },
  { name: 'Frozen', tip: 'Pick these last', pic: 'fish', items: [
    { id: 'fish', name: 'Fish', qty: '500 g', or: 'tinned tuna' }, { id: 'veg', name: 'Mixed vegetables', qty: '1 bag' }],
    more: [
      { id: 'edamame', name: 'Edamame', why: 'High protein beans' },
      { id: 'prawns', name: 'Prawns', why: 'High protein' },
      { id: 'peas', name: 'Green peas', why: 'Good protein' },
      { id: 'broccoli', name: 'Broccoli', why: 'Some protein' },
      { id: 'corn', name: 'Sweet corn', why: 'Energy, fibre' },
      { id: 'berries', name: 'Mixed berries', why: 'For your shake' }] }
];

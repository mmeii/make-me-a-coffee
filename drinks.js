// The menu. Edit freely.
// `cup` is 'mug', 'small' or 'glass'. `layers` are [color, share of the cup], bottom first.
const COFFEE = '#5a3220';
const CREMA = '#b9793f';
const MILK = '#f3dfc1';
const FOAM = '#fff6e6';

// Used in shared links, so 'Oat latte' becomes ?drink=oat-latte.
export const slug = (drink) => drink.name.toLowerCase().replaceAll(' ', '-');

export const DRINKS = [
  { name: 'Espresso', line: 'Small cup, big plans.', cup: 'small', layers: [[COFFEE, 0.55], [CREMA, 0.12]] },
  { name: 'Cortado', line: 'Equal parts calm and awake.', cup: 'small', layers: [[COFFEE, 0.42], [MILK, 0.42]] },
  { name: 'Flat white', line: 'Smooth. No notes.', cup: 'mug', layers: [[CREMA, 0.68], [FOAM, 0.1]] },
  { name: 'Cappuccino', line: 'You deserve the foam moustache.', cup: 'mug', layers: [[COFFEE, 0.3], [MILK, 0.25], [FOAM, 0.35]] },
  { name: 'Oat latte', line: 'A soft start to the day.', cup: 'mug', layers: [['#d8ab73', 0.7], [FOAM, 0.14]] },
  { name: 'Drip coffee', line: 'Reliable. Refills encouraged.', cup: 'mug', layers: [[COFFEE, 0.82]] },
  { name: 'Iced latte', line: 'Iced in any weather. You know who you are.', cup: 'glass', ice: true, layers: [[MILK, 0.45], ['#b9855a', 0.38]] },
  { name: 'Cold brew', line: 'For a morning with a long to-do list.', cup: 'glass', ice: true, layers: [[COFFEE, 0.82]] },
  { name: 'Iced matcha latte', line: 'Not a coffee. I will not be taking questions.', cup: 'glass', ice: true, layers: [[MILK, 0.45], ['#9bc267', 0.38]] },
  { name: 'Affogato', line: 'Dessert for breakfast. It counts.', cup: 'small', scoop: '#fff1cf', layers: [[COFFEE, 0.38]] },
];

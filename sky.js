// The background and greeting follow the time of day. The colors are in style.css.
export function skyFor(hour) {
  if (hour >= 5 && hour < 9) return { sky: 'dawn', greeting: 'Good morning.' };
  if (hour >= 9 && hour < 12) return { sky: 'day', greeting: 'Good morning.' };
  if (hour >= 12 && hour < 17) return { sky: 'afternoon', greeting: 'Good afternoon.' };
  return { sky: 'evening', greeting: 'Good evening.' };
}

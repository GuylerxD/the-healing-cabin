// Next-visit checklist. Tests are ticked when done, questions when asked.
export const BLOOD_TESTS = [
  ["tsh", "TSH"],
  ["ft3", "FT3"],
  ["ft4", "FT4"],
  ["glucose", "סוכר בצום"],
  ["insulin", "אינסולין בצום"],
  ["hba1c", "HbA1c"],
  ["liver", "תפקודי כבד"],
  ["kidney", "תפקודי כליות"],
  ["vitd", "ויטמין D"],
];

export const GYN_QUESTIONS = [
  ["q-insulin", "האם זואלי יכולה להחמיר תנגודת לאינסולין ב-PCOS?"],
  ["q-drsp", "האם כדאי לשקול גלולה עם דרוספירנון (כמו יאז או יסמין)?"],
  ["q-noestrogen", "האם חלופה ללא אסטרוגן (כמו סלינדה) יכולה להתאים לי?"],
  ["q-switch", "אם מחליפים: איך עוברים בבטחה מחפיסה לחפיסה?"],
  ["q-bloat", "להראות את סיכום הנפיחות לפי צבע הגלולה (מכרטיס ״נפיחות בוקר״)"],
];

export const PREP_TOTAL = BLOOD_TESTS.length + GYN_QUESTIONS.length;

export const prepDoneCount = (prep = {}) =>
  [...BLOOD_TESTS, ...GYN_QUESTIONS].filter(([id]) => prep[id]).length;

// Plain text to take to the visit: what's still open.
export function prepText(prep = {}) {
  const tests = BLOOD_TESTS.filter(([id]) => !prep[id]).map(([, l]) => l);
  const questions = GYN_QUESTIONS.filter(([id]) => !prep[id]).map(([, l]) => `• ${l}`);
  const lines = [];
  if (tests.length) {
    lines.push("בדיקות דם לבקש הפניה (רופא/ת משפחה):", tests.join(", "), "");
  }
  if (questions.length) lines.push("שאלות לגינקולוג/ית:", ...questions);
  return lines.join("\n").trim();
}

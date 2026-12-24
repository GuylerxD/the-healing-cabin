// Walking Pad plan: short 10–15 minute segments spread over the day, anchored to
// events (waking up, the biggest meal, bedtime) instead of clock times, so it
// works on shift days too. Progress is by how the back felt, not by the calendar.

export const SEGMENT_REWARD = 3; // coins per segment
export const GOAL_BONUS = 5; // once a day, when the day's minutes goal is reached
export const GLUTE_REWARD = 6;
export const GENTLE_GLUTE_REWARD = 3; // back-pain day: warm-up and breathing only

export const START_MAIN_SPEED = 3.8; // main segment speed when stage 3 begins
export const SPEED_STEP = 0.2; // per good week in stage 3
export const MAX_MAIN_SPEED = 5;
export const CAPPED_SPEED = 3; // back pain / heavy breathing / SOS days

// Order = order of the day
export const SEGMENTS = [
  {
    id: "morning",
    emoji: "🌅",
    title: "מקטע בוקר",
    when: "20–30 דק׳ אחרי שקמת",
    speed: [2.8, 3.2],
    focus: "שחרור הנוקשות של הבוקר והתעוררות עדינה",
  },
  {
    id: "postMeal",
    emoji: "🍽️",
    title: "אחרי הארוחה הגדולה",
    when: "בתוך 15–30 דק׳ מסוף הארוחה הגדולה של היום",
    speed: [3.0, 3.5],
    focus:
      "המקטע הכי חשוב ל-PCOS: מוריד את קפיצת הסוכר והאינסולין ועוזר לעיכול",
    note: "בלי לשכב אחרי האוכל (ריפלוקס) — את תרגילי הרצפה עושים אחרי המקטע המרכזי",
  },
  {
    id: "main",
    emoji: "⚡",
    title: "המקטע המרכזי",
    when: "שעה–שעתיים אחרי האוכל",
    speed: [3.8, 4.5],
    focus: "הקצב הכי זריז של היום — ואחריו מקום טוב לתוספת הישבן",
  },
  {
    id: "evening",
    emoji: "🌙",
    title: "מקטע ערב",
    when: "עד שעה לפני השינה",
    speed: [2.5, 3.0],
    focus: "הורדת המתח מהישיבה, ובסוף 5 דק׳ מתיחות עדינות",
  },
];

// role: core = part of every day; choice = morning OR evening; locked = opens in a later stage
export const STAGES = {
  1: {
    name: "הרגל ונוחות",
    hint: "2 מקטעים קבועים בקצב שאפשר לדבר בו בחופשיות",
    choiceMinutes: 0,
    segments: {
      morning: { role: "locked", minutes: 10 },
      postMeal: { role: "core", minutes: 10 },
      main: { role: "core", minutes: 10, speed: [3.5, 4.0] },
      evening: { role: "locked", minutes: 10 },
    },
  },
  2: {
    name: "הרחבה",
    hint: "מוסיפים מקטע בוקר או ערב, והמרכזי מתארך",
    choiceMinutes: 10,
    segments: {
      morning: { role: "choice", minutes: 10 },
      postMeal: { role: "core", minutes: 10 },
      main: { role: "core", minutes: 15 },
      evening: { role: "choice", minutes: 10 },
    },
  },
  3: {
    name: "קצב",
    hint: "רק המקטע המרכזי מאיץ — 0.2 קמ״ש בכל שבוע טוב, בלי להאריך את הצעד",
    choiceMinutes: 10,
    segments: {
      morning: { role: "choice", minutes: 10 },
      postMeal: { role: "core", minutes: 10 },
      main: { role: "core", minutes: 15 },
      evening: { role: "choice", minutes: 10 },
    },
  },
};

export const PAD_TIPS = [
  "צעד קצר וזריז ודחיפה מהישבן — שומר על כופפי הירך רגועים ומוריד עומס מהברכיים ומהדיסקים.",
  "מבט קדימה: טלפון או סרטון בגובה העיניים, לא ביד למטה — צוואר וגב ישרים.",
  "נעלי ספורט מרופדות גם בהליכה קצרה בבית.",
  "מבחן הדיבור: צריך להצליח לדבר במשפטים מלאים. מתנשפת? מאטים.",
  "כוס מים בסוף כל מקטע — כך מגיעים בקלות ליעד השתייה.",
];

export const PAD_SAFETY = [
  "עולים כשהמסוע עומד, ומתחילים תמיד במהירות הנמוכה ביותר.",
  "מאטים עד עצירה מלאה לפני שיורדים.",
  "אם יש מפתח בטיחות (קליפס) — מחברים אותו לבגד.",
  "כאב שמקרין לרגל, נימול או עקצוץ — עוצרים מיד.",
];

// ---------- Glute add-on (no equipment) ----------
// Floor work on a thick folded blanket and a small pillow under the head.
// Side-lying exercises can be done on the bed; bridges on the floor (a mattress sinks).

export const GLUTE_SETUP =
  "שמיכה עבה מקופלת פעמיים על הרצפה וכרית קטנה מתחת לראש. את התרגילים על הצד אפשר לעשות גם על המיטה; את הגשרים — על הרצפה.";

export const GLUTE_WARMUP = [
  {
    name: "הטיות אגן",
    amount: "10 חזרות איטיות",
    how: "ברכיים כפופות ברוחב האגן. בנשיפה מצמידות בעדינות את הגב התחתון לשמיכה, בשאיפה משחררות.",
  },
  {
    name: "החלקות עקב",
    amount: "8 לכל רגל",
    how: "מחליקות עקב אחד קדימה עד שהרגל ישרה, וחוזרות. הגב התחתון נשאר רגוע ושקט.",
  },
  {
    name: "פרפר בשכיבה",
    amount: "45 שניות",
    how: "כפות הרגליים צמודות והברכיים נופלות לצדדים מעצמן, בלי לדחוף.",
  },
];

export const GLUTE_COOLDOWN = [
  {
    name: "נשימה 4–6",
    amount: "2 דקות",
    how: "שאיפה באף ל-4, נשיפה ארוכה ל-6 — מורידה קורטיזול.",
  },
  {
    name: "חיבוק ברך אחת",
    amount: "20 שניות לכל רגל",
    how: "מקרבות ברך אחת לחזה בעדינות. אם כפיפה קדימה מעוררת כאב בגב — מדלגות.",
  },
  {
    name: "כוס מים",
    amount: "💧",
    how: "חלק מיעד השתייה היומי.",
  },
];

// stage 1 / stage 2+ values: sets[i], reps[i], hold[i] (seconds per rep, optional)
export const GLUTE_WORKOUTS = {
  A: {
    title: "אימון A — גשרים וצדפות",
    exercises: [
      {
        id: "bridge-tempo",
        name: "גשר בירידה איטית",
        how: "דוחפות מהעקבים ומרימות את האגן לקו ישר, צלעות אסופות ובלי להקשית את הגב. 2 שניות כיווץ למעלה, 3 שניות ירידה.",
        sets: [2, 3],
        reps: [12, 15],
        rest: 45,
        youtubeQuery: "glute bridge slow eccentric beginner",
        band: {
          name: "גשר עם גומייה ודחיפה החוצה",
          how: "גומייה שטוחה 3–4 ס״מ מעל הברכיים. דוחפות מהעקבים לגשר ובמקביל דוחפות קלות את הברכיים החוצה נגד הגומייה. יורדות לאט.",
          youtubeQuery: "banded glute bridge",
        },
      },
      {
        id: "supine-abd",
        name: "הרחקת ירך על הגב — עם הידיים",
        how: "שוכבות עם ברכיים כפופות, כפות הידיים על הצד החיצוני של הברכיים. הברכיים דוחפות החוצה נגד הידיים, הידיים לא נותנות להן לזוז.",
        sets: [2, 3],
        reps: [8, 10],
        hold: [5, 5],
        rest: 30,
        youtubeQuery: "isometric hip abduction lying manual resistance",
        band: {
          name: "הרחקת ירך על הגב עם גומייה",
          how: "גומייה מעל הברכיים. פותחות את הברכיים החוצה בשליטה, עוצרות שנייה בשיא וסוגרות לאט בלי להפיל אותן פנימה.",
          reps: [15, 15],
          hold: null,
          youtubeQuery: "supine banded hip abduction",
        },
      },
      {
        id: "clamshell",
        name: "צדפה עם החזקה",
        how: "על הצד, ברכיים כפופות ואגן ניצב לרצפה. מרימות את הברך העליונה, כפות הרגליים צמודות, בלי לגלגל את האגן אחורה.",
        sets: [2, 3],
        reps: [8, 10],
        hold: [5, 5],
        perSide: true,
        rest: 30,
        youtubeQuery: "clamshell exercise hold",
      },
      {
        id: "side-abd",
        name: "הרחקה צידית ברגל ישרה",
        how: "הרגל התחתונה כפופה לייצוב, העליונה ישרה בקו הגוף. מרימות לאט מהצד של הישבן — לא מהמותן — ומורידות בשליטה.",
        sets: [2, 3],
        reps: [10, 12],
        perSide: true,
        rest: 30,
        youtubeQuery: "side lying hip abduction",
      },
      {
        id: "bridge-squeeze",
        name: "גשר עם לחיצת כרית",
        how: "כרית מקופלת או מגבת מגולגלת בין הברכיים. לוחצות אותה פנימה ומרימות לגשר מבוקר, בטן תחתונה אסופה.",
        sets: [2, 3],
        reps: [10, 12],
        rest: 45,
        youtubeQuery: "glute bridge pillow squeeze",
      },
    ],
  },
  B: {
    title: "אימון B — החזקות וירך פנימית",
    exercises: [
      {
        id: "bridge-hold",
        name: "גשר בהחזקה",
        how: "מרימות לגשר ומחזיקות בנשימה רגילה. הישבן עובד, לא הגב — אם הגב התחתון מתחיל לעבוד, יורדים מעט.",
        sets: [3, 3],
        reps: [1, 1],
        hold: [20, 30],
        rest: 30,
        youtubeQuery: "glute bridge hold isometric",
      },
      {
        id: "frog-pump",
        name: "גשר צפרדע",
        how: "כפות הרגליים צמודות זו לזו והברכיים פתוחות לצדדים. מרימות את האגן בטווח קטן ומכווצות את הישבן למעלה.",
        sets: [2, 3],
        reps: [12, 15],
        rest: 45,
        youtubeQuery: "frog pump glute exercise",
      },
      {
        id: "reverse-clam",
        name: "צדפה הפוכה",
        how: "על הצד, ברכיים כפופות וצמודות. מרימות את כף הרגל העליונה כשהברכיים נשארות צמודות, ומורידות לאט.",
        sets: [2, 3],
        reps: [10, 12],
        perSide: true,
        rest: 30,
        youtubeQuery: "reverse clamshell exercise",
      },
      {
        id: "adductor-lift",
        name: "הרמת ירך פנימית על הצד",
        how: "על הצד, הרגל העליונה כפופה קדימה ונחה על כרית. הרגל התחתונה ישרה — מרימות אותה כמה סנטימטרים ומורידות לאט.",
        sets: [2, 3],
        reps: [10, 12],
        perSide: true,
        rest: 30,
        youtubeQuery: "side lying inner thigh lift",
      },
      {
        id: "side-abd-toe",
        name: "הרחקה צידית, בוהן מעט למטה",
        how: "כמו הרחקה צידית, אבל הבוהן פונה מעט לרצפה והרגל קצת מאחורי קו הגוף — כך עובד בעיקר הישבן הצידי.",
        sets: [2, 3],
        reps: [10, 12],
        perSide: true,
        rest: 30,
        youtubeQuery: "side lying hip abduction glute medius",
      },
    ],
  },
};

import { Banana, Leaf, Activity, Ban, Lightbulb, Popcorn } from "lucide-react";
import { SNACKS } from "../lib/snackBank";

// Static guide: balancing potassium and sodium with PCOS. Read-only, nothing to track.
const SECTIONS = [
  {
    icon: Banana,
    title: "יותר אשלגן",
    text: "מאזן את הנתרן ועוזר לגוף לשחרר עודפי נוזלים.",
    items: [
      "אבוקדו",
      "סלמון",
      "טונה",
      "בטטה",
      "תפוח אדמה",
      "יוגורט",
      "עגבניות",
      "מלפפון",
      "תרד",
      "בננה",
    ],
  },
  {
    icon: Leaf,
    title: "פחות נתרן, יותר טעם",
    text: "לצמצם מזון מעובד, שימורים ורטבים מלוחים כמו סויה וטריאקי. במקומם:",
    items: [
      "אבקת שום",
      "אבקת בצל",
      "פפריקה מעושנת",
      "כמון",
      "זעתר",
      "לימון",
    ],
  },
  {
    icon: Activity,
    title: "סוכר ואינסולין יציבים",
    text: "חלבון וסיבים בכל ארוחה ופחות סוכרים פשוטים. קפיצות אינסולין גורמות לכליות לאגור נתרן ומים.",
  },
];

export default function SaltGuide() {
  return (
    <div className="space-y-3 text-right" dir="rtl">
      <div className="divide-y divide-ink/15">
        {SECTIONS.map(({ icon: Icon, title, text, items }) => (
          <div key={title} className="space-y-2 py-3 first:pt-0">
            <p className="flex items-center gap-2 text-xs font-bold text-ink">
              <Icon className="h-4 w-4 shrink-0 text-moss" aria-hidden />
              {title}
            </p>
            <p className="text-xs text-ink-soft">{text}</p>
            {items && (
              <div className="flex flex-wrap gap-1.5">
                {items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-ink/15 bg-surface px-2.5 py-0.5 text-2xs text-ink"
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <p className="flex items-start gap-2 border-t border-ink/15 pt-3 text-xs text-ink-soft">
        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-moss" aria-hidden />
        <span>
          <strong className="text-ink">חלומי עם פחות מלח: </strong>
          משרים את החלומי החתוכה 10 דקות בקערה עם מים פושרים, ורק אחר כך מייבשים
          ומתבלים. זה שוטף חלק מהמלח החיצוני.
        </span>
      </p>

      <div className="space-y-2 border-t border-ink/15 pt-3 text-xs text-ink-soft">
        <p className="flex items-center gap-2 font-bold text-ink">
          <Popcorn className="h-4 w-4 shrink-0 text-moss" aria-hidden />
          כללי הנשנושים והכמויות
        </p>
        <ul className="list-disc space-y-1 pr-4">
          {SNACKS.filter((s) => s.portion).map((s) => (
            <li key={s.id}>
              <strong className="text-ink">
                {s.emoji} {s.label} (עד {s.limit} בשבוע):
              </strong>{" "}
              {s.portion}
            </li>
          ))}
          <li>מעבירים מראש לקערית קטנה לפני שמתיישבים, וחולקים עם גיא.</li>
          <li>במבה קלאסית בלבד: הגרסאות הממולאות והמצופות מוסיפות סוכר.</li>
          <li>
            ערב עם מונסטר: רק במבה קלאסית, דובונים או נשנוש ביתי, בלי צ׳יטוס או
            פופקו.
          </li>
        </ul>
      </div>

      <p className="flex items-start gap-2 rounded-xl border border-berry/30 bg-berry/10 p-3 text-xs text-berry">
        <Ban className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <span>
          <strong>בלי פתרונות קיצון:</strong> לא כדורים משתנים, לא חליטות ״ניקוי
          רעלים״ ולא דיאטות כסאח. הם מעלים קורטיזול ומחמירים את אגירת הנוזלים.
        </span>
      </p>
    </div>
  );
}

// Haifa places where a vegetarian and a picky meat eater can both eat.
// Checked against menus and listings in December 2026; menus and hours change.
export const DATE_PLACES = [
  {
    id: "bbb",
    name: "BBB",
    address: "שדרות הנשיא 134, מרכז הכרמל",
    her: "המבורגר צמחוני",
    guy: "המבורגר בקר או שניצל",
  },
  {
    id: "hadiktator",
    name: "הדיקטטור",
    address: "שדרות מוריה 105, אחוזה",
    her: "המבורגר צמחוני",
    guy: "המבורגר בקר פשוט",
  },
  {
    id: "agadir",
    name: "אגאדיר",
    address: "דוד פינסקי 6",
    her: "המבורגר צמחוני",
    guy: "המבורגר בקר",
  },
  {
    id: "burger-saloon",
    name: "בורגר סאלון",
    address: "דרך פיק״א 69, רוממה",
    her: "המבורגר צמחוני",
    guy: "המבורגר בקר עם גבינה",
  },
  {
    id: "black-burger",
    name: "בלאק בורגר",
    address: "סינמול, שדרות ההסתדרות 55",
    her: "המבורגר צמחוני",
    guy: "המבורגר בקר",
  },
  {
    id: "raffaello",
    name: "רפאלו",
    address: "מרכז קסטרא, פלימן 8",
    her: "פיצה או פסטה בלי בשר",
    guy: "פיצה פשוטה",
  },
];

export const placeMapUrl = (p) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name} ${p.address} חיפה`)}`;

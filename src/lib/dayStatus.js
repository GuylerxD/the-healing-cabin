import { padMinutesOf } from "./walkingPad";

export const EVENING_FIELDS = ["earlyDinner", "calfRaises", "legsUp"];

export const morningDoneCount = (day) =>
  [day?.qlaira, day?.acid, day?.bloat].filter(Boolean).length;

export const isMorningComplete = (day) => morningDoneCount(day) === 3;

export const eveningDoneCount = (day) =>
  EVENING_FIELDS.filter((field) => Boolean(day?.[field])).length;

export const isWorkoutDoneToday = (day) =>
  Boolean(day?.workouts?.length || padMinutesOf(day) > 0 || day?.glute);

export function greetingForHour(hour) {
  if (hour >= 5 && hour < 12) return "בוקר טוב";
  if (hour >= 12 && hour < 17) return "צהריים טובים";
  if (hour >= 17 && hour < 21) return "ערב טוב";
  return "לילה טוב";
}

export function formatHebrewDate(date = new Date()) {
  return date.toLocaleDateString("he-IL", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

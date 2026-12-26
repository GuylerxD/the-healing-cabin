import { useSyncExternalStore } from "react";
import {
  advancePets,
  applyPetAction,
  boostPetState,
  initialPets,
} from "./lib/pets";
import { snackWeekBonus } from "./lib/snackBank";
import {
  claimGoal,
  needsRollover,
  rolloverGoals,
  swapGoal,
  toggleMark,
} from "./lib/monthlyGoals";
import {
  completeRecharge,
  needsRechargeRollover,
  rolloverRecharge,
  swapRecharge,
} from "./lib/weeklyRecharge";

// Single localStorage-backed store. Bump the key version if the shape changes incompatibly.
const KEY = "healing-cabin-v1";
const DEFAULTS = {
  coins: 0,
  days: {}, // { 'YYYY-MM-DD': { acid, qlaira, pillSet, bloat, bloatAreas, edema, snack, monster, protein, ... } } — daily quests reset by date key
  weighIns: [], // [{ date, kg }]
  owned: [], // pet accessory ids
  worn: null, // accessory ids shown in the picture; null = everything owned (before the wardrobe)
  badges: [], // one-time badges from before the monthly goals; kept, no longer shown
  monthlyGoals: null, // this month's achievements, see lib/monthlyGoals.js
  weeklyRecharge: null, // this week's personal recharge idea, see lib/weeklyRecharge.js
  walkingMinutes: 65, // total accumulated indoor walking minutes (initial baseline)
  sosMode: false, // low energy / asthma mode
  proteinGoal: 110, // grams/day target (range 100g - 120g)
  calorieGoal: 1650, // kcal/day target (range 1600 - 1700 kcal)
  recoveryStart: null, // ms timestamp while Active Recovery runs (survives closing the app)
  longGoal: "", // optional free-text long-term goal shown in the header
  collapsedSections: {}, // { [sectionId]: boolean } - persisted collapse state; missing = closed
  cardsStartClosed: true, // migration flag, see load()
  currentWeight: 99, // Current weight in kg (starting baseline: 99kg)
  startWeight: 99, // Starting weight (99kg)
  goalWeight: 60, // Final goal weight (60kg)
  unlockedWeightMilestones: [], // IDs of claimed / unlocked milestones
  snackWeekKey: null, // Sunday date (YYYY-MM-DD) of the snack-bank week last rolled over
  snackBonusClaimedWeek: null, // week key whose on-plan bonus was already paid
  dogTreats: 0, // Virtual Dog Treats for Mochi in the Idle Room
  homeResetTasks: {}, // { [taskId]: boolean } weekly home checklist
  dailyHomeTasks: null, // { date: 'YYYY-MM-DD', ids: string[] } today's 3 home tasks
  unlockedFurniture: [], // aesthetic furniture unlocked for idle cabin (e.g. "salt-lamp", "tarnaby-lamp")
  lastMochiWalk: null, // timestamp or date of last walk
  roomLighting: "sunset", // "sunset" | "lofi" | "cozy" | "night"
  placedDecor: ["rug", "plant", "salt-lamp"], // active decor placed in room
  petHappiness: { mochi: 85, charlie: 85 }, // legacy; migrated into `pets` on first tick
  pets: null, // tamagotchi state, see lib/pets.js: { mochi, charlie, updatedAt }
  selfCare: null, // personal-care routine, see components/SelfCareRoutine.jsx
  doctorPrep: {}, // { [itemId]: true } next-visit checklist, see components/DoctorPrep.jsx
  doctorNotes: "", // free-text notes from / for the visit
  movementTab: "daily", // "daily" | "pad": sub-tab of the Movement screen
  walkingPad: null, // Walking Pad plan state, see lib/walkingPad.js (day.pad / day.glute per day)
};

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) ?? {};
    // Drop fields no feature uses any more (geminiApiKey: removed AI meal logger;
    // shift / inventory / prepPlan / customMealPlanDay: never read)
    for (const k of [
      "geminiApiKey",
      "shift",
      "inventory",
      "prepPlan",
      "customMealPlanDay",
    ]) {
      delete saved[k];
    }
    // The weekly sweet tokens were replaced by the snack bank. Once, pay out the
    // leftover tokens of the last tracked week if its bonus wasn't collected yet.
    if ("sweetTokensSpent" in saved) {
      if (
        saved.sweetBankWeekKey &&
        saved.sweetBankClaimedWeek !== saved.sweetBankWeekKey
      ) {
        saved.coins =
          (saved.coins ?? 0) + Math.max(0, 4 - (saved.sweetTokensSpent ?? 0)) * 10;
      }
      delete saved.sweetTokensSpent;
      delete saved.sweetBankWeekKey;
      delete saved.sweetBankClaimedWeek;
    }
    // Cards now start closed. Once, drop open/closed states saved under the old
    // open-by-default layout so every card starts closed; later toggles persist.
    if (!saved.cardsStartClosed) {
      saved.collapsedSections = {};
      saved.cardsStartClosed = true;
    }
    return { ...DEFAULTS, ...saved };
  } catch {
    return DEFAULTS;
  }
}

let state = load();
const listeners = new Set();

// After a backup restore rewrites localStorage: adopt it in memory, so a write that
// happens before the page reloads saves the restored data instead of the old state.
export function reloadCabinFromStorage() {
  state = load();
  listeners.forEach((l) => l());
}

// localStorage (~5MB) is shared with My Recipes on the same origin, so a write can fail
// when it is full. Keep working from memory and let the UI warn instead of crashing.
export const STORAGE_ERROR_EVENT = "cabin-storage-error";

export function setCabin(fn) {
  state = fn(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (err) {
    console.error("Healing Cabin: saving failed", err);
    window.dispatchEvent(new CustomEvent(STORAGE_ERROR_EVENT));
  }
  listeners.forEach((l) => l());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const todayKey = () => new Date().toLocaleDateString("en-CA"); // local YYYY-MM-DD

export const dateKeyWithOffset = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString("en-CA");
};

export const getCabin = () => state;

// ---- Tamagotchi pets ----
const withPetsUpToDate = (s, now) =>
  advancePets(s.pets ?? initialPets(s.petHappiness, now), now, s.recoveryStart);

export function tickPets(now = Date.now()) {
  setCabin((s) => {
    // Skip sub-minute ticks to avoid needless writes
    if (s.pets && now - (s.pets.updatedAt ?? 0) < 60_000) return s;
    return { ...s, pets: withPetsUpToDate(s, now) };
  });
}

// Returns { ok, message } so the UI can explain a refused action.
export function petAction(petId, action) {
  const now = Date.now();
  let result = { ok: false, message: "" };
  setCabin((s) => {
    const r = applyPetAction(
      { ...s, pets: withPetsUpToDate(s, now) },
      petId,
      action,
      now,
    );
    result = { ok: r.ok, message: r.message };
    return r.ok ? r.state : s;
  });
  return result;
}

export function boostPet(petId, deltas) {
  const now = Date.now();
  setCabin((s) =>
    boostPetState({ ...s, pets: withPetsUpToDate(s, now) }, petId, deltas),
  );
}

// ---- Weekly snack bank (week starts Sunday), see lib/snackBank.js ----
export const sweetWeekKey = (d = new Date()) => {
  const sunday = new Date(d);
  sunday.setDate(d.getDate() - d.getDay());
  return sunday.toLocaleDateString("en-CA");
};

// Motzei Shabbat: Saturday from 18:00
export const isWeekBonusWindow = (d = new Date()) =>
  d.getDay() === 6 && d.getHours() >= 18;

// New week: a finished week that stayed on plan pays its bonus if it wasn't collected.
export function rolloverSnackBank() {
  const wk = sweetWeekKey();
  if (state.snackWeekKey === wk) return;
  setCabin((s) => {
    if (s.snackWeekKey === wk) return s;
    if (!s.snackWeekKey) return { ...s, snackWeekKey: wk }; // first run
    const bonus =
      s.snackBonusClaimedWeek === s.snackWeekKey
        ? 0
        : snackWeekBonus(s.days, s.snackWeekKey);
    return { ...s, coins: s.coins + bonus, snackWeekKey: wk };
  });
}

export function claimSnackBonus() {
  if (!isWeekBonusWindow()) return 0;
  const wk = sweetWeekKey();
  let bonus = 0;
  setCabin((s) => {
    if (s.snackBonusClaimedWeek === wk) return s;
    bonus = snackWeekBonus(s.days, wk);
    if (!bonus) return s;
    return {
      ...s,
      coins: s.coins + bonus,
      snackBonusClaimedWeek: wk,
      snackWeekKey: wk,
    };
  });
  return bonus;
}

// ---- Monthly achievements, see lib/monthlyGoals.js ----
export function rolloverMonthlyGoals() {
  if (needsRollover(state, todayKey())) setCabin((s) => rolloverGoals(s, todayKey()));
}
export const claimMonthlyGoal = (id) => setCabin((s) => claimGoal(s, id));
export const swapMonthlyGoal = (id) => setCabin((s) => swapGoal(s, id, todayKey()));
export const toggleGoalMark = (id) => setCabin((s) => toggleMark(s, id, todayKey()));

// ---- Weekly personal recharge (week starts Sunday), see lib/weeklyRecharge.js ----
export function rolloverWeeklyRecharge() {
  const wk = sweetWeekKey();
  if (needsRechargeRollover(state, wk)) setCabin((s) => rolloverRecharge(s, wk));
}
export const swapWeeklyRecharge = () => setCabin(swapRecharge);
export const completeWeeklyRecharge = () =>
  setCabin((s) => completeRecharge(s, todayKey()));

export const useCabin = () => useSyncExternalStore(subscribe, () => state);

export const PILL_REWARD = 4;

// Idempotent: coins are granted only the first time the pill is marked for that day.
export function markPillTaken(dateKey = todayKey()) {
  setCabin((s) => {
    const day = s.days[dateKey] ?? {};
    if (day.qlaira) return s;
    return {
      ...s,
      coins: s.coins + PILL_REWARD,
      days: { ...s.days, [dateKey]: { ...day, qlaira: true } },
    };
  });
}
export const useToday = () => useCabin().days[todayKey()] ?? {};
export const useDay = (dateKey) => useCabin().days[dateKey] ?? {};

export const addCoins = (n) =>
  setCabin((s) => ({ ...s, coins: Math.max(0, s.coins + n) }));

export function updateDay(dateKey, patch, coins = 0) {
  setCabin((s) => {
    return {
      ...s,
      coins: Math.max(0, s.coins + coins),
      days: { ...s.days, [dateKey]: { ...s.days[dateKey], ...patch } },
    };
  });
}

export function toggleSectionCollapsed(id, forcedState = null) {
  setCabin((s) => {
    const current = s.collapsedSections ?? {};
    const nextVal = forcedState !== null ? forcedState : !(current[id] ?? true); // missing = closed
    return {
      ...s,
      collapsedSections: {
        ...current,
        [id]: nextVal,
      },
    };
  });
}

// Every CollapsibleCard id in the app. Keep in sync when adding a card.
export const SECTION_IDS = [
  "movement-daily-workout",
  "movement-map",
  "movement-extra-workouts",
  "movement-pad-plan",
  "movement-pad-glutes",
  "movement-pad-week",
  "movement-pad-tips",
  "nutrition-protein-bar",
  "nutrition-water",
  "nutrition-sweet-bank",
  "nutrition-reflux",
  "nutrition-salt-guide",
  "lifestyle-selfcare",
  "lifestyle-recharge",
  "lifestyle-home-reset",
  "lifestyle-date-roulette",
  "tracking-morning",
  "tracking-doctor-prep",
  "tracking-energy",
  "tracking-weighin",
  "tracking-history",
  "cabin-pet-room",
  "cabin-badges",
  "cabin-shop",
];

// Section ids start with the id of their tab
const sectionsOf = (tabId) => SECTION_IDS.filter((id) => id.startsWith(`${tabId}-`));

export const areTabSectionsCollapsed = (collapsedSections = {}, tabId) =>
  sectionsOf(tabId).every((id) => collapsedSections[id] !== false); // missing = closed

export function setTabSectionsCollapsed(tabId, collapsed) {
  setCabin((s) => {
    const updated = { ...(s.collapsedSections ?? {}) };
    sectionsOf(tabId).forEach((k) => {
      updated[k] = collapsed;
    });
    return {
      ...s,
      collapsedSections: updated,
    };
  });
}

// Optional coin delta is applied in the same write, so quest toggles stay in sync with coins.
export function updateToday(patch, coins = 0) {
  setCabin((s) => {
    const k = todayKey();
    return {
      ...s,
      coins: Math.max(0, s.coins + coins),
      days: { ...s.days, [k]: { ...s.days[k], ...patch } },
    };
  });
}

export type GoalKind = "simpan" | "hutang";

export type GoalInput = {
  targetSen: number;
  /** Already saved (simpan) or already paid (hutang) when the goal was created. */
  initialSen: number;
  /** Sum of manual and auto-linked entries since creation. */
  entriesSen: number;
  months: number;
  createdAt: number;
};

export type GoalProgress = {
  collectedSen: number;
  remainingSen: number;
  /** 0..1 */
  ratio: number;
  monthsLeft: number;
  monthlyNeededSen: number;
  targetDate: Date;
  done: boolean;
};

/** Whole calendar months between two dates (never negative). */
export const monthsElapsed = (from: number, to: number): number => {
  const a = new Date(from);
  const b = new Date(to);
  const months = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  const adjust = b.getDate() < a.getDate() ? 1 : 0;
  return Math.max(0, months - adjust);
};

export const goalProgress = (goal: GoalInput, now = Date.now()): GoalProgress => {
  const collectedSen = goal.initialSen + goal.entriesSen;
  const remainingSen = Math.max(0, goal.targetSen - collectedSen);
  const monthsLeft = Math.max(1, goal.months - monthsElapsed(goal.createdAt, now));
  const target = new Date(goal.createdAt);
  target.setMonth(target.getMonth() + goal.months);

  return {
    collectedSen,
    remainingSen,
    ratio: goal.targetSen > 0 ? Math.min(1, collectedSen / goal.targetSen) : 0,
    monthsLeft,
    monthlyNeededSen: Math.ceil(remainingSen / monthsLeft),
    targetDate: target,
    done: remainingSen === 0,
  };
};

export function percent(part: number, whole: number): number {
  if (!whole || whole <= 0) return 0;
  return Math.round((part / whole) * 1000) / 10;
}

export function attendancePercent(rows: { classes_held: number; classes_attended: number }[]): number {
  const held = rows.reduce((s, r) => s + Number(r.classes_held), 0);
  const att = rows.reduce((s, r) => s + Number(r.classes_attended), 0);
  return percent(att, held);
}

export function marksPercent(rows: { marks_obtained: number; max_marks: number }[]): number {
  const got = rows.reduce((s, r) => s + Number(r.marks_obtained), 0);
  const max = rows.reduce((s, r) => s + Number(r.max_marks), 0);
  return percent(got, max);
}

/** Attendance below this percentage is flagged as a shortage. */
export const ATTENDANCE_THRESHOLD = 75;

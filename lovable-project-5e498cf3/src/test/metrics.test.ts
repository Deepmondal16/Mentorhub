import { describe, expect, it } from "vitest";
import { attendancePercent, marksPercent, percent } from "@/lib/metrics";

describe("metrics", () => {
  it("attendance is total attended over total held", () => {
    expect(attendancePercent([{ classes_held: 40, classes_attended: 30 }, { classes_held: 60, classes_attended: 50 }])).toBe(80);
  });
  it("marks percent sums obtained over max", () => {
    expect(marksPercent([{ marks_obtained: 18, max_marks: 25 }, { marks_obtained: 57, max_marks: 75 }])).toBe(75);
  });
  it("no data gives 0", () => {
    expect(percent(5, 0)).toBe(0);
  });
});

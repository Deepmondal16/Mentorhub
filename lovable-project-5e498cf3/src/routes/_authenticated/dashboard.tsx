import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, Award, CalendarCheck, ClipboardList, Users } from "lucide-react";
import { allRowsQuery, studentsQuery } from "@/lib/mentor";
import { ATTENDANCE_THRESHOLD, attendancePercent, marksPercent } from "@/lib/metrics";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Mentor Hub" },
      { name: "description", content: "Overview of your mentees' academic performance." },
      { property: "og:title", content: "Dashboard — Mentor Hub" },
      { property: "og:description", content: "Overview of your mentees' academic performance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context: { queryClient: q } }) =>
    Promise.all([q.ensureQueryData(studentsQuery()), q.ensureQueryData(allRowsQuery("attendance_records")), q.ensureQueryData(allRowsQuery("marks")), q.ensureQueryData(allRowsQuery("activities"))]),
  component: Dashboard,
  errorComponent: ({ error }) => <p className="text-destructive">{error instanceof Error ? error.message : "Failed to load"}</p>,
  notFoundComponent: () => <p>Not found</p>,
});

function Dashboard() {
  const { data: students } = useSuspenseQuery(studentsQuery());
  const { data: att } = useSuspenseQuery(allRowsQuery("attendance_records"));
  const { data: marks } = useSuspenseQuery(allRowsQuery("marks"));
  const { data: acts } = useSuspenseQuery(allRowsQuery("activities"));

  const per = students.map((s) => ({
    id: s.id,
    name: s.full_name.split(" ")[0] ?? s.full_name,
    full: s.full_name,
    attendance: attendancePercent(att.filter((a) => a.student_id === s.id)),
    marks: marksPercent(marks.filter((m) => m.student_id === s.id)),
    hasAtt: att.some((a) => a.student_id === s.id),
  }));
  const mar = acts.filter((a) => a.kind === "MAR").reduce((s, a) => s + Number(a.points), 0);
  const moocs = acts.filter((a) => a.kind === "MOOC").length;
  const shortage = per.filter((p) => p.hasAtt && p.attendance < ATTENDANCE_THRESHOLD);

  const stats = [
    { icon: Users, label: "Mentees", value: students.length },
    { icon: CalendarCheck, label: "Avg. attendance", value: `${attendancePercent(att)}%` },
    { icon: ClipboardList, label: "Avg. marks", value: `${marksPercent(marks)}%` },
    { icon: Award, label: "MAR points · MOOCs", value: `${mar} · ${moocs}` },
  ];

  return (
    <div>
      <h1 className="text-4xl font-bold">Dashboard</h1>
      <p className="mt-1 text-muted-foreground">An overview of all your mentees.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border bg-card p-5">
            <s.icon className="h-5 w-5 text-primary" />
            <p className="mt-3 text-sm text-muted-foreground">{s.label}</p>
            <p className="font-display text-3xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border bg-card p-5">
          <h2 className="text-xl font-semibold">Performance by student</h2>
          {per.length === 0 ? (
            <p className="py-16 text-center text-muted-foreground">
              No students yet. <Link to="/students" className="text-primary underline">Add your first mentee</Link>.
            </p>
          ) : (
            <div className="mt-4 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={per}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis domain={[0, 100]} fontSize={12} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="attendance" name="Attendance %" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="marks" name="Marks %" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <h2 className="flex items-center gap-2 text-xl font-semibold"><AlertTriangle className="h-5 w-5 text-primary" /> Attendance below {ATTENDANCE_THRESHOLD}%</h2>
          {shortage.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No shortages. 🎉</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {shortage.map((p) => (
                <li key={p.id}>
                  <Link to="/students/$studentId" params={{ studentId: p.id }} className="flex justify-between rounded-lg bg-muted px-3 py-2 text-sm hover:bg-accent">
                    <span className="truncate">{p.full}</span><span className="font-semibold text-primary">{p.attendance}%</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

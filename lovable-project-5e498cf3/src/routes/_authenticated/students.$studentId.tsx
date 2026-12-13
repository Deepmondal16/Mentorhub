import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { childRowsQuery, studentQuery } from "@/lib/mentor";
import { ATTENDANCE_THRESHOLD, attendancePercent, marksPercent, percent } from "@/lib/metrics";
import { StudentForm } from "@/components/app/StudentForm";
import { RecordSection } from "@/components/app/RecordSection";
import { DocumentsSection } from "@/components/app/DocumentsSection";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/students/$studentId")({
  head: () => ({
    meta: [
      { title: "Student — Mentor Hub" },
      { name: "description", content: "Mentee profile and academic records." },
      { property: "og:title", content: "Student — Mentor Hub" },
      { property: "og:description", content: "Mentee profile and academic records." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context: { queryClient: q }, params }) => {
    const s = await q.ensureQueryData(studentQuery(params.studentId));
    if (!s) throw notFound();
    await Promise.all((["attendance_records", "marks", "documents", "activities"] as const).map((t) => q.ensureQueryData(childRowsQuery(t, params.studentId))));
  },
  component: StudentPage,
  errorComponent: ({ error }) => <p className="text-destructive">{error instanceof Error ? error.message : "Failed to load"}</p>,
  notFoundComponent: () => <p>Student not found. <Link to="/students" className="text-primary underline">Back to students</Link></p>,
});

const sems = ["1", "2", "3", "4", "5", "6", "7", "8"];
const val = (r: Record<string, unknown>, k: string) => String(r[k] ?? "—");

function StudentPage() {
  const { studentId } = Route.useParams();
  const { data: s } = useSuspenseQuery(studentQuery(studentId));
  const { data: att } = useSuspenseQuery(childRowsQuery("attendance_records", studentId));
  const { data: marks } = useSuspenseQuery(childRowsQuery("marks", studentId));
  const { data: acts } = useSuspenseQuery(childRowsQuery("activities", studentId));
  const qc = useQueryClient();
  const navigate = useNavigate();
  if (!s) return null;

  async function remove() {
    if (!s || !confirm(`Delete ${s.full_name} and all their records?`)) return;
    const { error } = await supabase.from("students").delete().eq("id", s.id);
    if (error) { toast.error(error.message); return; }
    await qc.invalidateQueries();
    void navigate({ to: "/students" });
  }

  const semData = sems
    .map((sem) => ({
      sem: `Sem ${sem}`,
      attendance: attendancePercent(att.filter((a) => String(a.semester) === sem)),
      marks: marksPercent(marks.filter((m) => String(m.semester) === sem)),
      has: att.some((a) => String(a.semester) === sem) || marks.some((m) => String(m.semester) === sem),
    }))
    .filter((d) => d.has);
  const catData = ["internal", "external", "laboratory", "other"].map((c) => ({ category: c, percent: marksPercent(marks.filter((m) => m.category === c)) }));
  const attPct = attendancePercent(att);
  const mar = acts.filter((a) => a.kind === "MAR").reduce((t, a) => t + Number(a.points), 0);

  return (
    <div>
      <Link to="/students" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" /> Students</Link>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-4xl font-bold">{s.full_name}</h1>
          <p className="mt-1 text-muted-foreground">{s.roll_no} · {s.department} · Semester {s.semester}</p>
        </div>
        <div className="flex gap-2">
          <StudentForm student={s} trigger={<Button variant="secondary"><Pencil className="mr-1 h-4 w-4" /> Edit</Button>} />
          <Button variant="outline" size="icon" aria-label="Delete student" onClick={remove}><Trash2 className="h-4 w-4" /></Button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        {[
          ["Attendance", att.length ? `${attPct}%` : "—", att.length > 0 && attPct < ATTENDANCE_THRESHOLD],
          ["Overall marks", marks.length ? `${marksPercent(marks)}%` : "—", false],
          ["MAR points", String(mar), false],
          ["MOOCs", String(acts.filter((a) => a.kind === "MOOC").length), false],
        ].map(([l, v, warn]) => (
          <div key={String(l)} className={"rounded-2xl border p-4 " + (warn ? "border-primary bg-primary/5" : "bg-card")}>
            <p className="text-sm text-muted-foreground">{l}</p>
            <p className={"font-display text-2xl font-bold " + (warn ? "text-primary" : "")}>{v}</p>
          </div>
        ))}
      </div>

      <Tabs defaultValue="profile" className="mt-8">
        <TabsList className="flex h-auto flex-wrap justify-start">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="marks">Marks</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="activities">MAR & MOOCs</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="pt-4">
          <dl className="grid gap-4 rounded-2xl border bg-card p-6 sm:grid-cols-2">
            {([["Email", s.email], ["Phone", s.phone], ["Guardian", s.guardian_name], ["Guardian phone", s.guardian_phone], ["Address", s.address], ["Mentor notes", s.notes]] as const).map(([k, v]) => (
              <div key={k}><dt className="text-xs uppercase tracking-wide text-muted-foreground">{k}</dt><dd className="mt-1 whitespace-pre-wrap">{v || "—"}</dd></div>
            ))}
          </dl>
        </TabsContent>

        <TabsContent value="attendance" className="pt-4">
          <RecordSection table="attendance_records" studentId={studentId}
            fields={[
              { name: "semester", label: "Semester", options: sems, defaultValue: String(s.semester) },
              { name: "subject", label: "Subject", required: true },
              { name: "classes_held", label: "Classes held", type: "number", required: true },
              { name: "classes_attended", label: "Classes attended", type: "number", required: true },
            ]}
            columns={[
              { label: "Sem", render: (r) => val(r, "semester") },
              { label: "Subject", render: (r) => val(r, "subject") },
              { label: "Attended / Held", render: (r) => `${val(r, "classes_attended")} / ${val(r, "classes_held")}` },
              { label: "%", render: (r) => {
                const p = percent(Number(r["classes_attended"]), Number(r["classes_held"]));
                return <span className={p < ATTENDANCE_THRESHOLD ? "font-semibold text-primary" : ""}>{p}%</span>;
              } },
            ]} />
        </TabsContent>

        <TabsContent value="marks" className="pt-4">
          <RecordSection table="marks" studentId={studentId}
            fields={[
              { name: "semester", label: "Semester", options: sems, defaultValue: String(s.semester) },
              { name: "subject", label: "Subject", required: true },
              { name: "category", label: "Type", options: ["internal", "external", "laboratory", "other"] },
              { name: "marks_obtained", label: "Marks obtained", type: "number", required: true },
              { name: "max_marks", label: "Out of", type: "number", required: true, defaultValue: "100" },
            ]}
            columns={[
              { label: "Sem", render: (r) => val(r, "semester") },
              { label: "Subject", render: (r) => val(r, "subject") },
              { label: "Type", render: (r) => <span className="rounded-full bg-secondary px-2 py-0.5 text-xs capitalize text-secondary-foreground">{val(r, "category")}</span> },
              { label: "Score", render: (r) => `${val(r, "marks_obtained")} / ${val(r, "max_marks")}` },
              { label: "%", render: (r) => `${percent(Number(r["marks_obtained"]), Number(r["max_marks"]))}%` },
            ]} />
        </TabsContent>

        <TabsContent value="documents" className="pt-4"><DocumentsSection studentId={studentId} /></TabsContent>

        <TabsContent value="activities" className="pt-4">
          <RecordSection table="activities" studentId={studentId}
            fields={[
              { name: "kind", label: "Type", options: ["MAR", "MOOC"] },
              { name: "title", label: "Activity / course", required: true },
              { name: "provider", label: "Organizer / platform" },
              { name: "points", label: "Points / credits", type: "number" },
              { name: "status", label: "Status", options: ["completed", "ongoing", "pending verification"] },
              { name: "activity_date", label: "Date", type: "date" },
            ]}
            columns={[
              { label: "Type", render: (r) => <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">{val(r, "kind")}</span> },
              { label: "Title", render: (r) => val(r, "title") },
              { label: "Platform", render: (r) => val(r, "provider") },
              { label: "Points", render: (r) => val(r, "points") },
              { label: "Status", render: (r) => <span className="capitalize">{val(r, "status")}</span> },
              { label: "Date", render: (r) => val(r, "activity_date") },
            ]} />
        </TabsContent>

        <TabsContent value="performance" className="pt-4">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border bg-card p-5">
              <h3 className="text-lg font-semibold">Semester trend</h3>
              {semData.length === 0 ? <p className="py-12 text-center text-muted-foreground">Add attendance or marks to see the trend.</p> : (
                <div className="mt-4 h-72"><ResponsiveContainer width="100%" height="100%">
                  <LineChart data={semData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="sem" fontSize={12} /><YAxis domain={[0, 100]} fontSize={12} /><Tooltip /><Legend />
                    <Line type="monotone" dataKey="attendance" name="Attendance %" stroke="var(--chart-1)" strokeWidth={3} />
                    <Line type="monotone" dataKey="marks" name="Marks %" stroke="var(--chart-4)" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer></div>
              )}
            </div>
            <div className="rounded-2xl border bg-card p-5">
              <h3 className="text-lg font-semibold">Marks by assessment type</h3>
              <div className="mt-4 h-72"><ResponsiveContainer width="100%" height="100%">
                <BarChart data={catData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="category" fontSize={12} /><YAxis domain={[0, 100]} fontSize={12} /><Tooltip />
                  <Bar dataKey="percent" name="Score %" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer></div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

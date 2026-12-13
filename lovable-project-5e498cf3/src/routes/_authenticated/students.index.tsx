import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { studentsQuery } from "@/lib/mentor";
import { StudentForm } from "@/components/app/StudentForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authenticated/students/")({
  head: () => ({
    meta: [
      { title: "Students — Mentor Hub" },
      { name: "description", content: "All your mentees." },
      { property: "og:title", content: "Students — Mentor Hub" },
      { property: "og:description", content: "All your mentees." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(studentsQuery()),
  component: Students,
  errorComponent: ({ error }) => <p className="text-destructive">{error instanceof Error ? error.message : "Failed to load"}</p>,
  notFoundComponent: () => <p>Not found</p>,
});

function Students() {
  const { data } = useSuspenseQuery(studentsQuery());
  const [q, setQ] = useState("");
  const list = data.filter((s) => (s.full_name + s.roll_no).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
        <div className="min-w-0">
          <h1 className="text-4xl font-bold">Students</h1>
          <p className="mt-1 text-muted-foreground">{data.length} mentees</p>
        </div>
        <StudentForm trigger={<Button><Plus className="mr-1 h-4 w-4" /> Add student</Button>} />
      </div>
      <div className="relative mt-6 max-w-sm">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search by name or roll no." className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((s) => (
          <Link key={s.id} to="/students/$studentId" params={{ studentId: s.id }} className="rounded-2xl border bg-card p-5 transition hover:shadow-soft">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-secondary-foreground">
                {s.full_name.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold">{s.full_name}</p>
                <p className="truncate text-sm text-muted-foreground">{s.roll_no} · {s.department} · Sem {s.semester}</p>
              </div>
            </div>
          </Link>
        ))}
        {list.length === 0 && <p className="text-muted-foreground">No students found.</p>}
      </div>
    </div>
  );
}

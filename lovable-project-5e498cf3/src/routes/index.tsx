import { createFileRoute, Link } from "@tanstack/react-router";
import { BarChart3, CalendarCheck, FileText, GraduationCap, ClipboardList, Award, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mentor Hub — Centralized mentee management for faculty mentors" },
      { name: "description", content: "Manage mentee profiles, attendance, marks, documents, MAR and MOOCs in one secure dashboard." },
      { property: "og:title", content: "Mentor Hub — Mentor Management System" },
      { property: "og:description", content: "Profiles, attendance, marks, documents and MAR/MOOCs tracking for mentors." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const modules = [
  { icon: GraduationCap, title: "Student Profiles", text: "Create and maintain each mentee's complete profile." },
  { icon: CalendarCheck, title: "Attendance", text: "Record subject-wise attendance and spot shortages early." },
  { icon: ClipboardList, title: "Marks", text: "Internal, external, laboratory and other assessments." },
  { icon: FileText, title: "Documents", text: "Upload and store academic documents securely." },
  { icon: BarChart3, title: "Performance Charts", text: "Visualize academic performance across semesters." },
  { icon: Award, title: "MAR & MOOCs", text: "Track MAR points and MOOC course completions." },
];

const team = [
  ["Ranit Mandal", "Group Leader & Backend Developer"],
  ["Deep Mondal", "UI/UX Designer"],
  ["Dona Mal", "Frontend Developer"],
  ["Seuly Gorai", "Documentation & Presentation"],
];

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-primary">
          <GraduationCap className="h-6 w-6" /> Mentor Hub
        </Link>
        <Button asChild variant="outline"><Link to="/auth">Sign in</Link></Button>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24">
        <div>
          <span className="inline-block rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            For faculty mentors
          </span>
          <h1 className="mt-5 text-5xl font-bold leading-tight text-foreground md:text-6xl">
            Every mentee's record, <span className="text-primary">in one place.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">
            Replace registers, scattered spreadsheets and paper files with a single secure dashboard
            for profiles, attendance, marks, documents and MAR/MOOCs.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/auth">Get started <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
            <Button asChild size="lg" variant="secondary"><a href="#modules">See modules</a></Button>
          </div>
        </div>
        <div className="rounded-3xl bg-hero p-8 text-primary-foreground shadow-soft">
          <p className="text-sm uppercase tracking-widest opacity-80">Workflow</p>
          <ol className="mt-6 space-y-4">
            {["Mentor signs in", "Opens the dashboard", "Updates profile, attendance, marks, documents, MAR & MOOCs", "Records saved centrally", "Performance visualized instantly"].map((s, i) => (
              <li key={s} className="flex items-start gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-secondary-foreground">{i + 1}</span>
                <span className="pt-1">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="modules" className="bg-muted py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-4xl font-bold">Six modules, one dashboard</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((m, i) => (
              <div key={m.title} className="rounded-2xl border bg-card p-6 transition hover:-translate-y-1 hover:shadow-soft">
                <div className="flex items-center justify-between">
                  <m.icon className="h-8 w-8 text-primary" />
                  <span className="font-display text-2xl text-accent">0{i + 1}</span>
                </div>
                <h3 className="mt-4 text-xl font-semibold">{m.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{m.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-4xl font-bold">The team</h2>
        <p className="mt-2 text-muted-foreground">Group 2 · B.Tech CSE, 7th Semester · Supervised by Animesh Sarkar</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {team.map(([n, r]) => (
            <div key={n} className="rounded-2xl border-l-4 border-primary bg-card p-5">
              <p className="font-semibold">{n}</p>
              <p className="text-sm text-muted-foreground">{r}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        Mentor Hub · Dept. of CSE, Sanaka Educational Trust's Group of Institutions, Durgapur
      </footer>
    </div>
  );
}

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { GraduationCap } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Mentor Hub" },
      { name: "description", content: "Sign in to your Mentor Hub dashboard." },
      { property: "og:title", content: "Sign in — Mentor Hub" },
      { property: "og:description", content: "Sign in to your Mentor Hub dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  async function signIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: String(f.get("email")), password: String(f.get("password")) });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    void navigate({ to: "/dashboard" });
  }

  async function signUp(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: String(f.get("email")),
      password: String(f.get("password")),
      options: { emailRedirectTo: window.location.origin + "/dashboard", data: { full_name: String(f.get("name")) } },
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    if (data.session) void navigate({ to: "/dashboard" });
    else toast.success("Check your email to confirm your account.");
  }

  async function google() {
    const res = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/auth" });
    if (res && "error" in res && res.error) toast.error(String(res.error));
    else {
      const { data } = await supabase.auth.getSession();
      if (data.session) void navigate({ to: "/dashboard" });
    }
  }

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="hidden flex-col justify-between bg-hero p-12 text-primary-foreground md:flex">
        <Link to="/" className="flex items-center gap-2 font-display text-2xl font-bold"><GraduationCap /> Mentor Hub</Link>
        <p className="font-display text-4xl leading-snug">Less paperwork.<br />Clearer view of every mentee.</p>
        <p className="text-sm opacity-80">Dept. of CSE · Sanaka Educational Trust's Group of Institutions</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <h1 className="text-3xl font-bold">Welcome, mentor</h1>
          <p className="mt-1 text-sm text-muted-foreground">Sign in or create your account.</p>
          <Button variant="outline" className="mt-6 w-full" onClick={google}>Continue with Google</Button>
          <div className="my-5 text-center text-xs text-muted-foreground">or use email</div>
          <Tabs defaultValue="in">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="in">Sign in</TabsTrigger>
              <TabsTrigger value="up">Sign up</TabsTrigger>
            </TabsList>
            <TabsContent value="in">
              <form onSubmit={signIn} className="space-y-3 pt-3">
                <div><Label htmlFor="e1">Email</Label><Input id="e1" name="email" type="email" required /></div>
                <div><Label htmlFor="p1">Password</Label><Input id="p1" name="password" type="password" required /></div>
                <Button className="w-full" disabled={busy}>Sign in</Button>
              </form>
            </TabsContent>
            <TabsContent value="up">
              <form onSubmit={signUp} className="space-y-3 pt-3">
                <div><Label htmlFor="n2">Full name</Label><Input id="n2" name="name" required /></div>
                <div><Label htmlFor="e2">Email</Label><Input id="e2" name="email" type="email" required /></div>
                <div><Label htmlFor="p2">Password</Label><Input id="p2" name="password" type="password" minLength={8} required /></div>
                <Button className="w-full" disabled={busy}>Create account</Button>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

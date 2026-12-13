import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Download, FileText, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { childRowsQuery, type DocRow } from "@/lib/mentor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function DocumentsSection({ studentId }: { studentId: string }) {
  const qc = useQueryClient();
  const opts = childRowsQuery("documents", studentId);
  const { data } = useSuspenseQuery(opts);
  const [busy, setBusy] = useState(false);

  async function upload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const file = f.get("file");
    if (!(file instanceof File) || file.size === 0) { toast.error("Choose a file");
 return; }
    setBusy(true);
    const { data: u } = await supabase.auth.getUser();
    const path = `${u.user?.id}/${studentId}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
    const up = await supabase.storage.from("student-docs").upload(path, file);
    if (up.error) { setBusy(false); { toast.error(up.error.message);
 return; } }
    const { error } = await supabase.from("documents").insert({ student_id: studentId, title: String(f.get("title") || file.name), file_path: path, file_name: file.name });
    setBusy(false);
    if (error) { toast.error(error.message);
 return; }
    form.reset();
    toast.success("Document uploaded");
    void qc.invalidateQueries({ queryKey: opts.queryKey });
  }

  async function open(d: DocRow) {
    const { data: s, error } = await supabase.storage.from("student-docs").createSignedUrl(d.file_path, 60);
    if (error) { toast.error(error.message);
 return; }
    window.open(s.signedUrl, "_blank");
  }

  const del = useMutation({
    mutationFn: async (d: DocRow) => {
      await supabase.storage.from("student-docs").remove([d.file_path]);
      const { error } = await supabase.from("documents").delete().eq("id", d.id);
      if (error) throw error;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: opts.queryKey }),
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <form onSubmit={upload} className="grid gap-3 rounded-2xl border bg-muted/50 p-4 sm:grid-cols-[1fr_1fr_auto]">
        <div><Label htmlFor="doc-title">Title</Label><Input id="doc-title" name="title" placeholder="e.g. Semester 5 marksheet" /></div>
        <div><Label htmlFor="doc-file">File</Label><Input id="doc-file" name="file" type="file" required /></div>
        <div className="flex items-end"><Button disabled={busy}>{busy ? "Uploading…" : "Upload"}</Button></div>
      </form>
      <ul className="grid gap-3 sm:grid-cols-2">
        {data.map((d) => (
          <li key={d.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border bg-card p-4">
            <FileText className="h-6 w-6 text-primary" />
            <div className="min-w-0">
              <p className="truncate font-medium">{d.title}</p>
              <p className="truncate text-xs text-muted-foreground">{d.file_name} · {new Date(d.created_at).toLocaleDateString()}</p>
            </div>
            <div className="flex">
              <Button size="icon" variant="ghost" aria-label="Open" onClick={() => open(d)}><Download className="h-4 w-4" /></Button>
              <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => del.mutate(d)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </li>
        ))}
        {data.length === 0 && <p className="text-muted-foreground">No documents uploaded.</p>}
      </ul>
    </div>
  );
}

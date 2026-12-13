import { type FormEvent, type ReactNode } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { childRowsQuery } from "@/lib/mentor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type Field = { name: string; label: string; type?: "text" | "number" | "date"; options?: string[]; required?: boolean; defaultValue?: string };
export type Column = { label: string; render: (row: Record<string, unknown>) => ReactNode };

export function RecordSection({ table, studentId, fields, columns }: {
  table: "attendance_records" | "marks" | "activities";
  studentId: string;
  fields: Field[];
  columns: Column[];
}) {
  const qc = useQueryClient();
  const opts = childRowsQuery(table, studentId);
  const { data } = useSuspenseQuery(opts);
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: opts.queryKey });
    void qc.invalidateQueries({ queryKey: [table, "all"] });
  };
  const add = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const { error } = await supabase.from(table).insert({ ...payload, student_id: studentId } as never);
      if (error) throw error;
    },
    onSuccess: () => { invalidate(); toast.success("Saved"); },
    onError: (e) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
    onError: (e) => toast.error(e.message),
  });

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const payload: Record<string, unknown> = {};
    for (const fl of fields) {
      const v = String(f.get(fl.name) ?? "");
      payload[fl.name] = fl.type === "number" ? Number(v || 0) : v || null;
    }
    add.mutate(payload, { onSuccess: () => form.reset() });
  }

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="grid gap-3 rounded-2xl border bg-muted/50 p-4 sm:grid-cols-2 lg:grid-cols-4">
        {fields.map((fl) => (
          <div key={fl.name}>
            <Label htmlFor={table + fl.name}>{fl.label}</Label>
            {fl.options ? (
              <select id={table + fl.name} name={fl.name} defaultValue={fl.defaultValue} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                {fl.options.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <Input id={table + fl.name} name={fl.name} type={fl.type ?? "text"} step="any" required={fl.required ?? false} defaultValue={fl.defaultValue} />
            )}
          </div>
        ))}
        <div className="flex items-end"><Button className="w-full" disabled={add.isPending}>Add</Button></div>
      </form>
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-left text-secondary-foreground">
            <tr>{columns.map((c) => <th key={c.label} className="px-4 py-3 font-semibold">{c.label}</th>)}<th /></tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.id} className="border-t">
                {columns.map((c) => <td key={c.label} className="px-4 py-3">{c.render(row as unknown as Record<string, unknown>)}</td>)}
                <td className="px-4 py-3 text-right">
                  <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => del.mutate(row.id)}><Trash2 className="h-4 w-4" /></Button>
                </td>
              </tr>
            ))}
            {data.length === 0 && <tr><td colSpan={columns.length + 1} className="px-4 py-8 text-center text-muted-foreground">No records yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

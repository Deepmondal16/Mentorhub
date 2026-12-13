import { useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Student } from "@/lib/mentor";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const fields: [keyof Student, string, string?][] = [
  ["full_name", "Full name"],
  ["roll_no", "University roll no."],
  ["email", "Email", "email"],
  ["phone", "Phone"],
  ["department", "Department"],
  ["semester", "Semester", "number"],
  ["guardian_name", "Guardian name"],
  ["guardian_phone", "Guardian phone"],
  ["address", "Address"],
];

export function StudentForm({ student, trigger }: { student?: Student; trigger: ReactNode }) {
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: async (v: Record<string, string>) => {
      const payload = {
        full_name: v["full_name"] ?? "",
        roll_no: v["roll_no"] ?? "",
        email: v["email"] || null,
        phone: v["phone"] || null,
        department: v["department"] || "CSE",
        semester: Number(v["semester"] || 1),
        guardian_name: v["guardian_name"] || null,
        guardian_phone: v["guardian_phone"] || null,
        address: v["address"] || null,
        notes: v["notes"] || null,
      };
      const { error } = student
        ? await supabase.from("students").update(payload).eq("id", student.id)
        : await supabase.from("students").insert(payload);
      if (error) throw error;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["students"] });
      if (student) void qc.invalidateQueries({ queryKey: ["student", student.id] });
      toast.success(student ? "Profile updated" : "Student added");
      setOpen(false);
    },
    onError: (e) => toast.error(e.message),
  });
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    save.mutate(Object.fromEntries([...f.entries()].map(([k, v]) => [k, String(v)])));
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader><DialogTitle>{student ? "Edit profile" : "Add student"}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
          {fields.map(([k, label, type]) => (
            <div key={k} className={k === "address" ? "sm:col-span-2" : ""}>
              <Label htmlFor={k}>{label}</Label>
              <Input id={k} name={k} type={type ?? "text"} required={k === "full_name" || k === "roll_no"}
                defaultValue={student ? String(student[k] ?? "") : k === "department" ? "CSE" : k === "semester" ? "1" : ""} />
            </div>
          ))}
          <div className="sm:col-span-2">
            <Label htmlFor="notes">Mentor notes</Label>
            <Textarea id="notes" name="notes" defaultValue={student?.notes ?? ""} />
          </div>
          <Button className="sm:col-span-2" disabled={save.isPending}>Save</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

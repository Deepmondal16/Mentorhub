import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type T = Database["public"]["Tables"];
export type Student = T["students"]["Row"];
export type Attendance = T["attendance_records"]["Row"];
export type Mark = T["marks"]["Row"];
export type DocRow = T["documents"]["Row"];
export type Activity = T["activities"]["Row"];

export type ChildTable = "attendance_records" | "marks" | "documents" | "activities";

export const studentsQuery = () =>
  queryOptions({
    queryKey: ["students"],
    queryFn: async () => {
      const { data, error } = await supabase.from("students").select("*").order("full_name");
      if (error) throw error;
      return data;
    },
  });

export const studentQuery = (id: string) =>
  queryOptions({
    queryKey: ["student", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("students").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

export const allRowsQuery = <K extends ChildTable>(table: K) =>
  queryOptions({
    queryKey: [table, "all"],
    queryFn: async () => {
      const { data, error } = await supabase.from(table as "marks").select("*").order("created_at");
      if (error) throw error;
      return data as unknown as T[K]["Row"][];
    },
  });

export const childRowsQuery = <K extends ChildTable>(table: K, studentId: string) =>
  queryOptions({
    queryKey: [table, studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from(table as "marks")
        .select("*")
        .eq("student_id", studentId)
        .order("created_at");
      if (error) throw error;
      return data as unknown as T[K]["Row"][];
    },
  });

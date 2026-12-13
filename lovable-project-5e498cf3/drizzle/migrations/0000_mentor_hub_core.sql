
CREATE TABLE public.students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id uuid NOT NULL DEFAULT auth.uid(),
  full_name text NOT NULL,
  roll_no text NOT NULL,
  email text,
  phone text,
  department text NOT NULL DEFAULT 'CSE',
  semester integer NOT NULL DEFAULT 1,
  guardian_name text,
  guardian_phone text,
  address text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX students_mentor_idx ON public.students (mentor_id, created_at DESC);

CREATE TABLE public.attendance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id uuid NOT NULL DEFAULT auth.uid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  semester integer NOT NULL,
  subject text NOT NULL,
  classes_held integer NOT NULL DEFAULT 0,
  classes_attended integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX attendance_student_idx ON public.attendance_records (student_id);
CREATE INDEX attendance_mentor_idx ON public.attendance_records (mentor_id);

CREATE TABLE public.marks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id uuid NOT NULL DEFAULT auth.uid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  semester integer NOT NULL,
  subject text NOT NULL,
  category text NOT NULL DEFAULT 'internal',
  marks_obtained numeric NOT NULL DEFAULT 0,
  max_marks numeric NOT NULL DEFAULT 100,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX marks_student_idx ON public.marks (student_id);
CREATE INDEX marks_mentor_idx ON public.marks (mentor_id);

CREATE TABLE public.documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id uuid NOT NULL DEFAULT auth.uid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  title text NOT NULL,
  file_path text NOT NULL,
  file_name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX documents_student_idx ON public.documents (student_id);
CREATE INDEX documents_mentor_idx ON public.documents (mentor_id);

CREATE TABLE public.activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id uuid NOT NULL DEFAULT auth.uid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  kind text NOT NULL DEFAULT 'MAR',
  title text NOT NULL,
  provider text,
  points numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'completed',
  activity_date date,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX activities_student_idx ON public.activities (student_id);
CREATE INDEX activities_mentor_idx ON public.activities (mentor_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.students, public.attendance_records, public.marks, public.documents, public.activities TO authenticated;
GRANT ALL ON public.students, public.attendance_records, public.marks, public.documents, public.activities TO service_role;

ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own students" ON public.students FOR ALL TO authenticated USING (mentor_id = (select auth.uid())) WITH CHECK (mentor_id = (select auth.uid()));
CREATE POLICY "own attendance" ON public.attendance_records FOR ALL TO authenticated USING (mentor_id = (select auth.uid())) WITH CHECK (mentor_id = (select auth.uid()) AND student_id IN (select id from public.students where mentor_id = (select auth.uid())));
CREATE POLICY "own marks" ON public.marks FOR ALL TO authenticated USING (mentor_id = (select auth.uid())) WITH CHECK (mentor_id = (select auth.uid()) AND student_id IN (select id from public.students where mentor_id = (select auth.uid())));
CREATE POLICY "own documents" ON public.documents FOR ALL TO authenticated USING (mentor_id = (select auth.uid())) WITH CHECK (mentor_id = (select auth.uid()) AND student_id IN (select id from public.students where mentor_id = (select auth.uid())));
CREATE POLICY "own activities" ON public.activities FOR ALL TO authenticated USING (mentor_id = (select auth.uid())) WITH CHECK (mentor_id = (select auth.uid()) AND student_id IN (select id from public.students where mentor_id = (select auth.uid())));

CREATE POLICY "mentor docs read" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'student-docs' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "mentor docs insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'student-docs' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "mentor docs delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'student-docs' AND (storage.foldername(name))[1] = (select auth.uid())::text);

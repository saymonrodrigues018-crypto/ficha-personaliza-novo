
-- 1. Tabela de vínculo muitos-para-muitos
CREATE TABLE IF NOT EXISTS public.trainer_students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  trainer_id uuid NOT NULL,
  student_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (trainer_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_trainer_students_trainer ON public.trainer_students(trainer_id);
CREATE INDEX IF NOT EXISTS idx_trainer_students_student ON public.trainer_students(student_id);

ALTER TABLE public.trainer_students ENABLE ROW LEVEL SECURITY;

-- 2. Função helper SECURITY DEFINER (evita recursão em RLS)
CREATE OR REPLACE FUNCTION public.is_trainer_of(_trainer uuid, _student uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.trainer_students
    WHERE trainer_id = _trainer AND student_id = _student
  )
$$;

-- 3. Migrar vínculos existentes
INSERT INTO public.trainer_students (trainer_id, student_id)
SELECT trainer_id, id FROM public.profiles
WHERE trainer_id IS NOT NULL
ON CONFLICT (trainer_id, student_id) DO NOTHING;

-- 4. RLS para trainer_students
CREATE POLICY "trainer views own links"
  ON public.trainer_students FOR SELECT TO authenticated
  USING (trainer_id = auth.uid());

CREATE POLICY "student views own links"
  ON public.trainer_students FOR SELECT TO authenticated
  USING (student_id = auth.uid());

CREATE POLICY "trainer deletes own link"
  ON public.trainer_students FOR DELETE TO authenticated
  USING (trainer_id = auth.uid() AND public.has_role(auth.uid(), 'treinador'));

CREATE POLICY "student deletes own link"
  ON public.trainer_students FOR DELETE TO authenticated
  USING (student_id = auth.uid());

-- (inserts são feitos via RPC SECURITY DEFINER, sem policy de INSERT)

-- 5. Atualizar policies de profiles para usar a tabela de vínculo
DROP POLICY IF EXISTS "trainer views students profiles" ON public.profiles;
DROP POLICY IF EXISTS "trainer updates student profile" ON public.profiles;

CREATE POLICY "trainer views linked student profile"
  ON public.profiles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'treinador') AND public.is_trainer_of(auth.uid(), id));

CREATE POLICY "trainer updates linked student profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'treinador') AND public.is_trainer_of(auth.uid(), id));

-- aluno vê perfil dos próprios treinadores
CREATE POLICY "student views own trainers profiles"
  ON public.profiles FOR SELECT TO authenticated
  USING (public.is_trainer_of(id, auth.uid()));

-- 6. Workouts: qualquer treinador vinculado pode CRUD
DROP POLICY IF EXISTS "trainer views own workouts" ON public.workouts;
DROP POLICY IF EXISTS "trainer creates workouts" ON public.workouts;
DROP POLICY IF EXISTS "trainer updates own workouts" ON public.workouts;
DROP POLICY IF EXISTS "trainer deletes own workouts" ON public.workouts;

CREATE POLICY "trainers linked view workouts"
  ON public.workouts FOR SELECT TO authenticated
  USING (public.is_trainer_of(auth.uid(), student_id));

CREATE POLICY "trainers linked create workouts"
  ON public.workouts FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'treinador') AND public.is_trainer_of(auth.uid(), student_id));

CREATE POLICY "trainers linked update workouts"
  ON public.workouts FOR UPDATE TO authenticated
  USING (public.is_trainer_of(auth.uid(), student_id));

CREATE POLICY "trainers linked delete workouts"
  ON public.workouts FOR DELETE TO authenticated
  USING (public.is_trainer_of(auth.uid(), student_id));

-- 7. Exercises: qualquer treinador vinculado ao aluno do workout
DROP POLICY IF EXISTS "trainer manages exercises insert" ON public.exercises;
DROP POLICY IF EXISTS "trainer manages exercises update" ON public.exercises;
DROP POLICY IF EXISTS "trainer manages exercises delete" ON public.exercises;
DROP POLICY IF EXISTS "view exercises if can view workout" ON public.exercises;

CREATE POLICY "view exercises if linked or owner"
  ON public.exercises FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.workouts w
    WHERE w.id = exercises.workout_id
      AND (w.student_id = auth.uid() OR public.is_trainer_of(auth.uid(), w.student_id))
  ));

CREATE POLICY "linked trainers insert exercises"
  ON public.exercises FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.workouts w
    WHERE w.id = exercises.workout_id AND public.is_trainer_of(auth.uid(), w.student_id)
  ));

CREATE POLICY "linked trainers update exercises"
  ON public.exercises FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.workouts w
    WHERE w.id = exercises.workout_id AND public.is_trainer_of(auth.uid(), w.student_id)
  ));

CREATE POLICY "linked trainers delete exercises"
  ON public.exercises FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.workouts w
    WHERE w.id = exercises.workout_id AND public.is_trainer_of(auth.uid(), w.student_id)
  ));

-- 8. Evolution: qualquer treinador vinculado
DROP POLICY IF EXISTS "trainer creates evolution" ON public.evolution;
DROP POLICY IF EXISTS "trainer updates evolution" ON public.evolution;
DROP POLICY IF EXISTS "trainer deletes evolution" ON public.evolution;
DROP POLICY IF EXISTS "trainer views student evolution" ON public.evolution;

CREATE POLICY "linked trainers view evolution"
  ON public.evolution FOR SELECT TO authenticated
  USING (public.is_trainer_of(auth.uid(), student_id));

CREATE POLICY "linked trainers insert evolution"
  ON public.evolution FOR INSERT TO authenticated
  WITH CHECK (recorded_by = auth.uid() AND public.is_trainer_of(auth.uid(), student_id));

CREATE POLICY "linked trainers update evolution"
  ON public.evolution FOR UPDATE TO authenticated
  USING (public.is_trainer_of(auth.uid(), student_id));

CREATE POLICY "linked trainers delete evolution"
  ON public.evolution FOR DELETE TO authenticated
  USING (public.is_trainer_of(auth.uid(), student_id));

-- 9. RPC: vincular aluno por email (apenas adiciona, não duplica)
CREATE OR REPLACE FUNCTION public.link_student_by_email(_email text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid;
BEGIN
  IF NOT public.has_role(auth.uid(), 'treinador') THEN
    RAISE EXCEPTION 'Apenas treinadores podem vincular alunos';
  END IF;

  SELECT p.id INTO uid
  FROM public.profiles p
  JOIN public.user_roles r ON r.user_id = p.id AND r.role = 'aluno'
  WHERE lower(p.email) = lower(_email)
  LIMIT 1;

  IF uid IS NULL THEN
    RAISE EXCEPTION 'Aluno não encontrado com esse email';
  END IF;

  INSERT INTO public.trainer_students (trainer_id, student_id)
  VALUES (auth.uid(), uid)
  ON CONFLICT (trainer_id, student_id) DO NOTHING;

  RETURN uid;
END;
$$;

-- 10. RPC: desvincular
CREATE OR REPLACE FUNCTION public.unlink_student(_student uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'treinador') THEN
    RAISE EXCEPTION 'Apenas treinadores podem desvincular alunos';
  END IF;
  DELETE FROM public.trainer_students
  WHERE trainer_id = auth.uid() AND student_id = _student;
END;
$$;

-- 11. Realtime para sincronização entre treinadores
ALTER TABLE public.workouts REPLICA IDENTITY FULL;
ALTER TABLE public.exercises REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.workouts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.exercises;

CREATE POLICY "student views linked trainer profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  has_role(id, 'treinador'::app_role)
  AND EXISTS (
    SELECT 1 FROM public.trainer_students ts
    WHERE ts.trainer_id = profiles.id AND ts.student_id = auth.uid()
  )
);

CREATE POLICY "student views own trainer links"
ON public.trainer_students
FOR SELECT
TO authenticated
USING (student_id = auth.uid());
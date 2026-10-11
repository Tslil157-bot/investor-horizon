ALTER TABLE public.task_subtasks ADD COLUMN start_date text;

COMMENT ON COLUMN public.task_subtasks.start_date IS 'Optional planned start date (ISO date string) for the subtask';
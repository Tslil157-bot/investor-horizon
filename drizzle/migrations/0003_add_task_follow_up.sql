ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS follow_up boolean NOT NULL DEFAULT false;
ALTER TABLE public.task_subtasks ADD COLUMN IF NOT EXISTS follow_up boolean NOT NULL DEFAULT false;
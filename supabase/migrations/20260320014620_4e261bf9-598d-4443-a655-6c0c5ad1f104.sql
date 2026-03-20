
-- Investors table
CREATE TABLE public.investors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  fund TEXT NOT NULL DEFAULT '',
  sector TEXT NOT NULL DEFAULT 'FinTech',
  status TEXT NOT NULL DEFAULT 'prospect',
  avg_check TEXT NOT NULL DEFAULT '',
  referral TEXT NOT NULL DEFAULT '',
  last_contact TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.investors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own investors" ON public.investors FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own investors" ON public.investors FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own investors" ON public.investors FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own investors" ON public.investors FOR DELETE USING (auth.uid() = user_id);

-- Dev Companies table
CREATE TABLE public.dev_companies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  specialty TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'prospect',
  price_range TEXT NOT NULL DEFAULT '',
  contact TEXT NOT NULL DEFAULT '',
  last_contact TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.dev_companies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own dev companies" ON public.dev_companies FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own dev companies" ON public.dev_companies FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own dev companies" ON public.dev_companies FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own dev companies" ON public.dev_companies FOR DELETE USING (auth.uid() = user_id);

-- Tasks table
CREATE TABLE public.tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  deadline TEXT,
  priority TEXT NOT NULL DEFAULT 'medium',
  completed BOOLEAN NOT NULL DEFAULT false,
  doc_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own tasks" ON public.tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own tasks" ON public.tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own tasks" ON public.tasks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own tasks" ON public.tasks FOR DELETE USING (auth.uid() = user_id);

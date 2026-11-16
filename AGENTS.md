# Architecture rules
- Store section date ranges using the existing start_date (optional first day) and due_date (last or single day); preserve old single-day data without a schema change.
- Share section range validation and inclusive overlap logic in src/lib/subtask-dates.ts so task and calendar views agree.
- Persist follow-up independently from priority on tasks and sections; share transitions in src/lib/task-follow-up.ts so completion clears follow-up consistently across views.
- Reuse calendar item controls for the dedicated follow-up list, without date filtering; exclude following items and following projects' sections from calendar views while keeping project deletion protected.
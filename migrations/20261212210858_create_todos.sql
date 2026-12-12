-- create todos: each signed-in user reads and writes only their own todos
create table public.todos (
  id         bigint generated always as identity primary key,
  owner_id   text not null default auth.uid() references auth."user"(id) on delete cascade,
  content    text not null,
  created_at timestamptz not null default now()
);

create index todos_owner_id_idx on public.todos (owner_id);

alter table public.todos enable row level security;

create policy "todos_select_own" on public.todos for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "todos_insert_own" on public.todos for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "todos_update_own" on public.todos for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "todos_delete_own" on public.todos for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.todos to authenticated;

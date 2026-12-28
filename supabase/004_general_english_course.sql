-- General English classroom (Level 1).
-- The book pages and the class audio stay in Ahmed's own Mega archive; the
-- site stores no publisher file. The only thing kept here is the folder link,
-- in the private bucket "ge-content", readable by the administrator only.
-- Not applied. Run it with Ahmed's go-ahead.

drop policy if exists ge_content_read on storage.objects;
create policy ge_content_read on storage.objects for select to authenticated
  using (bucket_id = 'ge-content' and public.is_admin());

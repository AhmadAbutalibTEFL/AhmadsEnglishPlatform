-- Add the General English course to the access-code vocabulary.
-- Additive only: the two check constraints are widened, no data is touched,
-- no row is created, and the functions keep working exactly as before.
-- Not applied. Run it with Ahmed's go-ahead before a 'general' code can be made.

alter table public.access_codes drop constraint if exists access_codes_courses_ok;
alter table public.access_codes add constraint access_codes_courses_ok check (
  cardinality(courses) > 0 and courses <@ array['ielts','toefl','est','general']::text[]);

alter table public.course_access drop constraint if exists course_access_course_check;
alter table public.course_access add constraint course_access_course_check check (
  course in ('ielts','toefl','est','general'));

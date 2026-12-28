-- «Lag en metcon» kan lage økter på opptil 60 minutter
alter table public.metcons drop constraint metcons_minutes_check,
  add constraint metcons_minutes_check check (minutes between 1 and 60);

create table if not exists celeng_canary (id int primary key, marker text);
insert into celeng_canary values (1, 'CELENGDB-CANARY-1') on conflict (id) do nothing;

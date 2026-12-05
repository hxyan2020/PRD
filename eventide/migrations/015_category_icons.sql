alter table categories
  add column if not exists icon text not null default 'spark';

update categories set icon = 'compass' where slug = 'freedom' and (icon is null or icon = 'spark');
update categories set icon = 'book' where slug = 'work_learn' and (icon is null or icon = 'spark');
update categories set icon = 'heart' where slug = 'relationship' and (icon is null or icon = 'spark');
update categories set icon = 'leaf' where slug = 'health' and (icon is null or icon = 'spark');
update categories set icon = 'spark' where slug = 'experience';

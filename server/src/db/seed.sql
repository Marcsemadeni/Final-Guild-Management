-- Demo guild for development. Safe to re-run: fixed IDs + ON CONFLICT DO NOTHING.
-- Expected after seeding: 1 guild master, 1 guild, 3 groups, 10 adventurers.
--
-- The demo guild master can't log in yet: password_hash is a placeholder until
-- authentication is built (roadmap step 2).

INSERT INTO guild_masters (id, display_name, email, password_hash)
VALUES ('00000000-0000-4000-8000-000000000001', 'Demo Guild Master', 'demo@guild.test', 'not-a-real-hash')
ON CONFLICT (id) DO NOTHING;

INSERT INTO guilds (id, owner_id, name)
VALUES ('00000000-0000-4000-8000-000000000010', '00000000-0000-4000-8000-000000000001', 'The Gilded Griffins')
ON CONFLICT (id) DO NOTHING;

INSERT INTO groups (id, guild_id, name, description, banner_color)
VALUES
  ('00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-000000000010',
   'Iron Vanguard', 'Frontline fighters who take the hardest contracts.', '#8b2e2e'),
  ('00000000-0000-4000-8000-000000000102', '00000000-0000-4000-8000-000000000010',
   'Moonlit Circle', 'Spellcasters and scholars of the old arts.', '#3d5a99'),
  ('00000000-0000-4000-8000-000000000103', '00000000-0000-4000-8000-000000000010',
   'Emberwatch', 'Scouts and trackers guarding the eastern roads.', '#c2681f')
ON CONFLICT (id) DO NOTHING;

INSERT INTO adventurers (id, guild_id, group_id, name, adventurer_class, level, status, notes)
VALUES
  ('00000000-0000-4000-8000-000000001001', '00000000-0000-4000-8000-000000000010',
   '00000000-0000-4000-8000-000000000101', 'Brannoc Steelhart', 'Warrior', 14, 'Active', 'Leads from the front.'),
  ('00000000-0000-4000-8000-000000001002', '00000000-0000-4000-8000-000000000010',
   '00000000-0000-4000-8000-000000000101', 'Ysolde Ashguard', 'Paladin', 12, 'Active', ''),
  ('00000000-0000-4000-8000-000000001003', '00000000-0000-4000-8000-000000000010',
   '00000000-0000-4000-8000-000000000101', 'Gorrim Tallowfist', 'Warrior', 9, 'Injured', 'Broken arm, back in two weeks.'),
  ('00000000-0000-4000-8000-000000001004', '00000000-0000-4000-8000-000000000010',
   '00000000-0000-4000-8000-000000000102', 'Seraphine Vael', 'Mage', 16, 'Active', ''),
  ('00000000-0000-4000-8000-000000001005', '00000000-0000-4000-8000-000000000010',
   '00000000-0000-4000-8000-000000000102', 'Oswin Thistlewood', 'Cleric', 11, 'Resting', ''),
  ('00000000-0000-4000-8000-000000001006', '00000000-0000-4000-8000-000000000010',
   '00000000-0000-4000-8000-000000000102', 'Maelis Dawnquill', 'Bard', 7, 'Active', ''),
  ('00000000-0000-4000-8000-000000001007', '00000000-0000-4000-8000-000000000010',
   '00000000-0000-4000-8000-000000000103', 'Kestrel Vane', 'Rogue', 13, 'Active', 'Best tracker in the guild.'),
  ('00000000-0000-4000-8000-000000001008', '00000000-0000-4000-8000-000000000010',
   '00000000-0000-4000-8000-000000000103', 'Dorran Marsh', 'Ranger', 10, 'Active', ''),
  ('00000000-0000-4000-8000-000000001009', '00000000-0000-4000-8000-000000000010',
   '00000000-0000-4000-8000-000000000103', 'Old Hal Greaves', 'Ranger', 18, 'Retired', 'Retired after the Thornpass campaign.'),
  ('00000000-0000-4000-8000-000000001010', '00000000-0000-4000-8000-000000000010',
   NULL, 'Pip Underbough', 'Rogue', 3, 'Active', 'New recruit, not yet assigned.')
ON CONFLICT (id) DO NOTHING;

-- Demo guild for development. Safe to re-run: fixed IDs + ON CONFLICT DO NOTHING.
-- Expected after seeding: 1 guild master, 1 guild, 3 groups, 10 adventurers, 4 quests, 7 stages.
--
-- Demo login: demo@guild.test / griffins123 (bcrypt hash below, 12 rounds).
-- The DO UPDATE only replaces the old pre-login placeholder hash, never a changed password.

INSERT INTO guild_masters (id, display_name, email, password_hash)
VALUES ('00000000-0000-4000-8000-000000000001', 'Demo Guild Master', 'demo@guild.test',
        '$2b$12$e3JTrQtrHI21WdGrMMyf3eZxKP8HawfWD/XwKJ5JsXxdq/rB2rk6C')
ON CONFLICT (id) DO UPDATE SET password_hash = EXCLUDED.password_hash
WHERE guild_masters.password_hash = 'not-a-real-hash';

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

-- Demo quests (roadmap step 6). Due dates are relative to the day you first seed, and one
-- ordinary quest is already overdue. No results yet: those come with roadmap step 7.
INSERT INTO quests (id, guild_id, group_id, title, description, type, difficulty, due_date, status)
VALUES
  ('00000000-0000-4000-8000-000000002001', '00000000-0000-4000-8000-000000000010',
   '00000000-0000-4000-8000-000000000101', 'Clear the Mill Cellar',
   'Giant rats have overrun the miller''s cellar. Drive them out.', 'Ordinary', 'Easy',
   CURRENT_DATE + 5, 'Not Started'),
  ('00000000-0000-4000-8000-000000002002', '00000000-0000-4000-8000-000000000010',
   '00000000-0000-4000-8000-000000000103', 'Escort the Salt Caravan',
   'See the salt merchants safely along the eastern road to Brinehold.', 'Ordinary', 'Medium',
   CURRENT_DATE - 3, 'In Progress'),
  ('00000000-0000-4000-8000-000000002003', '00000000-0000-4000-8000-000000000010',
   '00000000-0000-4000-8000-000000000102', 'The Sunken Library',
   'Recover the lost codices from the flooded library beneath Lake Vey.', 'Epic', 'Hard',
   CURRENT_DATE + 21, 'In Progress'),
  ('00000000-0000-4000-8000-000000002004', '00000000-0000-4000-8000-000000000010',
   '00000000-0000-4000-8000-000000000101', 'The Wyrm of Ashfall Peak',
   'An old red wyrm has woken. End its reign over the mountain villages.', 'Epic', 'Legendary',
   CURRENT_DATE + 45, 'Not Started')
ON CONFLICT (id) DO NOTHING;

INSERT INTO quest_stages (id, quest_id, title, position, is_complete)
VALUES
  ('00000000-0000-4000-8000-000000003001', '00000000-0000-4000-8000-000000002003', 'Find the flooded entrance', 0, true),
  ('00000000-0000-4000-8000-000000003002', '00000000-0000-4000-8000-000000002003', 'Ward the party against drowning', 1, true),
  ('00000000-0000-4000-8000-000000003003', '00000000-0000-4000-8000-000000002003', 'Search the lower stacks', 2, false),
  ('00000000-0000-4000-8000-000000003004', '00000000-0000-4000-8000-000000002003', 'Return the codices to the archive', 3, false),
  ('00000000-0000-4000-8000-000000003005', '00000000-0000-4000-8000-000000002004', 'Gather fire-resistance salves', 0, false),
  ('00000000-0000-4000-8000-000000003006', '00000000-0000-4000-8000-000000002004', 'Climb to the wyrm''s lair', 1, false),
  ('00000000-0000-4000-8000-000000003007', '00000000-0000-4000-8000-000000002004', 'Slay the wyrm', 2, false)
ON CONFLICT (id) DO NOTHING;

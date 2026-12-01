# User Workflows

End-to-end flows the app must support. Use them for manual testing.

## Workflow 1: Recording Results for a Completed Quest

**Goal:** Record how a group performed on a quest they just finished.

1. Log in and land on the dashboard.
2. Open the Quest Board.
3. Filter by the group that went on the quest, or find it in the list.
4. Click the quest to open its details.
5. Click "Record Results."
6. Select the outcome (Completed or Failed).
7. Enter a performance rating from 0 to 100 for each participating adventurer.
8. Click Save.

**Result:** The quest's status changes to Completed or Failed. Each adventurer's score is
recalculated, and the group's average score, completion percentage, and dashboard charts
update. Anyone falling below a threshold gets an "At Risk" badge and appears in the At Risk panel.

**Potential problems:**
- Blank or out-of-range rating → field highlighted, save blocked until fixed.
- Server/connection error → error message, ratings stay in the form.
- Wrong rating entered → reopen the quest and edit the results.

## Workflow 2: Recruiting a New Adventurer into a Group

**Goal:** Add a new adventurer to one of the groups.

1. Log in.
2. Open the Groups page and click the group's card.
3. Click "Recruit Adventurer" on the group detail page.
4. Enter name, class, level, and status (group is already selected).
5. Click Save.

**Result:** The adventurer appears in the group's roster and on the All Adventurers page.
The group card's member count increases by one. The adventurer shows "No quests yet"
instead of a score, so they aren't flagged as at risk.

**Potential problems:**
- Empty name or non-positive level → message beside the field, no save.
- Closing with unsaved info → asked to confirm discarding.
- Save fails → error message, form stays open with the entered information.

## Workflow 3: Tracking Progress on an Epic Quest

**Goal:** Create a multi-stage epic quest and track a group's progress.

1. Log in and open the Quest Board.
2. Click "Post New Quest" and select Epic.
3. Enter title, description, difficulty, due date, and assigned group.
4. Add the quest's stages one at a time.
5. Click Save.
6. Over the following sessions, open the quest and check off stages as they finish.
7. When the final stage is done, click "Record Results" and rate each participant.

**Result:** The quest appears on the Epic Quests tab with a gold border. Its progress bar
fills as stages are checked. Once results are recorded, the group's epic completion
percentage and the adventurers' scores update, with epic ratings counting double.

**Potential problems:**
- Saving with no stages → form explains epic quests need at least one stage.
- Due date passes before completion → marked overdue and counted toward completion percentage.
- Stage checked by mistake → it can be unchecked.

## Workflow 4: Finding and Reviewing At-Risk Adventurers

**Goal:** Adjust warning standards and see who's struggling.

1. Log in.
2. Open Settings → "Warning Signs."
3. Change the minimum performance score threshold.
4. Click Save.
5. Return to the dashboard and check the At Risk panel.
6. Open All Adventurers and set the Performance filter to "At Risk."
7. Add a Group filter to focus on one group.
8. Click an adventurer to view their profile and quest history.

**Result:** At Risk badges update to match the new threshold. The filtered list shows only
at-risk adventurers in that group, with a match count. The profile shows the score trend.

**Potential problems:**
- Threshold blank, negative, or over 100 → field error, setting not saved.
- No matches → "No adventurers match these filters" with a Clear Filters button.

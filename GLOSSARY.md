# GI Stats

A personal log of bowel movements (time, duration, Bristol stool type, urgency and notes), with stats over time.

## Language

**Entry**:
One logged bowel movement: when it happened, how long it took, its stool type, whether it was urgent, and an optional note.
_Avoid_: Event, record, log

**Entry form**:
The form at the top of the home page where an Entry is created or changed. It is always in either New mode or Edit mode.
_Avoid_: New Entry form, input form

**New mode**:
The Entry form's default state, where saving creates a new Entry. Copy fills it in from an existing Entry but leaves it in New mode.
_Avoid_: Add mode, create mode

**Edit mode**:
The state of the Entry form while it is changing one existing Entry; saving overwrites that Entry rather than creating another. It ends on a successful Save, Cancel, Copy, or a page reload.
_Avoid_: Update mode

**Copy**:
Starting a new Entry pre-filled from an existing one, with the time set to now.
_Avoid_: Duplicate, clone

# Elf moods – design (short)

**Intent:** elves react with their face. A person with a folder of mood photos
(`assets/images/faces/andre/{neutral,happy,sad,concerned}.jpg`) gets a matching
face for a few seconds when something happens. Reactions only: moods do not
change behaviour.

**Approaches considered**
- *Reaction faces (picked):* a mood is a short face swap triggered by events.
- *Lasting mood state that changes behaviour:* declined by André ("as a reaction only").
- *Cropper lists folders by itself:* impossible from a static page (no directory
  listing), so `scripts/crop-faces.py` discovers the folders instead.

**Decided**
- `crop-faces.py` scans `faces/<name>/` folders and adds missing `moods`
  entries (centred circle) to `face-crops.js`; existing crops stay. Crops are
  written to `web/<name>/<mood>.jpg`.
- The face cropper shows mood tabs per person; each mood has its own circle.
- `team.js`: `moods: ["neutral", "happy", "sad", "concerned"]`. The card
  preloads them; `elf.feel(mood, secs)` swaps the face, a newer reaction wins,
  then it switches back. Elves without that mood photo stay as they are.
- Triggers – happy: cheer animation (wins, high fives, gifts), dancing;
  sad: hit animation (snowball, bowled over, lost race);
  concerned: being dragged, woken up/shivering, dizzy, holding the hat in the
  storm, the flood drill, being fooled by the rumour, a sneeze close by.
- Claude's calls: the neutral photo becomes André's everyday face (so the swap
  stays within one photo shoot); admin button "Gefühle"/"Moods" plays all
  moods on the elves that have them; Soumya's pending re-crop is applied.

**Left to the builder:** durations, how long a held mood lingers.

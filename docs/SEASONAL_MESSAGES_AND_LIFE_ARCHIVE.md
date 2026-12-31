# Seasonal messages and the life archive

## Product direction

My Shawty is a private, evolving record of Hasini's life and the moments shared along the way. It is not a single Christmas microsite. Each occasion has its own visual and editorial identity while remaining part of one continuous archive.

## Preservation contract

- Published event experiences are append-only records. A future event must add a new entry; it must not replace an earlier event's content, artwork, photographs, layout definition or date.
- Past events remain discoverable in the Event archive after their calendar date has passed.
- Revisit opens the preserved seasonal experience by selecting its original event theme and message.
- The archive record points to its message and event definition; it does not duplicate or mutate the source content.
- When editing an old entry, preserve its original copy as a prior version or create a new revision record. Do not silently overwrite it.
- Do not delete historic media or repurpose an old event's artwork for a new event.
- Future Valentine's, birthday, milestone and life-update entries should be added alongside existing records, not in place of them.

## Message catalogue

The catalogue lives in `data/messages.js`. Every entry belongs to a category and has a publication state.

- **Seasonal notes:** Christmas, New Year's Eve and New Year's Day.
- **Our relationship:** Valentine's Day, anniversaries and shared relationship milestones.
- **Birthdays:** annual birthday notes focused on Hasini's character, growth and hopes.
- **Life milestones:** education, work, achievements, transitions and personal victories.
- **Life updates:** smaller changes, new routines, places, decisions and the details of an ordinary season.

Use `published` only when the message is ready to be read. Use `planned` for future occasions and `template` for reusable milestone and life-update structures. The `eventArchive` array is the index for preserved event experiences; each record references an event theme and a message entry.

## New Year 2027

- New Year's Eve and New Year's Day have their own midnight-blue, warm-gold and fireworks / sunrise visual treatment; Christmas sleigh, snow and village artwork are hidden.
- The landing photo stack uses three repository-hosted photographs already present in the project.
- The revised New Year note draws on the July–December 2026 conversation: the early banter, calls and check-ins, her work ethic and career hopes, family life, the weekends both of you looked forward to, the private Hasini Panthre joke, and the ordinary chapati detail on 31 December.
- The letter avoids inventing events, exposing private details, or presenting hopes as confirmed outcomes.

## Memories: reliable local-first workflow

- The Add memories control opens the image picker directly. It does not require an account or a sign-in screen.
- Photos are compressed into WebP previews for the gallery and stored in IndexedDB, grouped by capture date where available.
- The original uploaded file is retained alongside the preview. The full-screen photo viewer provides a **Save original** action for user-added photographs.
- The scrapbook remains separate from the authored story chapters and the event archive. Uploads do not become chapters or overwrite event photographs.
- Browser-local IndexedDB is device/profile-local. It does not provide cross-device sharing. Do not describe cloud synchronisation as live until authenticated two-account upload, read, download and cross-device restoration have been tested end to end.

## Future editorial workflow

For each new occasion:
1. Add a new event definition and a new archive record.
2. Select the occasion category and date.
3. Gather the actual photographs and relevant conversation context.
4. Identify the emotional point of the message before drafting.
5. Write in a sincere, composed voice; avoid generic romance, invented events and premature promises.
6. Give the occasion its own visual treatment without breaking shared navigation, older event designs or the scrapbook.
7. Verify old archive entries still open and that all images, links, upload controls and viewer actions work on mobile and desktop before publishing.

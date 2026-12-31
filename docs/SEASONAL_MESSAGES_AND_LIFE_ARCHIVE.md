# Seasonal messages and the life archive

## Product direction

My Shawty is a private, evolving record of Hasini's life and the moments shared along the way. It is not a single Christmas microsite. Each occasion should have its own visual and editorial identity while remaining part of one continuous archive.

## Message catalogue

The catalogue lives in `data/messages.js`. Every entry belongs to a category and has a publication state.

- **Seasonal notes:** Christmas, New Year's Eve and New Year's Day.
- **Our relationship:** Valentine's Day, anniversaries and shared relationship milestones.
- **Birthdays:** annual birthday notes focused on Hasini's character, growth and hopes.
- **Life milestones:** education, work, achievements, transitions and personal victories.
- **Life updates:** smaller changes, new routines, places, decisions and the details of an ordinary season.

Use `published` only when the message is ready to be read. Use `planned` for future occasions and `template` for reusable milestone and life-update structures. Do not invent personal details or memories to fill a draft. Build future messages from real conversations, photographs and context supplied for that occasion.

## New Year 2027

- New Year's Eve and New Year's Day have their own midnight-blue, warm-gold and fireworks visual treatment; Christmas sleigh, snow and village artwork are hidden.
- The landing photo stack uses three repository-hosted photographs already present in the project. New photographs can be added to the repository and referenced in the New Year entry's `photoSet`.
- The published note is written in a warm, mature, faith-conscious voice. It retains the private lioness / panthre exchange without overplaying it or implying a commitment that has not been made.

## Memories: reliable local-first workflow

- The Add memories control opens the image picker directly. It does not require an account or a sign-in screen.
- Photos are compressed into WebP previews for the gallery and stored in IndexedDB, grouped by capture date where available.
- The original uploaded file is retained alongside the preview. The full-screen photo viewer provides a **Save original** action for user-added photographs.
- The scrapbook remains separate from the six authored story chapters. Uploads do not become chapters.
- Albums can be expanded and collapsed; photographs can be opened in the full-screen viewer, navigated and played as a reel.
- Browser-local IndexedDB is device/profile-local. It does not provide cross-device sharing. Do not describe cloud synchronisation as live until authenticated two-account upload, read, download and cross-device restoration have been tested end to end.

## Future editorial workflow

For each new occasion:
1. Select the occasion category and date.
2. Gather the actual photographs and relevant conversation context.
3. Identify the emotional point of the message before drafting.
4. Write in a sincere, composed voice; avoid generic romance, invented events and premature promises.
5. Give the occasion its own visual treatment without breaking the shared app navigation or scrapbook.
6. Verify all images, links, upload controls and viewer actions on mobile and desktop before publishing.

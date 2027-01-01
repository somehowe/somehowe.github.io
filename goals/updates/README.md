# Public results

Each update records one dated result. Use the tracker’s Public update form, then commit the new file on GitHub. Everything here is public. Only enter a date and a number.

The filename doubles as the index so a visitor can read a year of results with one directory request. It has the form YYYY-MM-DD--metric-value--timestamp.json, where timestamp is the publication time in milliseconds. The JSON body mirrors the result. To correct a day, publish that date again. To remove a record from the chart, remove its file.

The bench value is a single in pounds. The run value is the total time in seconds for three miles. The handstand value is the most push-ups in one set. As with bench press, only improvements raise the displayed best. Books and contests are cumulative 2027 counts. The users metric counts distinct people who used a single project in 2027. The revenue metric records total 2027 payments for things I built, less refunds and before expenses, in dollars with up to two decimal places. Publish cumulative totals for both. Old projects entries counted launches and are ignored. Zetamac and probability come directly from the public practice log. The initial January 1 values live in ../progress.json.

## Wall of firsts

Open [Add a first](https://ryanahowe.com/goals/add-first/). Choose a photo, set the date and write a location and caption. Check the preview for anything you want to keep private. Choose **Download JSON**, then **Upload on GitHub**. Upload just the downloaded file with its original name and review the commit on the main branch. The gallery appears at [Wall of firsts](https://ryanahowe.com/goals/#firsts).

Each file uses the name `first-YYYY-MM-DD-<13-digit timestamp>.json`. It contains `day`, `location` (up to 80 characters), `caption` (up to 240 characters) and `photo` (a JPEG data URL). The photo is resized and re-encoded on the device. The file includes the picture itself, so keep the original photo out of this folder.

Only the first 12 entries from 2027 appear on the wall, ordered by experience date and then the timestamp in the filename. Two experiences can share a date. To correct an entry, replace its file and keep the timestamp. If the date changes, update the date in the filename and in the file. All committed versions are public in Git history.

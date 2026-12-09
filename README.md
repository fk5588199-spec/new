# A Birthday Story — Khizzzyyy

A responsive, single-page birthday story inspired by the supplied screen recording.

## Personalise it
1. Open `index.html` in a browser, or deploy the folder to Vercel.
2. Tap **Edit page** in the top-right corner.
3. Change the birthday girl's name (default: **Khizzzyyy**) and wisher's name (default: **Almirrr**).
4. Change the secret entry code, date, page time, and the time displayed in the footer, plus whether that time is shown.
5. Upload a different image for any of the named photo frames, then tap **Save changes**.

Images and settings are stored in the browser's local storage on that device. For the changes to be visible to other visitors, use the editor on the deployed site and then make the same image/settings changes in the project source, or add a backend/database. The selected date and time are displayed on the page; the footer time uses the exact time you set.

## Run locally
Open `index.html` in a modern browser. No build step or dependencies are required.

## Deploy
Import this folder into a Vercel project as a static site. The root directory should contain `index.html`, `style.css`, and `script.js`.


## Included birthday photos
All 13 supplied photos are bundled in the `images/` folder and assigned to the 13 story frames in upload order. The frames use `background-size: contain` so the complete photo remains visible rather than being cropped. You can still replace individual images using **Edit page**.

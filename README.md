# A Birthday Story

A responsive, static birthday story with a private editor powered by Cloudflare Pages Functions.

## Edit the website

1. Open your deployed website and visit **/admin.html**.
2. Sign in with the password you set in Cloudflare.
3. Edit the text fields or upload photos.
4. Press **Publish text changes** or **Upload selected photos**.

Publishing writes the changes to this GitHub repository. Cloudflare Pages automatically rebuilds and publishes the updated public site. Photos are saved in the `images/` folder and their paths are added to `content.json`.

## Required Cloudflare Pages setup

**Important:** GitHub Pages cannot run the private API in `functions/api/admin.js`. Deploy this repository as a **Cloudflare Pages** project for the editor to work. The repository currently also contains a GitHub Pages workflow; that workflow does not run Cloudflare Functions.

1. In Cloudflare, open **Workers & Pages** and create a **Pages** project connected to this GitHub repository.
2. Choose branch `main`.
3. Set the build command to blank / no build command.
4. Set the build output directory to `.` (the repository root).
5. Deploy the project. Cloudflare Pages detects the `functions/` directory automatically.
6. In the Pages project, open **Settings → Variables and Secrets** (the wording may vary) and add these as encrypted secrets:
   - `ADMIN_PASSWORD`: a strong, unique password only you know.
   - `SESSION_SECRET`: a long random secret, at least 32 characters.
   - `GITHUB_TOKEN`: a GitHub fine-grained personal access token for this repository, with **Contents: Read and write** permission only.
7. Redeploy the Pages project after adding the secrets.

Use a fine-grained token restricted to this repository. Never put the GitHub token or admin password in `index.html`, `admin.js`, or any other public file. If you previously exposed a GitHub token in public code or chat, revoke it and create a new one.

Once Cloudflare Pages is deployed and the three secrets are configured, open `https://YOUR-CLOUDFLARE-SITE/admin.html`. The admin session expires after 12 hours. Keep the admin URL and password private.

## Content and photos

- Public text is stored in `content.json`.
- Photos uploaded in the editor are committed to `images/`.
- The welcome keypad on the public page is only a decorative intro. It is not a password gate and does not protect page content.
- The editor password protects publishing actions; the public website and its published content remain public by design.

## Accessibility and maintenance

The page uses semantic HTML, responsive layouts, descriptive photo alt text, lazy-loaded gallery images, and keyboard-operable controls. Keep image files reasonably small (the editor accepts images up to 7 MB each).

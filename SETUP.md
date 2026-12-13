# Chitrakaram: backend and hosting setup

You will set up three free services: **Supabase** (database and login), **GitHub** (stores the code) and **Render** (hosts the site). About 20 minutes.

## 1. Create the Supabase project
1. Go to supabase.com, sign up and click **New project**. Choose a strong database password and the region closest to your users (for India: *Mumbai / ap-south-1*).
2. Wait about 2 minutes until the project is ready.

## 2. Create the database
1. In Supabase open **SQL Editor -> New query**.
2. Open `supabase/schema.sql` from this folder, copy everything, paste it in and click **Run**. It should say "Success".
   This creates the tables and the security rules: each user's designs stay private, and only the owner account can change site text, publish templates or hide templates.
   If you ran an earlier version of this file, run the whole file again. It is safe to repeat.

## 3. Connect the site
1. In Supabase open **Project Settings -> API**.
2. Copy the **Project URL** and the **anon public** key.
3. Open `js/config.js` and paste them:
   ```js
   PW.SUPABASE={url:'https://xxxx.supabase.co',key:'eyJ...'};
   ```
   The anon key is meant to be public. Never put the **service_role** key anywhere in this site.

## 4. Login settings
In Supabase open **Authentication -> Providers -> Email**.
- **Confirm email** on (recommended): users must click a link in their email before logging in.
  Supabase's built-in email sender is limited to a few emails per hour, which is fine for testing but not for launch. Before launch set up your own SMTP in **Authentication -> SMTP Settings** (for example Resend, Brevo or Amazon SES).
- Confirm email off: instant signup, easier for testing, but anyone can register with a fake address.
- After you have your Render address, add it in **Authentication -> URL Configuration**: set **Site URL** to your site address and add it under **Redirect URLs**.

## 5. Become the admin
1. Open your site and **create an account** with your own email.
2. In Supabase **SQL Editor** run (use your email):
   ```sql
   update public.profiles set is_admin = true where email = 'you@example.com';
   ```
3. Log out and in again. This account is now the **owner account**. You will see:
   - **Admin** in the menu: every signup, saved-design count, average rating, all contact messages (with status and CSV export), your published templates and the hidden ones.
   - **Edit page text** (bottom-right button) on every public page. Press it, click any heading, paragraph, button or footer text, type the new text, then **Save**. Visitors see it immediately. **Reset this text** restores the original.
   - **Publish as template** in the poster editor. Design a poster at the Instagram post size (1080×1350), press it, choose a category and language. It appears first in the gallery. Open it again from the gallery with **Edit** to update it.
   - **Hide** and **Delete** buttons on every card in the Templates gallery. Hide removes a built-in template for everyone, and you can restore it from Admin. Delete removes your own templates for good.
   Only accounts with `is_admin = true` can do any of this. The rules are enforced by the database, not just by the buttons.

## 6. Email alerts for new messages (optional)
1. Create a free account at resend.com and make an API key.
2. Install the Supabase CLI, then in this folder run:
   ```
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   supabase secrets set RESEND_API_KEY=re_xxx ADMIN_EMAIL=you@example.com WEBHOOK_SECRET=make-a-long-random-string
   supabase functions deploy notify-message --no-verify-jwt
   ```
3. In Supabase open **Database -> Webhooks -> Create**: table `messages`, event **Insert**, type **Supabase Edge Functions**, function `notify-message`, and add the HTTP header `x-webhook-secret` with the same secret.
4. To send from your own address, verify your domain in Resend and also set `MAIL_FROM`.

## 7. Put the site online with Render
1. Create a GitHub repository and upload everything in this folder.
2. On render.com open **New -> Blueprint**, pick the repository. Render reads `render.yaml` and publishes it as a static site.
3. Later, add your own domain in the Render dashboard under **Settings -> Custom Domains**, then update the domain in `sitemap.xml`, `robots.txt`, and the `canonical` and `og:` tags (search for `chitrakaram.in`).

## 8. Check it works
- Sign up, save a poster, open **My designs** on a different device or browser and log in. The poster should be there.
- Send a message from the Contact page with a star rating. It should appear in **Admin**.

## Good to know
- Free Supabase projects pause after 7 days without activity. Upgrade before launch, or visit the site weekly while testing.
- Each saved design is stored as text plus a small preview image. Uploaded photos are embedded in the design, so heavy photo use adds up. When you grow, move photos to Supabase Storage.
- Account data lives in Supabase, outside this site. Update `privacy.html` to say so and name your support email.
- The site is free for everyone, so there are no pricing or payment pages.
- Text you edit with the owner tools is stored in the database. The page title and search-engine description of each page are not editable that way. Change those in the HTML files.
- Visitors can design without an account, but nothing is stored for them. Download, Share and Save ask them to log in first. This is a convenience gate in the browser, not strict protection, because the poster is drawn on the visitor's own device.

## Security and encryption checklist (added after the December 2026 audit)

- **Everything travels over HTTPS.** `vercel.json` sends `Strict-Transport-Security` (HSTS) and a Content-Security-Policy with
  `upgrade-insecure-requests`, so browsers never send site data in plain text. Supabase is always reached at `https://`.
- **Database connections:** in the Supabase dashboard open *Project Settings -> Database -> SSL Configuration* and turn on
  **Enforce SSL on incoming connections** (the website itself only uses the HTTPS API).
- **Stock photos:** set the `PEXELS_API_KEY` secret on the `stock-search` Edge Function (`supabase secrets set PEXELS_API_KEY=...`).
  The Photos tab shows itself only for signed-in members and only once the key works. Pixabay stays off (`PW.STOCK_PIXABAY` in `js/config.js`).
- **Ads:** when AdSense is approved, fill `PW.ADS` in `js/config.js`. The Content-Security-Policy in `vercel.json` already allows the
  usual Google ad hosts; if ads do not show, check the browser console for a blocked host and add it to `vercel.json`.
- **New database limits** (see `supabase/schema.sql` section 8): contact form rate limits, 100 designs / 60 MB and 50 share links / 40 MB per member.


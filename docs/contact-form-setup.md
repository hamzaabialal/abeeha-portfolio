# Contact form → Google Sheet: one-time setup

Every message sent from the Contact page is saved as a new row in a Google
Sheet named **Abeeha Portfolio - Client Inquiries**, on a tab called
**Inquiries**, with these columns:

| Timestamp | Client Name | Email | Service Required | Message |

The form posts to `/api/contact` (`api/contact.js`, a Vercel serverless
function). That function signs in to Google with a *service account* whose
key is kept only in Vercel's environment variables. Nothing secret is in the
website's code.

Until the steps below are done, the form shows "Sorry, the message could not
be sent…" with the email address, and nothing is saved.

## 1. Create the spreadsheet (as abeehaaamirr@gmail.com)

1. Sign in to Google as **abeehaaamirr@gmail.com** and open <https://sheets.new>.
2. Name it **Abeeha Portfolio - Client Inquiries**.
3. Copy the sheet's ID from the address bar:
   `https://docs.google.com/spreadsheets/d/`**`THIS-PART`**`/edit`

You don't need to add the tab or the header row. The first message creates the
**Inquiries** tab and its header.

## 2. Create a service account and key

1. Open <https://console.cloud.google.com/> (same Google account is fine) and
   create a project, e.g. `abeeha-portfolio`.
2. **APIs & Services → Library**: search **Google Sheets API** → **Enable**.
3. **IAM & Admin → Service Accounts → Create service account**. Name it
   `portfolio-contact-form`. It needs no project roles. Click **Done**.
4. Open the new service account → **Keys → Add key → Create new key → JSON**.
   A `.json` file downloads. Keep it private: never commit it or send it to
   anyone.
5. From that file you need two values:
   - `client_email`, e.g. `portfolio-contact-form@abeeha-portfolio.iam.gserviceaccount.com`
   - `private_key`, the long text starting `-----BEGIN PRIVATE KEY-----`

## 3. Let the service account write to the sheet

In the spreadsheet click **Share**, paste the `client_email` address, choose
**Editor**, untick "Notify people" and click **Share**. The sheet still belongs
to abeehaaamirr@gmail.com, and only this one sheet is shared.

## 4. Add the environment variables in Vercel

Vercel → the portfolio project → **Settings → Environment Variables**. Add
each one for **Production** (and **Preview** if you test preview links):

| Name | Value |
|---|---|
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | the `client_email` |
| `GOOGLE_PRIVATE_KEY` | the whole `private_key`, from `-----BEGIN PRIVATE KEY-----` to `-----END PRIVATE KEY-----` (pasting it with `\n` in it is fine) |
| `GOOGLE_SHEET_ID` | the ID from step 1 |

Optional:

| Name | Default | Purpose |
|---|---|---|
| `GOOGLE_SHEET_TAB` | `Inquiries` | tab the rows go to |
| `SHEET_TIMEZONE` | `Asia/Karachi` | time zone of the Timestamp column |

Then **Deployments → ⋯ on the latest → Redeploy**. Environment variables only
apply to new deployments.

## 5. Test on the live site

1. Open the live Contact page, fill in every field and click **Send message**.
2. The button shows a spinner and then "Thank you! Your message has been sent…".
3. A new row appears in the sheet within a few seconds.

If it says "could not be sent", open Vercel → the project → **Logs** and look
for a line starting `contact:`:

- `environment variables are not set`: step 4 is missing a variable, or the
  site was not redeployed after adding them.
- `google auth failed`: the private key or email is wrong. Paste the whole
  key again.
- `sheets 403`: the sheet is not shared with the service account (step 3), or
  the Sheets API is not enabled (step 2.2).
- `sheets 404`: `GOOGLE_SHEET_ID` is wrong.

## What the function does for safety

- It checks the name, email format, service and message again on the server,
  and caps their length.
- It only accepts posts from the site's own pages.
- A hidden "website" field catches bots. Their messages are not saved.
- Text is written as plain text (`RAW`), so a message starting with `=` is
  never run as a formula.
- Rows are always appended (`INSERT_ROWS`). Existing rows are never overwritten.
- The same message is not saved twice: the button is disabled while sending,
  and the browser and server both skip an identical resend.

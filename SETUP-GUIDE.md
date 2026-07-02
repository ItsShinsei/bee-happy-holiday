# 🐝 Bee Happy Holiday — Website Setup Guide
## (Read this after downloading index.html)

---

## Step 1 — Create Your Google Sheet

1. Go to **sheets.google.com** → click **Blank spreadsheet**
2. Rename it to: `Bee Happy Holiday - Listings`
3. In **Row 1**, type these exact headers (one per cell, A to I):

```
type | name | destination | price | price2 | description | image_url | whatsapp_msg | expires | badge
```

> **Important:** The headers must be exactly this spelling and lowercase.

---

## Step 2 — Make the Sheet public (read-only)

The website reads your Sheet automatically — no password needed.

1. Click **Share** (top right)
2. Under "General access" → change to **Anyone with the link**
3. Make sure it says **Viewer** (not Editor)
4. Click **Done**

---

## Step 3 — Get your Sheet ID

Look at the URL of your Sheet:
```
https://docs.google.com/spreadsheets/d/XXXXXXXXXXXXXXXXXXXXXXX/edit
                                       ↑ THIS IS YOUR SHEET ID ↑
```

Copy that long string of letters and numbers.

---

## Step 4 — Paste the Sheet ID into the website

Open `index.html` in VS Code (or Notepad).

Find this line near the top of the `<script>` section:
```js
const SHEET_ID = 'YOUR_GOOGLE_SHEET_ID_HERE';
```

Replace it with your actual ID:
```js
const SHEET_ID = 'ABC123xyzYourActualIdHere';
```

Save the file. Done — the website now reads from your Sheet.

---

## Step 5 — Update the WhatsApp number

Find this line:
```js
const WA_NUMBER = '6281234567890';
```

Replace with your boss's actual WhatsApp number (country code + number, no spaces or +):
```js
const WA_NUMBER = '628123456789';   // example: 62 = Indonesia
```

---

## Step 6 — Update social media handles

Find the `SOCIALS` block and update the handles and URLs:
```js
const SOCIALS = {
  instagram : { handle: '@youractualhandle', url: 'https://instagram.com/youractualhandle' },
  tiktok    : { handle: '@youractualhandle', url: 'https://tiktok.com/@youractualhandle'  },
  facebook  : { handle: 'Your Page Name',   url: 'https://facebook.com/yourpage'          },
  x         : { handle: '@youractualhandle', url: 'https://x.com/youractualhandle'        },
};
```

---

## How to Add a Package (daily workflow)

Open your Google Sheet, add a new row:

| Column | What to put |
|--------|-------------|
| **type** | `package` |
| **name** | `Bali 5D4N - Romantic Escape` |
| **destination** | `Bali, Indonesia` |
| **price** | `Rp 5.500.000` |
| **price2** | *(optional)* higher end of the range, e.g. `Rp 7.000.000`. If filled, the card shows `Rp 5.500.000 – Rp 7.000.000` instead of a single price. Leave blank for a single price. |
| **description** | Short 1–2 sentence description |
| **image_url** | Google Drive share link (see below) |
| **whatsapp_msg** | `Halo! Saya tertarik dengan paket Bali 5D4N. Bisa info lebih lanjut?` |
| **expires** | Leave blank (never expires) OR `2025-08-15` |
| **badge** | `Best Seller` or `🔥 Hot` or leave blank |

The website refreshes automatically — no need to touch the code again.

---

## How to Add an Offer

Same as above but set **type** = `offer`.
Offers appear in the "Special Offers" section.

---

## How to Upload Brochure Images (Google Drive)

1. Upload your JPEG brochure to Google Drive.
2. Right-click the file → **Get link**.
3. Set access to **Anyone with the link** → **Viewer**.
4. Copy the share link — it will look like this:
   `https://drive.google.com/file/d/XXXXXXXXXXXXXXXXX/view?usp=sharing`
5. Paste that link as-is into the `image_url` column. The website converts it automatically.

> ⚠️ **Do NOT manually change the URL format.** Just paste the share link straight from Drive — the website handles the conversion internally. The old `uc?export=view` trick no longer works (Google killed it in 2023).

---

## How to Expire an Offer

Just set the `expires` column to a date: `2025-08-01`

The website automatically hides it after that date.
No need to delete the row — but you can if you want to keep things tidy.

---

## How to Deploy (Free Hosting)

### Option A: Netlify (recommended — easiest)
1. Go to **netlify.com** → Sign up free
2. Drag and drop your `index.html` file onto their deploy page
3. Done! You get a URL like `bee-happy.netlify.app`
4. Optional: connect your own domain in Settings

### Option B: GitHub Pages
1. Create a free account at **github.com**
2. New repository → upload `index.html`
3. Settings → Pages → Deploy from main branch
4. Your site goes live at `yourusername.github.io/reponame`

Both are completely free forever.

---

## Columns Quick Reference

```
type          → "package" or "offer"
name          → Title shown on the card
destination   → Country/city (packages only, can leave blank for offers)
price         → e.g. "Rp 5.500.000" or "Free Upgrade" or "Ask Us"
description   → 1-3 sentences shown under the title
image_url     → Imgur link to your brochure JPEG
whatsapp_msg  → Pre-filled message when customer clicks Book
expires       → Leave blank OR date like 2025-08-15 (auto-hides after this date)
badge         → Small label e.g. "Best Seller", "🔥 Hot", "Limited" (optional)
```

---

## Troubleshooting

**Website shows "Could not load packages"**
→ Check that your Sheet is set to "Anyone with the link can view"
→ Make sure SHEET_ID in index.html matches your Sheet URL exactly

**Images not loading**
→ Make sure you're using the direct Imgur image URL (ends in .jpeg or .png)
→ Right-click image on Imgur → "Copy image address"

**Old data still showing**
→ Your browser cached the Sheet. Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
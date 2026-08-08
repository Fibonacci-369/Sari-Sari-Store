# Melinda Sari-Sari Store — Product Price Database

A simple, mobile-friendly website your cashier can use to look up product
prices instantly. It is **not** an online shop — nobody can "order"
anything here. It's a shared, searchable price list that stays in sync
across every phone, tablet, and computer that opens it, using **Firebase
Firestore** as the shared database.

This guide assumes you have never used Firebase, Git, or GitHub before.
Follow it top to bottom.

---

## 1. What's in this folder

```text
melinda-sari-sari-store/
│
├── index.html          The main page: search + price list + admin tools
├── login.html           The admin login page
├── firestore.rules      Security rules (copy these into Firebase later)
├── README.md             This guide
│
├── css/
│   ├── style.css         All the visual styling (colors, layout, cards)
│   └── login.css         Extra styling just for the login page
│
├── js/
│   ├── firebase.js        Connects the site to YOUR Firebase project
│   ├── auth.js             Handles admin login/logout
│   ├── products.js         Add / edit / delete / search / sort products
│   ├── settings.js         Theme colors + dark mode, synced to Firestore
│   └── script.js            Wires everything together on index.html
│
└── assets/               (empty for now — for a future logo, icons, etc.)
```

**What each file does, in plain terms:**

- **index.html** — the page your cashier actually uses. It shows the
  search bar, the list of products with prices, and — only if you're
  logged in as admin — the "Add product", edit, delete, and theme buttons.
- **login.html** — a separate, simple page just for you (the admin) to
  log in. Ordinary visitors never need to see this page.
- **firebase.js** — the "phone line" between your website and your
  Firebase project. You'll edit this file once during setup.
- **auth.js** — checks the username/password and keeps track of whether
  you're currently logged in.
- **products.js** — every function that talks to the `products` data in
  Firestore (add, edit, delete), plus the search and sort logic.
- **settings.js** — saves and loads your theme (colors, light/dark mode)
  from Firestore so it looks the same on every device.
- **script.js** — the "glue": listens for clicks, updates what's on
  screen, and calls the functions in the files above.

---

## 2. How the pieces fit together

- **Firebase Firestore** is a cloud database. Every device that opens
  `index.html` "listens" to it in real time. The moment a product is
  added, edited, or deleted on one device, every other open device
  updates automatically — no refresh needed.
- **Firebase Authentication** is what makes admin login secure. Instead
  of hiding a password in the website's code (which anyone could find
  by viewing the page source), Firebase checks the password on its own
  secure servers.
- **Firestore Security Rules** are the actual "locks" on your data.
  Even if someone tried to bypass the website entirely and talk to
  Firestore directly, the rules stop them from changing anything unless
  they're properly logged in.

---

## 3. Create your Firebase project

1. Go to <https://console.firebase.google.com> and sign in with a
   Google account.
2. Click **Add project**.
3. Give it a name, e.g. `melinda-sari-sari-store`. Click **Continue**.
4. You can turn **off** Google Analytics for this project (not needed).
   Click **Create project**, then **Continue** once it's ready.

---

## 4. Enable Firestore (the database)

1. In the left sidebar of the Firebase Console, click **Build →
   Firestore Database**.
2. Click **Create database**.
3. Choose **Start in production mode** (we'll paste in our own security
   rules in a moment, so this is safe).
4. Pick a location close to you (e.g. `asia-southeast1` for the
   Philippines), then click **Enable**.

### Paste in the security rules

1. Still inside Firestore, click the **Rules** tab at the top.
2. Delete everything in the box.
3. Open the `firestore.rules` file included in this project, copy all
   of it, and paste it into the box.
4. Click **Publish**.

**What these rules mean, in plain language:**
- Anyone can *view* the products and the theme — that's what lets your
  cashier check prices without logging in.
- Only someone who is *signed in* (i.e., you, the admin) can add, edit,
  delete a product, or change the theme.
- Everything else is blocked automatically.

---

## 5. Enable Email/Password sign-in

1. In the left sidebar, click **Build → Authentication**.
2. Click **Get started**.
3. Under **Sign-in method**, click **Email/Password**.
4. Toggle it **Enabled**, then click **Save**.

---

## 6. Create your admin account

The website lets you type the friendly username `admin`, but underneath,
Firebase actually needs an **email address** and password. This project
is already set up to use the email `admin@melinda.com` behind the
scenes — you never have to type that email anywhere.

1. Still in **Authentication**, click the **Users** tab.
2. Click **Add user**.
3. Email: `admin@melinda.com`
4. Password: `admin2026` (or choose your own — see the note below).
5. Click **Add user**.

> **Want a different password?** Just type whatever password you like
> when creating the user in Firebase. You do not need to change
> anything in the code — the website simply asks Firebase to check
> whatever password you typed at login against whatever you set here.

---

## 7. Get your Firebase configuration

1. In the Firebase Console, click the **gear icon** next to "Project
   Overview" (top left) → **Project settings**.
2. Scroll down to **Your apps**. Click the **</> (Web)** icon to
   register a new web app.
3. Give it a nickname (e.g. "Melinda website"). You do **not** need to
   check "Also set up Firebase Hosting" — we're using GitHub Pages
   instead. Click **Register app**.
4. Firebase will show you a code block that looks like this:

   ```js
   const firebaseConfig = {
     apiKey: "AIzaSy...",
     authDomain: "melinda-sari-sari-store.firebaseapp.com",
     projectId: "melinda-sari-sari-store",
     storageBucket: "melinda-sari-sari-store.appspot.com",
     messagingSenderId: "123456789012",
     appId: "1:123456789012:web:abcdef123456"
   };
   ```

5. Copy those six values.

### Where to put them

Open **`js/firebase.js`** in this project and replace the placeholder
`firebaseConfig` object near the top with the one you just copied.

> **Is this safe to share publicly on GitHub?** Yes. This config only
> tells the browser *which* Firebase project to talk to — it is not a
> secret password and doesn't grant any special access by itself. The
> real protection is the **Firestore Security Rules** you pasted in
> Step 4, and **Firebase Authentication** — those are what actually
> decide who is allowed to read or change your data. (Never publish a
> real *private* credential, like a "service account key" file — but
> that's a different, server-only kind of file that this project
> doesn't use at all.)

---

## 8. Test the website on your computer

You can't just double-click `index.html` — some browsers block Firebase
from working when a page is opened directly from your hard drive. Use a
simple local server instead:

**If you have Python installed** (most Mac/Linux computers do):
```bash
cd melinda-sari-sari-store
python3 -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

**If you use VS Code:** install the free "Live Server" extension, then
right-click `index.html` and choose **Open with Live Server**.

Try:
1. Opening the site — you should see "No products yet."
2. Clicking **Admin Login**, logging in with username `admin` and the
   password you set in Step 6.
3. Clicking the **+** button to add a product.
4. Opening the site in a second browser tab — the product should
   already be there.

---

## 9. Push the project to GitHub

1. Go to <https://github.com> and create a new, empty repository (e.g.
   `melinda-sari-sari-store`). Don't add a README or .gitignore —
   this project already has its own files.
2. On your computer, open a terminal inside the project folder and run:

   ```bash
   git init
   git add .
   git commit -m "Initial version of Melinda Sari-Sari Store website"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/melinda-sari-sari-store.git
   git push -u origin main
   ```

   Replace `YOUR-USERNAME` with your actual GitHub username.

---

## 10. Deploy with GitHub Pages

1. On GitHub, open your repository.
2. Click **Settings → Pages** (in the left sidebar).
3. Under **Build and deployment → Source**, choose **Deploy from a
   branch**.
4. Under **Branch**, choose `main` and folder `/ (root)`, then click
   **Save**.
5. Wait a minute or two, then refresh the page — GitHub will show you a
   live link like:

   ```text
   https://YOUR-USERNAME.github.io/melinda-sari-sari-store/
   ```

That link is now your live website.

### Allow this domain in Firebase

1. Back in the Firebase Console, go to **Authentication → Settings →
   Authorized domains**.
2. Click **Add domain** and paste in `YOUR-USERNAME.github.io`.
3. Click **Add**.

(Without this step, login will fail on the live site even though it
worked locally.)

---

## 11. Test it on your phone and PC

1. Open the GitHub Pages link on your phone and on your PC at the same
   time.
2. Log in as admin on one device, add a product.
3. Watch it appear automatically on the other device — no refresh
   needed. That confirms multi-device sync is working.

---

## 12. Everyday use

**Adding a product:** Log in as admin → tap the round **+** button →
fill in name, size, and price (brand is optional) → **Save product**.

**Editing a product:** Log in as admin → tap the pencil icon on any
product → change the details → **Save product**.

**Deleting a product:** Log in as admin → tap the trash icon → confirm
in the pop-up. This cannot be undone.

**Searching:** Anyone (logged in or not) can type in the search bar at
the top — it filters by product name, brand, or size as you type.

**Sorting:** Use the Name / Price / Brand / Size chips under the search
bar.

**Changing the look:** Log in as admin → tap the gear icon → pick a
preset color theme, choose your own custom colors, or switch on Dark
mode. Changes apply immediately and sync to every device.

---

## 13. Updating the website later

Whenever you want to change the code (not just the products — the
products are edited from the website itself):

```bash
git add .
git commit -m "Describe what you changed"
git push
```

GitHub Pages will automatically redeploy your changes within a minute
or two.

---

## 14. What's *not* included yet (on purpose)

This project was intentionally kept simple. The code is organized so
these can be added later without a rebuild: barcode scanning, product
photos, stock/inventory tracking, low-stock alerts, sales history and
reports, backup/restore, CSV/JSON import-export, multiple admin
accounts, a printable product list, cost tracking, and profit tracking.

---

## 15. Troubleshooting

- **"Incorrect username or password"** — double check you created the
  user with the exact email `admin@melinda.com` in Step 6, and that
  you're typing `admin` (not the email) as the username on the login
  page.
- **Products don't appear on my other device** — make sure both devices
  have internet access and are pointed at the same GitHub Pages link.
- **Login works locally but not on GitHub Pages** — make sure you
  completed Step 10's "Allow this domain in Firebase" part.
- **Blank page / errors in the console** — open your browser's
  developer tools (F12) and check the **Console** tab; a message
  mentioning `firebaseConfig` usually means Step 7 wasn't finished.

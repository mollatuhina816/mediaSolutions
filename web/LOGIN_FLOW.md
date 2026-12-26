# How the admin login works

This describes the login at `/admin` in the new website (the `web` folder, built with Payload CMS).
The old site's login is different. See [The old admin login](#the-old-admin-login).

## Why there is a two-step code

A password can be guessed, reused or stolen. The admin panel can change the whole website and shows customer
enquiries, so a second proof is available: a 6-digit code from an app on your phone. Someone who has only your
password cannot get in.

**The code is optional, and off for every new account.** The login page asks only for your email and password. If you
use a code, click **I use a two-step code** to show the box for it.

| Your account | What to do |
| --- | --- |
| Two-step sign-in is off | Enter your email and password. Nothing else is needed |
| Two-step sign-in is on | Click **I use a two-step code** and enter the current code every time |

The code comes from an authenticator app such as Google Authenticator. It is never sent by SMS or email.

## Login flow

```mermaid
flowchart TD
    A[Open /admin] --> B[Enter email and password, plus the code if you use one]
    B --> C{Account locked after wrong passwords?}
    C -- Yes --> X[Refused: wait 15 minutes]
    C -- No --> D{Password correct?}
    D -- No --> Y[Refused: the 5th wrong password locks the account]
    D -- Yes --> E{Two-step sign-in on?}
    E -- No --> S[Signed in for up to 8 hours]
    E -- Yes --> F{Locked after wrong codes?}
    F -- Yes --> X
    F -- No --> G{Code entered?}
    G -- No --> H[Refused: enter the code and sign in again]
    G -- Yes --> I{Code correct and not used before?}
    I -- No --> J[Refused: the 5th wrong code locks code entry]
    I -- Yes --> S
```

1. **You fill in the form.** The code box saves what you type in a short-lived cookie (`ams-code`), because Payload's
   own form sends only the email and password. The cookie lasts 5 minutes and goes only to the account routes.
2. **The server checks the password.** Passwords are stored as salted hashes, not as readable text.
3. **The server checks the code**, only if the password was right and two-step sign-in is on for that account.
4. **You are signed in.** The server creates a session and sets a login cookie. It expires after 8 hours.
5. **Your role decides what you can do:** Admin has full control, Editor manages content, Sales handles enquiries.

## How the code works

- During setup, the server creates a secret key and shows it as a QR code. Your phone and the server both keep it.
- Both use that key and the current time to work out the same 6 digits. A new code appears every 30 seconds.
- The server also accepts the code just before and just after the current one, in case the clocks differ slightly.
- Each code works once, so a code someone has seen you use is no good to them.

## Turning it on

1. Sign in and open your own account page.
2. Under "Two-step sign-in", click **Set up**.
3. Scan the QR code with the authenticator app, or type in the key shown.
4. Enter the code from the app and click **Turn on**.
5. Save the 8 recovery codes somewhere safe. They are shown only once.

To turn it off, open the same page, enter a current code (or a recovery code) and click **Turn off**.

## If something goes wrong

| Problem | What to do |
| --- | --- |
| "Enter the code from your authenticator app" | Your account uses two-step sign-in. Click **I use a two-step code**, fill it in and sign in again |
| "That code is not right" | Wait for a new code. If it keeps failing, set the phone's time to automatic |
| "Too many wrong codes" | Wait 15 minutes |
| Lost phone | Enter a recovery code in the code box. Each one works once |
| Lost phone and recovery codes | Ask another Admin to turn it off from your account page |
| Forgot password | Use "Forgot password". The emailed link lasts 1 hour, and you still need the code if two-step is on |

**Keep at least two Admin accounts.** A sole Admin who loses both the phone and the recovery codes has no way back in
through the website.

## Security limits

| Rule | Value |
| --- | --- |
| Password length | At least 12 characters |
| Wrong passwords before a lock | 5, then 15 minutes |
| Wrong codes before a lock | 5, then 15 minutes |
| Login lasts | 8 hours |
| New accounts | Only an Admin can create them |
| First Admin | Created at startup from `ADMIN_EMAIL` and `ADMIN_PASSWORD`, only while there are no users |

The two-step secret is encrypted in the database. Recovery codes are stored only as hashes.

## Where the code is

| Part | File |
| --- | --- |
| Login rules, lock times, user fields | `src/collections/Users.ts` |
| Code box on the login page | `src/components/TwoStepCode.tsx` |
| Code check during login | `src/hooks/twoStepLogin.ts` |
| Code and recovery code generation | `src/lib/twoStep.ts` |
| Set up, turn on and turn off | `src/endpoints/twoStep.ts`, `src/components/TwoStepSetup.tsx` |
| First Admin account | `src/hooks/createFirstAdmin.ts` |
| Password length and last Admin protection | `src/hooks/userGuards.ts` |

## The old admin login

The old site (`src` and `backend` in the main folder) has **no two-step code**. It uses one shared admin password:

1. The password is sent to `/api/admin/login`, which allows 10 tries in 5 minutes per IP address.
2. If it is correct, the server returns a random token that lasts 2 hours by default.
3. The page keeps the token in memory only, so reloading the page means signing in again.

# The Slopes Block Watch: sign-up page (beta)

## Publish the beta on GitHub Pages
1. Create a repository (for example `slopes-blockwatch`).
2. Upload `index.html`, `header.jpg`, `zone-map.png`, `README.md` and the `backend` folder.
3. Settings > Pages > Deploy from a branch > `main`, folder `/ (root)` > Save.
4. Share the address GitHub shows with board members, (no password in beta).

In beta mode (`ENDPOINT` empty in `index.html`) nothing typed into the form is saved or sent.

**The beta is not private.** Anyone with the link can read the page source, including the address list and
zones. Do not put homeowner names, numbers or passwords in
the repository.

## Going live (after board approval)
1. In an Association-owned Google account, create a Google Sheet.
2. Extensions > Apps Script. Paste in `backend/Code.gs`.
3. Project Settings > Script Properties: add `PASSWORD` (the password owners will use) and,
   if wanted, `NOTIFY_EMAIL`.
4. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
5. Paste the web app URL into `ENDPOINT` in `index.html`.
6. Send a test sign-up and check that it appears in the `Sign-ups` tab. Delete it.

Share the Sheet only with the liaison, lead and captains. A captain checks each address against the owner
list before sending a WhatsApp invitation.

For the final site, the page can move to theslopes.ca behind a WordPress page password.

## Zone rules
| Home zone | May also join |
|---|---|
| Green | Yellow |
| Yellow | Blue |
| Blue | Yellow, Orange or Pink |
| Pink | Orange or Blue |
| Orange | Blue or Pink |

The zone lists appear in both `index.html` and `backend/Code.gs`. Change both together, then redeploy.

## To confirm
- 187 Slopeview Drive is not on the zone map. It is listed here under Orange.
- 247 is listed as Slopeview Drive (map and water list). The curb stop list shows 247 Slopes Point.
- The map labels the Blue zone "Cyan".

# Student LeetCode ID page

- `index.html` is the page you put on GitHub.
- `Code.gs` saves each entry as a row in one Google Sheet that you own. GitHub Pages cannot store data by itself, so this part is needed.

## 1. Create the storage (Google)

1. Create a blank Google Sheet at https://sheets.new and name it, for example, "Student LeetCode IDs".
2. Choose **Extensions > Apps Script**. Delete the sample code, paste in all of `Code.gs`, and save.
3. Choose **Deploy > New deployment**. Click the gear and pick **Web app**.
4. Set **Execute as** to **Me** and **Who has access** to **Anyone** (not "Anyone with Google account").
5. Click **Deploy** and allow access when Google asks. Google may warn that the app is unverified. This is your own script, so choose **Advanced** and continue.
6. Copy the **Web app URL**. It ends in `/exec`.

If "Anyone" is not offered, your college account blocks it. Use a personal Google account.

## 2. Connect the page

Open `index.html`, find this line near the bottom, and paste the URL between the quotes:

    const SCRIPT_URL = '';

## 3. Deploy on GitHub

1. Create a repository and upload `index.html`. On a free GitHub account it must be public.
2. Open **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save.
3. After a minute or two the page is live at `https://<your-username>.github.io/<repository>/`.
4. Submit one test entry with a name and roll number from the class list, check it appears in the Sheet, then delete that row before sharing the link.

## Download, correct, or remove entries

- **Download:** in the Sheet, choose **File > Download** for Excel or CSV. The **Download CSV** button on the page gives the same list without the submission time.
- **Correct or remove:** edit or delete the row in the Sheet. Students cannot do this from the page. Keep the column order as it is.
- Each roll number can be submitted once.

## Who can submit

Only the students in `CLASS_LIST` at the top of `Code.gs` can submit. The name typed must match the roll number, and the Sheet stores the name as spelled in the list. To add or remove a student, edit that list and deploy a new version (see the last point below).

Do not upload `Code.gs` to GitHub, because it contains the whole class list.

## Good to know

- Anyone with the page link can see every name and roll number and can download the list. There is no login, so the page cannot prove who submitted an entry.
- If you change `Code.gs` later, use **Deploy > Manage deployments > Edit > New version** so that the URL stays the same.

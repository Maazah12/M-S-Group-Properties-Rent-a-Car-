# M S Group Website

Real estate and rent a car website. Plain HTML, CSS and JavaScript. No build step needed.

## Run it

Open `index.html` in a browser. That is all.

## Admin panel

Open `index.html#admin` (or click "Admin" in the footer). ID: `admin`, password: `admin`. Demo only: a static site cannot keep a password secret.
Visitor form entries and your edits are saved in the browser you use, so test by filling a form on the public site first, then log in on the same browser.

## Folder structure

- `index.html`: page structure (Home sections and the Rent a Car page)
- `css/style.css`: all styling, colours are variables at the top (`--ac` is the main blue)
- `css/features.css`: theme, hover cards, forms, popup, admin styling
- `js/features.js`: theme toggle, WhatsApp number (`WA`), hover details, form generator and validation
- `js/admin.js`: admin login, profit and loss dashboard, submissions, content editing, expenses
- `js/main.js`: slideshow, filters, gallery, forms, page switching, and the property and car lists
- `images/`: all photos

## Things to change first

1. Company name, address, phone and email in `index.html` (search for "M S Group", "Your office address", "0300-0000000", "info@yourcompany.com").
2. Properties and cars: edit the `PR` and `CR` lists at the top of `js/main.js`. Each row is one card.
3. Photos: replace files in `images/` (keep the same names) or add new ones and update the `IMG` list in `js/main.js`.
4. Team: photos are `images/teamhead.jpg`, `teamsales.jpg` and `teamassist.jpg`. Names and roles are in the `#team` section of `index.html`.

## Important

The contact, booking and subscribe forms only show a thank-you message. To receive real messages, connect them to a service such as Formspree or your own backend.

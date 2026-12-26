# M S Group Website

Real estate and rent a car website, built with plain HTML, CSS and JavaScript. No build step needed.

## Features

- Red and black theme with a light/dark toggle
- Home page: slideshow, About Us, Services, Gallery, Properties, Team and Contact
- Card sliders for properties, cars and gallery photos
- Rent a Car page with a booking form and price estimate
- Property viewing, contact and subscribe forms with validation
- WhatsApp buttons and a winter snowfall effect
- Demo admin panel: dashboard, submissions, properties, cars, expenses and profile

## Run it

Open `index.html` in a browser.

## Folder structure

- `index.html`: page structure
- `css/style.css`: main styling and theme colours (variables at the top)
- `css/features.css`: cards, forms, popup and admin styling
- `js/features.js`: theme, card sliders, forms, WhatsApp and snowfall
- `js/main.js`: slideshow, gallery, page switching, property and car lists
- `js/admin.js`: admin panel
- `images/`: photos

## Customise

- Company details: edit the Contact section in `index.html`.
- WhatsApp number: change `WA` in `js/features.js`.
- Properties and cars: edit the `PR` and `CR` lists in `js/main.js`.
- Photos: replace files in `images/` using the same names.

If you have used the admin panel, the browser keeps its own saved copy of properties and cars. Clear the site data to see changes made in the code.

## Limitations

This is a front-end demo. Form entries and admin edits are saved only in the visitor's own browser and are not sent to any server. The admin login is not secure. A real backend is needed before using it for actual business.

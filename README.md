# Hadji Soab Olawale website

## Run on Windows (PowerShell, inside the folder that has server.js)
    $env:ADMIN_PASSWORD="your-password"; node server.js
Then open http://localhost:3000 (admin: /admin).

## Where to change things
- server.js: starts the site
- src/config.js: port, password and folders
- src/router.js: sends each request to the right file
- src/public-api.js: orders, messages and reviews
- src/admin-api.js: approve, delete and product photos
- src/database.js: saving data (data/db.json)
- src/static-files.js, src/helpers.js: serving files and small tools
- public/index.html, css/style.css, js/app.js: the website
- public/js/products-info.js: rod uses, grade and pictures
- public/admin.html, css/admin.css, js/admin.js: the admin page

Keep the data/ folder when you update, and back it up.

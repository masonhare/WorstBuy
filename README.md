<p align="center"><img src="docs/images/worstbuy-mark.png" alt="WorstBuy project mark" width="96"></p>

<h1 align="center">WorstBuy</h1>

<p align="center">A full-stack e-commerce web application built with Node.js, Express, EJS, and Sequelize. Runs with MySQL or SQLite.</p>

<p align="center">
  <a href="#run-locally">Run locally</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#features">Features</a> ·
  <a href="#configuration">Configuration</a> ·
  <a href="#project-structure">Project structure</a>
</p>

![WorstBuy homepage with a ceramic toilet as the featured deal and a catalog of bathroom fixtures](docs/images/worstbuy-storefront.png)

The storefront uses WorstBuy’s Futura typeface and red-and-yellow palette. The search bar expands on hover or focus on desktop and opens with a tap on mobile.

## Run locally

On Windows with **Node.js 24 or newer**, double-click `start.cmd` or run it from the project folder.

```powershell
.\start.cmd
```

The launcher installs missing dependencies, starts the app with SQLite, checks the homepage, and opens your default browser. Local mode uses HTTP on a loopback port. If your browser does not open, visit the URL printed after **WorstBuy ready at**. Leave the terminal open while you use the site and press Ctrl+C to stop it.

An empty local SQLite database starts with five photographed demo products. On restart, a local catalog that still contains only the original, unedited sample product upgrades to the new demo catalog. Use **Account → Create an Account** to try signing in.

For a manual loopback launch, install dependencies with `npm ci` and run `node server.js --local`. Add `--no-open` to skip opening the browser automatically.

## Screenshots

Captured from the running app with a demo catalog of toilets, a bathroom vanity, a faucet, and a lighted mirror. Product names, prices, and user accounts are examples.

### Search and cart

![Search results for toilets with photographs, prices, availability, and add-to-cart controls](docs/images/worstbuy-search.png)

![Shopping cart with a compact toilet and bathroom faucet, plus quantity controls and an order summary](docs/images/worstbuy-cart.png)

### Checkout

![Checkout with visible demo card, PayPal, and gift card choices beside an itemized order summary with estimated tax](docs/images/worstbuy-checkout.png)

![Demo order confirmation showing the final total and estimated tax](docs/images/worstbuy-order-confirmation.png)

The example order shows a **$339.98 subtotal**, **$28.05 estimated tax**, and a **$368.03 total**. The confirmation displays the same total.

### Store administration

Administrators can expand **Manage Product** on a catalog result to change the retail and sale prices, update stock or delivery details, replace the photo, or delete the product. **Add Product** opens the form for a new listing.

![Admin product editor with a toilet photo and controls for retail price, sale price, stock, delivery date, and image](docs/images/worstbuy-admin-product.png)

The user directory lets administrators search by email, add users, edit accounts and roles, or delete users.

![Admin user directory showing search results, edit and delete actions, and the add-user form](docs/images/worstbuy-admin-users.png)

### Mobile sign-in

<img src="docs/images/worstbuy-signin-mobile.png" alt="Mobile sign-in screen with email and password fields and a create-account action" width="320">

Catalog photo credits

| Photograph | Creator and license |
| --- | --- |
| [White toilet](https://commons.wikimedia.org/wiki/File:White_toilet.JPG) | Doug Coldwell · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| [Low-profile toilet](https://commons.wikimedia.org/wiki/File:Low_Profile_Toilet.jpg) | MTSRider18 · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| [Bathroom vanity](https://commons.wikimedia.org/wiki/File:Bathroom_vanity_cabinet_including_sink_and_drawers.jpg) | Tomwsulcer · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [Bathroom faucet](https://commons.wikimedia.org/wiki/File:Bathroom_Faucet.jpg) | Stilfehler · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| [Lighted mirror](https://commons.wikimedia.org/wiki/File:Lighted-mirror.jpg) | Albert Lammens · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |

The bundled demo photos are resized for the storefront.

## Features

| Area | What you can do |
| --- | --- |
| Storefront | Browse featured deals, sale and popular product carousels, or the full catalog. Search by product name or description. |
| Cart | Add and remove items, change quantities, clear the cart, and review the current total. |
| Checkout | Enter shipping details, choose a demo card, PayPal wallet, or gift card, and review the subtotal, free shipping, and estimated tax before placing a demo order. |
| Accounts | Register, sign in, view your profile, request an emailed password-change link, or delete your account. |
| Administration | Search users by email, manage users and products, and upload product images. Local SQLite starts without a seeded admin account. |

Checkout uses a fixed 8.25% demo tax rate and sample payment methods. The app displays the order confirmation in the browser and can email it when SMTP is configured. Password-change emails also require SMTP.

## Configuration

### SQLite on a private network

With Node.js 24, PowerShell 7, and dependencies installed, run the private-network launcher with an IPv4 address assigned to your computer. Replace the example with your address.

```powershell
.\scripts\start-local.ps1 -BindAddress 192.168.4.44
```

The launcher uses SQLite and HTTPS on port `8443` by default. It creates a self-signed certificate for the selected address. A browser on another device must trust that certificate. Use `127.0.0.1` to limit this HTTPS mode to the local machine.

### MySQL and HTTPS

1. Install the locked dependencies with `npm ci`.
2. Start MySQL and add the following settings to a `.env` file in the project root. Use a dedicated development database and your own credentials. Leave `SQLITE_PATH` unset to select MySQL.

   ```dotenv
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=worstbuy_db
   DB_USER=your_mysql_user
   DB_PASS=your_mysql_password
   SESSION_SECRET=replace_with_a_random_secret
   PORT=8443
   ```

   Set `DB_PORT` to your MySQL port. It defaults to `3306`. Startup connects to the configured database, synchronizes the Sequelize models, and seeds empty tables. If the database is missing, startup can create it when the MySQL user has permission. Otherwise, create it first and give the application user access.

3. Provide the HTTPS key and certificate through `TLS_KEY_PATH` and `TLS_CERT_PATH`, or supply `privkey1.pem`, `cert1.pem`, and `chain1.pem` in `certs/`. Keep private keys and `.env` out of version control.
4. Run `npm start` and open the HTTPS URL printed by the server. With the example above, use `https://localhost:8443` with a certificate valid for `localhost`. The default port is `443` when `PORT` is unset.

### Email

Set the SMTP values in `.env` and restart the server. The mail transport expects TLS from connection start.

```dotenv
EMAIL_HOST=smtp.example.com
EMAIL_PORT=465
EMAIL_USER=your_smtp_username
EMAIL_PASS=your_smtp_password
```

### Troubleshooting

| Symptom | What to check |
| --- | --- |
| The local launcher runs but no browser opens | Open the URL printed after **WorstBuy ready at** and keep the launcher terminal open. |
| MySQL returns `ECONNREFUSED` or denies access | Confirm MySQL is running and check the hostname, credentials, and permissions for the configured database. |
| The browser shows a certificate warning | Check that the hostname matches the certificate and that your browser trusts the issuer. |
| The HTTPS port is in use | Set `PORT` to an available port, or pass `-Port` to the private-network launcher. |
| Password reset or checkout confirmation fails | Check the SMTP credentials and make sure the configured port supports implicit TLS. |

## Project structure

| Path | Contents |
| --- | --- |
| [`server.js`](server.js) | Express setup and local HTTP or HTTPS startup. |
| [`routes/`](routes/) and [`controllers/`](controllers/) | Storefront, account, cart, checkout, and administrative request handling. |
| [`views/`](views/) and [`public/assets/`](public/assets/) | EJS templates, shared styling, browser scripts, and product imagery. |
| [`config/`](config/) and [`models/`](models/) | Session, database, and TLS setup, plus Sequelize models. |
| [`scripts/seed.js`](scripts/seed.js) | Local demo catalog, MySQL starter product, and MySQL development users. |

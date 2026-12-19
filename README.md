# FreshMart

FreshMart is split into two independent applications:

- `client/` — React, Vite, and Tailwind storefront
- `server/` — Express, Sequelize, and MySQL API

## Run locally

Start the API in one terminal:

```powershell
cd server
npm install
npm run dev
```

Start the storefront in another terminal:

```powershell
cd client
npm install
npm run dev
```

The API defaults to port `5001`. The Vite client proxies `/api` and `/uploads` requests to `http://127.0.0.1:5001`. If you change the server's `PORT`, update the proxy targets in `client/vite.config.js` to match.

## Admin portal

Start the server from `server/` so uploaded files are saved in `server/uploads/`. Keep this directory on persistent storage and back it up along with MySQL; it is not tracked by Git. Production hosting must route `/uploads/` to the API server, as Vite does locally. Uploads accept PNG, JPEG, and WebP files up to 5 MB.

Sign in once with the email-code flow to create the account, then assign its role directly in MySQL (replace the example email):

```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';
```

The server synchronizes the updated role enum at startup. Sign in again or refresh the page, then open `#admin` or use the Admin portal link in the account menu. Authorization is checked against the current database role for every admin request; changing the role removes access immediately. The existing `superadmin` role remains separate and has no admin-portal privileges. Configure a strong `JWT_SECRET`, SMTP credentials, MySQL credentials, and `CLIENT_URL` for deployment. Checkout and order management are not yet implemented.

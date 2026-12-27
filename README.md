# BookDZ Mobile

React Native (Expo) mobile app for **BookDZ**, an online marketplace where sellers publish books and buyers send them orders.
It uses the REST API built in TD-TP 3 (Node.js, Express, MongoDB Atlas, JWT).

- **Backend API:** https://bookdz-api-1.onrender.com (repo: https://github.com/ManelBoutria/bookdz-api)
- **Web version:** https://bookdz-store.vercel.app

> The API runs on a free Render plan: the first request can take up to a minute while the server wakes up.

## Features

**Buyer**
- Welcome page, register / login (email + password), optional Google sign-in through Auth0 (OAuth2 + PKCE)
- Book list with loading and error states, search, category filter, sorting, pull-to-refresh
- Book details with the seller's name, stock and photo
- Favorites (saved on the phone) and shopping cart
- Send an order with phone number and a note; one order per seller
- "My orders" with the status
- Editable profile (name, phone, address)

**Seller**
- Anyone can register as a seller
- "My books": add, edit, delete **only their own books** (ownership checked by the API)
- Book photo from the phone gallery or an image link
- "Orders received": buyer name, email, phone, note, items, total; filters All / New / Processed; mark as processed; delete
- Editable profile and shop name

## Tech

Expo SDK 58, React Native, React Navigation (stack + bottom tabs), Context API, AsyncStorage, expo-image-picker, expo-auth-session.

## API used

| Method | Route | Who |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | everyone |
| POST | /api/auth/auth0 | Google sign-in |
| GET / PUT | /api/auth/me | logged-in user |
| GET | /api/products, /api/products/:id | everyone |
| POST / PUT / DELETE | /api/products | seller (own books only) |
| POST | /api/orders | buyer |
| GET | /api/orders | buyer (own) / seller (received) |
| PATCH / DELETE | /api/orders/:id | seller |

## Run it

```bash
npm install
npx expo start --go -c
```

Install **Expo Go** on the phone, make sure the phone and the PC are on the same Wi-Fi, and scan the QR code.

The API address is in `src/api.js`. Google sign-in needs the Auth0 Client ID in `src/config.js`.

## Screenshots

| Welcome | Books | Details |
|---|---|---|
| ![](screenshots/01-welcome.png) | ![](screenshots/02-books.png) | ![](screenshots/03-details.png) |

| Cart | My orders | Profile |
|---|---|---|
| ![](screenshots/04-cart.png) | ![](screenshots/05-my-orders.png) | ![](screenshots/06-profile.png) |

| Seller: My books | Seller: Add a book | Seller: Orders received |
|---|---|---|
| ![](screenshots/07-seller-books.png) | ![](screenshots/08-add-book.png) | ![](screenshots/09-seller-orders.png) |

| Seller: Register | Seller: Profile | Order sent |
|---|---|---|
| ![](screenshots/11-seller-register.png) | ![](screenshots/10-seller-profile.png) | ![](screenshots/12-order-sent.png) |

## Author

Manal Boutria, ENSTA, WAMD module, TD-TP 5.

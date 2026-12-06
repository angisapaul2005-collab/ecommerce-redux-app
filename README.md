# Good Goods — Redux Toolkit Store

A responsive demo e-commerce application built with React, Material UI, and Redux Toolkit. Product data comes from the Fake Store API.

## Run

```powershell
npm.cmd install
npm.cmd run dev
```

## Features

- Fetch products and categories from Fake Store API with pending, success, and error states
- Normalize product entities with `createEntityAdapter`
- Search, category filter, top-rated filter, and price/rating sort
- Product details, cart quantity controls, and a memoized cart summary
- 10% discount on subtotals of $100 or more, then 8% tax
- Simulated login, protected checkout and order history, and async order confirmation
- Cart, orders, and selected filters persist in local storage; the demo login session uses session storage
- Custom Redux middleware logs dispatched actions and persists selected state
- Reducer, selector, async request, authentication, and checkout tests

## Scripts

```powershell
npm.cmd run test
npm.cmd run build
```

The login and checkout are simulated. Use any valid email and a password with at least four characters.

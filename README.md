# Atelier Mobile

A React Native ecommerce mobile app for the Atelier fashion store. The app connects to the Atelier backend, Supabase Auth, Supabase product/order data, and Stripe test-mode checkout.

## Features

- Product catalog with search and category filters
- Product detail screen with quantity controls
- Persistent cart using AsyncStorage
- Supabase email/password authentication
- Stripe Payment Sheet checkout in test mode
- Account screen with order history

## Tech Stack

- Expo SDK 56
- React Native 0.85
- Expo Router
- TypeScript
- Supabase
- Stripe React Native

## Getting Started

Install dependencies:

```bash
npm install
```

Create a `.env` file from `.env.example`:

```bash
cp .env.example .env
```

Start the app:

```bash
npm run start
```

Run platform builds:

```bash
npm run android
npm run ios
```

## Environment Variables

Only public client keys belong in `.env`:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `EXPO_PUBLIC_API_BASE_URL`

The backend handles Stripe PaymentIntent creation and order confirmation.

## Scripts

- `npm run start` - start Expo
- `npm run android` - run Android development build
- `npm run ios` - run iOS development build
- `npm run web` - run web preview
- `npm run lint` - run Expo lint

## Notes

Checkout is configured for Stripe test mode.

# DzTech Store - React Native Mobile App

**Academic Institution:** Higher National School of Advanced Technologies (ENSTA)  
**Academic Module:** WAMD (Web and Mobile Development) — SS/IA First Semester 2026  
**Lab Assignment:** TD-TP 5: Build a full-stack E-Commerce mobile app with React Native  
**Proposed by:** Dr. S. SENHADJI  
**Student Name:** Anes Benrahmoune  

---

## 1. Application Description

**DzTech Store Mobile** is a cross-platform React Native & Expo e-commerce mobile application that extends the **DzTech Store** platform from TD-TP 2 (React Web) and connects directly to the shared Node.js / Express.js / MongoDB REST API backend built in TD-TP 3.

Both the web store (`tp2-reactecommerse`) and this mobile application (`mobile app tp5`) share the exact same REST API, MongoDB database, product catalog, and JWT authentication system.

---

## 2. Technologies Used

- **React Native** & **Expo (SDK 58)** — Mobile UI & Expo Go runtime
- **JavaScript (ES6+)** — Application logic and state management
- **Axios** — HTTP client with JWT request interceptors and unified error handling
- **React Navigation** (`native-stack` & `bottom-tabs`) — Multi-screen stack and bottom tab navigation
- **AsyncStorage** (`@react-native-async-storage/async-storage`) — Persistent JWT token, cart, and API URL storage
- **Expo Vector Icons (`@expo/vector-icons`)** — Native Ionicons UI iconography
- **Shared REST API Backend (TD-TP 3):** Node.js, Express.js, MongoDB & Mongoose, JWT, Rate Limiting

---

## 3. API Used (Shared TD-TP 3 Backend)

The mobile app communicates over HTTP/JSON with the existing **DzTech Store REST API** (`https://github.com/BENRAHMOUNEANES/TP-3-Build-an-E-Commerce-Backend`):

| Method | Endpoint | Access | Purpose in Mobile App |
|---|---|---|---|
| `GET` | `/api/health` | Public | Verify backend connectivity & latency |
| `GET` | `/api/products` | Public | Load product catalog from MongoDB |
| `GET` | `/api/products/:id` | Public | Load fresh product details |
| `POST` | `/api/products` | **JWT Required** | Create a new product from mobile |
| `DELETE` | `/api/products/:id` | **JWT Required** | Delete a product from mobile |
| `POST` | `/api/auth/register` | Public | Register a new customer account |
| `POST` | `/api/auth/login` | Public | Authenticate user & obtain JWT token |
| `GET` | `/api/auth/me` | **JWT Required** | Verify active JWT session |

---

## 4. Main Features

- **Dynamic Product Catalog (`ProductsScreen`):** Loads products from MongoDB via Axios, supports live search, horizontal category filtering, pull-to-refresh, loading indicators (`ActivityIndicator`), and retryable network error handling.
- **Product Details (`ProductDetailsScreen`):** Fetches `/api/products/:id`, displays high-res product images, discounts, ratings, stock count, description, Add to Cart action, and JWT-authenticated Delete action.
- **Shopping Cart (`CartScreen`):** Persistent local cart with `+`/`-` quantity steppers respecting stock limits, free-shipping progress bar (2,000 DA threshold), subtotal/shipping breakdown, and checkout validation.
- **JWT Authentication (`LoginScreen` & `ProfileScreen`):** Full registration and login integration, persistent JWT storage in `AsyncStorage`, automatic `Authorization: Bearer <token>` header injection via Axios interceptors, and session verification.
- **Protected Product Creation (`AddProductScreen`):** Authenticated users can insert new products into MongoDB, immediately visible on both mobile and web.
- **Runtime Backend Switcher:** In the **Profil** tab, you can inspect, edit, and test (`/api/health`) the backend URL on the fly (e.g., switch between a local Wi-Fi IP and a hosted Render URL).

---

## 5. Project Structure

```
mobile app tp5/
├── assets/                          # App icon, splash screen, adaptive icons
├── screenshots/
│   └── CHECKLIST.md                 # Required submission screenshots checklist
├── src/
│   ├── components/
│   │   ├── CategoryPills.js         # Horizontal category filter bar
│   │   ├── ErrorView.js             # Network/API error screen with Retry
│   │   ├── LoadingView.js           # ActivityIndicator loading state
│   │   └── ProductCard.js           # Reusable product card component
│   ├── constants/
│   │   └── theme.js                 # Nordic Pine Green theme (#115e54) & DA formatter
│   ├── context/
│   │   ├── AuthContext.js           # JWT login, register, session restoration
│   │   └── CartContext.js           # Persistent cart state & shipping calculations
│   ├── navigation/
│   │   └── AppNavigator.js          # Bottom tabs + Native stack navigation
│   ├── screens/
│   │   ├── AddProductScreen.js      # JWT-protected product creation form
│   │   ├── CartScreen.js            # Shopping cart & checkout screen
│   │   ├── LoginScreen.js           # Sign In / Sign Up screen
│   │   ├── ProductDetailsScreen.js  # Single product view & details
│   │   ├── ProductsScreen.js        # Main store catalog screen
│   │   └── ProfileScreen.js         # Account management & Backend URL settings
│   └── services/
│       └── api.js                   # Axios client, JWT interceptor & API calls
├── .env.example                     # EXPO_PUBLIC_API_URL template
├── App.js                           # Root component with Providers
├── app.json                         # Expo app configuration
└── package.json                     # Dependencies & npm scripts
```

---

## 6. Instructions for Running the Application

### Prerequisites
- Node.js (v18+)
- **Expo Go** installed on your Android smartphone (from Google Play Store), OR an Android Emulator.
- Running **DzTech Store Backend** (either hosted on Render/Railway or running locally).

### Setup & Run
1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure your backend API URL by copying `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Edit `.env`:
   - **If backend is hosted (recommended):**
     ```env
     EXPO_PUBLIC_API_URL=https://your-backend-url.onrender.com
     ```
   - **If backend runs locally & testing on a physical phone (same Wi-Fi):**
     ```env
     EXPO_PUBLIC_API_URL=http://192.168.X.X:3000
     ```
   - **If testing on Android Emulator:**
     ```env
     EXPO_PUBLIC_API_URL=http://10.0.2.2:3000
     ```
3. Start the Expo development server:
   ```bash
   npx expo start
   ```
   *(If your Wi-Fi blocks local device connections, run `npx expo start --tunnel`.)*
4. Scan the QR code with **Expo Go** on Android (or press `a` to launch on an Android Emulator).

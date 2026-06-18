# HopeFood — Thai Food Delivery Platform

A complete Thai food delivery system as a single Expo mobile app with 4 role-based apps: HopeFood (customer), HopeDrive (rider), Hope Merchant (restaurant), and Admin Panel. Yellow-black theme with 3 switchable themes.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000 → proxied at /api)
- `pnpm --filter @workspace/hopefood run dev` — run the Expo app (port 19668)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5, in-memory store (no DB — stateless, resets on restart)
- Mobile: Expo (React Native) with expo-router file-based routing
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec in `lib/api-spec/openapi.yaml`)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — source-of-truth for all API contracts
- `lib/api-client-react/` — generated React Query hooks + Zod schemas
- `artifacts/api-server/src/store.ts` — in-memory data store with seeded demo data
- `artifacts/api-server/src/routes/` — Express route handlers per role
- `artifacts/hopefood/app/` — Expo screens (file-based routing)
- `artifacts/hopefood/contexts/` — ThemeContext, AuthContext, CartContext
- `artifacts/hopefood/constants/colors.ts` — 3 themes: hope/night/shine

## Architecture decisions

- **In-memory store only**: No database. Data resets on server restart. Designed for demo/prototype.
- **Role in login body**: The `/api/auth/login` endpoint requires `role` field ("customer" | "rider" | "restaurant" | "admin").
- **Token format**: `${role}_${userId}_${timestamp}` — simple string token stored in AsyncStorage.
- **GP 10% model**: Platform takes 10% of each order; restaurant receives 90%.
- **Route ordering**: Express `GET /restaurants/me` must come BEFORE `GET /restaurants/:id` in restaurant.ts.
- **Expo routing**: All 4 role groups use Expo Router file-based tab navigation at `app/(customer)`, `app/(rider)`, `app/(restaurant)`, `app/(admin)`.

## Product

- **HopeFood (customer)**: Browse restaurants, add to cart, place orders, track delivery with PIN, order history, profile
- **HopeDrive (rider)**: Accept delivery jobs, navigate, complete deliveries, earnings dashboard, withdrawals
- **Hope Merchant (restaurant)**: Order management (accept→prepare→call rider), menu CRUD, earnings/withdrawals
- **Admin Panel**: Platform stats, approve/reject riders & restaurants, manage claims

## Demo Accounts

| Role       | Email                  | Password  | Status   |
|------------|------------------------|-----------|----------|
| Customer   | customer@test.com      | 1234      | approved |
| Rider      | rider@test.com         | 1234      | approved |
| Restaurant | merchant@test.com      | 1234      | approved |
| Admin      | admin@hope.com         | admin123  | approved |

## User preferences

- Yellow-black theme (#FBBF24 primary), 3 switchable themes (hope/night/shine)
- All UI text in Thai language
- No react-native-maps in app.json plugins

## Gotchas

- Login API requires `role` in request body alongside email/password
- `setBaseUrl` is called at module level in `app/_layout.tsx` using `EXPO_PUBLIC_DOMAIN`
- Do NOT add react-native-maps to app.json plugins (not installed)
- `Alert.prompt` is iOS-only — on Android/web it may not work (restaurant bank update)
- Store resets on API server restart — all orders, tokens, and data will be lost

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details

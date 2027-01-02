# LUMINA BEAUTY STUDIO — DATABASE, API & SETUP REFERENCE

## Key MongoDB Collections
- `users`: Auth, roles, permissions, avatar, shippingAddress.
- `products`: Base product fields + optional `variants[]` (`sku`, `label`, `shade`, `size`, `colorHex`, `price`, `stock`), `ingredients`, `usageInstructions`.
- `orders`, `payments`, `coupons`, `carts`, `reviews`, `inventories`, `chatmessages`, `auditlogs`, `notifications`.
- `services`: Makeup service categories, pricing, duration, buffer, allowed locations (`studio`/`home`).
- `artists`: Artist profile, portfolio, `servicesOffered`, working days/hours, holidays, approval status.
- `appointments`: `bookingRef`, customer/service/artist snapshots, `appointmentDate`, `startTime`, `endTime`, `status`, `statusHistory`.
- `journalarticles`: Editorial Beauty Journal articles (`draft`/`published`).

## Key API Endpoints (`/api` and `/api/v1`)
- `/auth/*`, `/products/*`, `/cart/*`, `/orders/*`, `/payments/*`, `/coupons/*`, `/reviews/*`, `/chat/*`
- `/services`, `/services/admin/all`, `/artists`, `/artists/me/portal`, `/artists/admin/all`
- `/appointments/slots`, `/appointments`, `/appointments/my`, `/appointments/:id/cancel`, `/appointments/:id/status`, `/appointments/admin/all`
- `/journal`, `/journal/admin/all`

## Local Run Commands
1. Backend: `cd BACKEND && npm install && npm start` (copy `.env.example` to `.env`).
2. Frontend: `cd FRONTEND && npm install && npm run dev`.
3. Tests & Build: `cd BACKEND && npm test` and `cd FRONTEND && npm run lint && npm run build`.

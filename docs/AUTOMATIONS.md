# Pingo automations: what is real and what needs an external service

## Implemented (enforced in the database)
- **Stock decrement and overselling prevention**: `place_order` locks variant rows and rejects `out_of_stock`.
- **Low-stock alerts**: admin dashboard card (stock <= `low_stock_at`).
- **Back-in-stock requests**: customers register name + phone on a sold-out size (`request_stock_alert`).
  A trigger marks the request "available" when stock goes from 0 to above 0. Admin page `/admin/stock-alerts`
  shows ready requests with a one-click WhatsApp link (`wa.me`); the message is sent manually by staff.
- **Offers** (Admin > Settings, all default to 0 = off): free delivery over an amount, quantity discount
  (min items + percent, optional end date). Calculated inside `place_order`; the cart/checkout only displays it.

## NOT implemented (needs an external service)
- **Automatic sending** of WhatsApp / SMS / email (back-in-stock, order-status updates): needs a provider
  (WhatsApp Business API, SMS gateway or email service) and its API key stored as a Vercel env var.
- **Abandoned-cart reminders**: carts live only in the browser (localStorage). Needs server-side carts tied to a
  phone/email, a scheduled job (Vercel Cron) and a sending provider.
- **Bundles and seasonal campaigns**: need an `offers` table and admin UI; not built yet.
- **Customer order-status notifications**: status changes are recorded; customers can check `/track`. Pushing them needs a provider.

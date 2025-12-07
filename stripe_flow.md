# Stripe Checkout Flow for Application Fee

To implement Stripe Checkout, I would first create a backend API route (or Supabase Edge Function) that accepts a request to initiate payment. Inside this route, I would use the Stripe SDK to create a Checkout Session with amount, currency, metadata (user_id, application_id), and redirect URLs for success and cancel. I would also store a `payment_request` record in the database to track session status.

When Stripe redirects back after payment, the user lands on a success page, but final verification must happen via a **Stripe Webhook**. I would implement a webhook listener that receives `checkout.session.completed` events, verifies the signature, and updates database fields: `payment_status='paid'`, `application.stage='fee_paid'`, and optionally append an entry to application timeline/activity log.

On webhook success I would also notify frontend or Supabase Realtime to refresh UI. This ensures the payment is secure, server-verified, and not dependent on client redirect.

LINK - GITHUB + VERCEL SETUP

1. Upload ALL of these files/folders to your GitHub repo (replace the old index.html):
   index.html, favicon.ico, link-more.css, link-more.js, link-extras.css, link-extras.js, catalogue.json, package.json, assets/, api/
   Vercel redeploys automatically.

2. Vercel > your project > Settings > Environment Variables. Add (all environments):
   PAYSTACK_SECRET_KEY = your Paystack secret key (start with sk_test_ while testing)
   BREVO_API_KEY       = your Brevo API key
   SITE_URL            = https://getlinked.co.za   (your live address, no slash at the end)
   FROM_EMAIL          = office@getlinked.co.za    (must be a verified sender in Brevo)
   NOTIFY_EMAIL        = office@getlinked.co.za    (where LINK order alerts go)
   BREVO_LIST_ID       = (optional) number of the Brevo list for new contacts
   Then Deployments > Redeploy so the keys take effect.

3. Paystack > Settings > API Keys & Webhooks > Webhook URL:
   https://getlinked.co.za/api/webhook
   (This is what triggers the two emails, so it is required.)

4. Brevo > Senders > add and verify office@getlinked.co.za.

5. Test a payment with test keys, then swap in the live Paystack key and redeploy.

Prices: edit catalogue.json. Never put keys in GitHub, only in Vercel.

# Source review and migration notes

The supplied archive contained a Netlify-style API function with in-memory user/license state and a `bulk` action that generated temporary email addresses, requested Alight Motion email-link sign-ins, and called a purchase-verification endpoint with embedded purchase-related values. Those account-creation and purchase-verification automation paths were not carried into this project.

The replacement `bulk` workflow is for issuing up to 350 access licenses per admin request. License records are stored in Upstash Redis and can be enabled, disabled, listed, or deleted from the Next.js controller. The Termux client validates an issued license before displaying its companion menu. It does not alter Alight Motion, claim a subscription, or grant premium features inside the third-party app.

Other migration changes:
- Replaced ephemeral in-memory state with Upstash Redis REST commands.
- Replaced query-string secrets with JSON request bodies.
- Replaced hard-coded developer credentials with environment configuration.
- Added signed, HttpOnly admin session cookies.
- Added a bounded bulk license endpoint and token expiry checks.
- Added a Termux installer that removes its temporary clone after installation.

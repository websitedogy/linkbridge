# LinksBridge API v1

Base URL: `http://localhost:8000/api/v1`

All responses use this envelope.

Success:

```json
{ "success": true, "message": "…", "data": {}, "meta": { "current_page": 1, "per_page": 20, "total": 1, "last_page": 1 } }
```

`meta` is present on paginated lists.

Validation:

```json
{ "success": false, "message": "Validation failed.", "errors": { "email": ["…"] } }
```

Unauthorized and forbidden:

```json
{ "success": false, "message": "Unauthorized." }
```

```json
{ "success": false, "message": "Forbidden." }
```

Money fields are integer minor units (INR paise). Values entered in the seller setup form are in INR and are converted to paise when a listing is created. Public listing responses never include the legal company name or exact financials; only custom fields marked buyer-visible in the active setup form are included. Public listings may include the seller's uploaded profile photo URL.

Authentication is a Sanctum bearer token: `Authorization: Bearer {token}`. Tokens expire after seven days. Public accounts have no buyer/seller role; any authenticated member can use both sets of marketplace actions. Admin staff roles remain server-managed and cannot be assigned during registration.

## Auth

| Method | Path | Auth | Body | Success |
| --- | --- | --- | --- | --- |
| POST | `/auth/register` | No | `name`, `email`, `mobile` | 201, email OTP challenge |
| POST | `/auth/login` | No | `email` | 200, email OTP challenge |
| POST | `/auth/verify-otp` | No | `email`, `otp` | 200, bearer token and user |
| POST | `/auth/resend-otp` | No | `email` | 200, email OTP challenge |
| POST | `/auth/logout` | Bearer | — | 200 |
| GET | `/auth/me` | Bearer | — | 200, current user |
| PUT | `/auth/profile` | Bearer | Profile fields; optional multipart `profile_image` (JPG, PNG, or WebP, max 5 MB) | 200 |

Login and register are limited to 5 requests per minute per email and IP. Invalid credentials return 422. Client-supplied role values do not assign privileges. A missing or invalid token returns 401.

Members can upload or replace their profile photo from `/edit-profile`; the same public photo URL is used for the compact business cards in the Buy section.

## Reference data

No authentication.

| Method | Path | Query | Success |
| --- | --- | --- | --- |
| GET | `/industries` | — | Active industries |
| GET | `/categories` | optional `industry` slug | Active categories |
| GET | `/locations` | optional `type` (`country`, `state`, `city`) and `parent_id` | Active locations |

## Public listings

Optional bearer token. A valid token can reveal `registered_users` listings. A verified member can also see `verified_buyers` listings. `confidential` listings are omitted. Draft and under-review listings are omitted. An unknown or hidden slug returns 404.

| Method | Path | Query |
| --- | --- | --- |
| GET | `/listings` | `keyword`, `industry`, `category`, `country`, `state`, `city`, `min_price`, `max_price`, `min_revenue`, `max_revenue`, `company_type` (legal form), `business_type` (sale structure), `featured` (boolean), `sort` (`newest`, `price_asc`, `price_desc`), `page`, `per_page` (max 50) |
| GET | `/listings/{slug}` | — |

Example: `GET /listings?industry=technology&city=Hyderabad&min_price=10000000`

Use `company_type` to filter by the seller's approved legal form, such as `llp` or `pvt-ltd`.

Use `featured=1` to return only published listings selected for dashboard placement.

## Seller

Requires a bearer token. Any member can use marketplace actions; company and listing updates remain restricted to their owner. Another account's record returns 403.

### Registry CIN and listing setup

| Method | Path | Body | Notes |
| --- | --- | --- | --- |
| GET | `/registry-submissions` | — | Own Registry CIN submissions and latest setup review status |
| POST | `/registry-submissions` | Company type, name, optional CIN, director contact/email, location | Creates a `PENDING` Registry submission |
| GET | `/registry-submissions/{id}/setup-form` | — | Owner only; available after Registry approval |
| POST | `/registry-submissions/{id}/setup-submissions` | `form_id`, `answers` JSON object, optional multipart `files[field_key]` / `files[field_key][]` | Owner only; image fields accept JPG, PNG, or WebP up to 5 MB; document fields accept PDF, office documents, CSV, text, or images up to 10 MB (max 10 files per field) |

Admins create setup forms in Filament at `/admin` → **Setup Form Builder**, selecting a company type for each form. They can select published dashboard listings at `/admin/listings` using **Show on dashboard**. The currently supported company types are LLP, Pvt Ltd, OPC, Section 8 Company, Nidhi Company, and Producer Company. Each type can have one active form; an approved Registry submission receives only the active form matching its type. Database seeding provides an active LLP setup form with the company, seller, financial, compliance, sale, and document fields; other types need to be configured by an admin. The builder supports text, paragraph, number, email, website, date, choice, catalog selector, image, and document fields, with optional section headings. Admins can choose required fields and whether each answer is buyer-visible; uploaded documents are always kept out of public listing details and stored privately for staff review. A form version with submissions is locked; create a new version to change the schema. Setup submissions remain `PENDING` until an admin approves or rejects them. Approval creates and publishes the listing; rejection includes an admin note and allows the seller to submit updated details.

| Method | Path | Body | Notes |
| --- | --- | --- | --- |
| GET | `/seller/companies` | — | Own companies, including the private legal name |
| POST | `/seller/companies` | `company_name`, `public_name`, `industry_id`, `category_id`, `business_type`, optional `location_id`, `description`, `employee_count`, `financials` | 201 |
| PUT | `/seller/companies/{company}` | Any company field | Owner only |
| GET | `/seller/listings` | — | Paginated own listings |
| POST | `/seller/listings` | `company_id`, `title`, `short_description`, optional price ranges, `visibility`, `listing_type` | Creates a `DRAFT` |
| GET | `/seller/listings/{id}` | — | Owner only |
| PUT | `/seller/listings/{id}` | Listing fields except `company_id` | Draft or rejected only |
| DELETE | `/seller/listings/{id}` | — | Draft or rejected only |
| POST | `/seller/listings/{id}/submit` | — | Moves draft or rejected to `UNDER_REVIEW` when title, summary, and asking price exist |
| POST | `/seller/listings/{id}/media` | multipart `file` | jpg, jpeg, png, or webp, max 8 MB. Stored on the configured media disk |
| GET | `/seller/interests` | — | Interests on own listings |
| PATCH | `/seller/interests/{id}` | `status`: `viewed`, `accepted`, or `rejected` | Own listing only |
| GET | `/seller/inquiries` | — | Inquiries on own listings. Does not expose the buyer's email or phone |

`financials.value_mode` is `exact`, `range`, or `private`. Exact figures stay off the public listing resource.

## Buyer

Requires a bearer token. Any member can favorite or contact only a listing that is visible to them. Saving or expressing interest twice returns 409.

| Method | Path | Body | Success |
| --- | --- | --- | --- |
| GET | `/buyer/favorites` | — | Saved listings |
| POST | `/buyer/favorites/{listing}` | — | 201 |
| DELETE | `/buyer/favorites/{listing}` | — | 200 |
| GET | `/buyer/interests` | — | Own interests and status |
| GET | `/buyer/inquiries` | — | Own inquiries with listing details |
| POST | `/buyer/listings/{listing}/interest` | optional `message` | 201, status `PENDING` |
| PATCH | `/buyer/interests/{interest}/withdraw` | — | Status `WITHDRAWN` |
| POST | `/buyer/listings/{listing}/inquiry` | `subject`, `message` | 201 |
| GET | `/conversations` | — | Conversations where the member is a buyer or seller |
| POST | `/conversations` | `listing_id` | Creates a conversation (201) or returns the existing one (200) |
| GET | `/conversations/{id}/messages` | — | Participant only; marks received messages as read |
| POST | `/conversations/{id}/messages` | `body` (max 5,000 characters) | Participant only; 201 |
| GET | `/buyer/listings/{slug}/payment-summary` | — | Asking price, paid total, remaining balance, and active installment |
| POST | `/buyer/listings/{slug}/razorpay-order` | `percentage`: `10`, `25`, `50`, `75`, `100`, or `remaining` | Creates or resumes a 15-minute Razorpay order; amount is calculated by the server |
| POST | `/buyer/razorpay/verify` | `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature` | Verifies the signature and provider payment status before recording payment |

Conversations are unique per buyer and listing. The seller and buyer can both read and reply; other members receive 403. The mobile app refreshes an open conversation periodically.

Razorpay credentials are configured only in Filament at `/admin` → **Payments** → **Razorpay**. Start with test keys; the Key Secret is encrypted at rest and is never returned by the API. Enable checkout only after both keys are saved. Live mode processes real payments. Payments are collected by the LinksBridge Razorpay merchant account; company ownership transfer is a separate process and this integration is not escrow.

Installment percentages apply to the full asking price. A `remaining` selection pays the exact unpaid balance, and the server rejects an installment that would exceed it. After the first verified installment, the listing becomes `UNDER_OFFER`, is hidden from other buyers, and remains visible to the reserving buyer to continue payment. Filament administrators can review installment amounts, buyer details, cumulative paid amount, remaining balance, and Razorpay payment references under **Payments**.

## Admin

Requires bearer token and the server-managed `admin` or `super_admin` staff role. Members receive 403. Unauthenticated requests receive 401.

| Method | Path | Query |
| --- | --- | --- |
| GET | `/admin/listings` | optional `status`, for example `under_review` |
| GET | `/admin/registry-submissions` | optional `status` |
| PATCH | `/admin/registry-submissions/{id}` | `status`: `approved` or `rejected`; optional `admin_note` |
| GET | `/admin/company-setup-submissions` | optional `status` |
| PATCH | `/admin/company-setup-submissions/{id}` | `status`: `approved` or `rejected`; a rejection requires `admin_note` |

The Registry and setup approvals are separate gates. The setup approval creates the public listing; older manually created listings still use the existing listing review flow.

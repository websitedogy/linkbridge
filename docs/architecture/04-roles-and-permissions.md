# 4. Roles and permissions

Authorization is enforced in Laravel Policies and, for admin screens, Filament authorization. Public members have no assigned role; resource ownership and staff permissions govern access.

## Roles

| Account | Who | Access rule |
| --- | --- | --- |
| Member | Marketplace customer | No buyer/seller role; can browse, enquire, and create listings. |
| `admin` | Operations staff | Server-managed staff role for protected operations. |
| `super_admin` | Platform owner | Server-managed staff role; manages admins and settings. |

Public members use one shared account and navigation on web and mobile. Registration never assigns a role. Staff accounts are created only by `super_admin`; clients cannot grant staff access.

Registry CIN submissions are owner-scoped and start as `pending`. Admin approval unlocks the active setup form matching the submission's company type; the seller's completed setup then requires a second admin review before the listing is published. Only setup answers explicitly marked buyer-visible are returned with the public listing.

`user.status = suspended` denies every authenticated action except logout and reading the suspension message.

Email must be verified before creating a company, listing, interest, inquiry, or NDA. Phone verification is required before seller submission of a listing for review.

## Permission keys

Format: `{area}.{action}`.

### Marketplace

| Key | member | admin | super_admin |
| --- | --- | --- | --- |
| listings.public.view | yes (guest too) | yes | yes |
| listings.registered.view | yes | yes | yes |
| listings.confidential.view | NDA active only | yes | yes |
| listings.create | yes | no | no |
| listings.update | own draft, rejected, or verification_required | no | no |
| listings.submit | own | no | no |
| listings.pause | own published | yes | yes |
| listings.review | no | yes | yes |
| favorites.manage | yes | no | no |
| interests.create | yes | no | no |
| interests.decide | own listings | yes | yes |
| inquiries.create | yes | no | no |
| messages.participate | participant | read for moderation | read |
| documents.upload | own listing | no | no |
| documents.download | by access level | yes | yes |
| nda.request | yes | no | no |
| nda.decide | own listing | no | no |
| nda.sign | party to the request | no | no |
| verification.submit | own buyer/seller and company files | no | no |
| verification.decide | no | yes | yes |
| users.suspend | no | yes | yes |
| admins.manage | no | no | yes |
| settings.manage | no | no | yes |
| payments.manage | no | yes | yes |
| audit.view | no | yes | yes |

Listing and company updates apply only to resources owned by the caller. A member cannot express interest in their own listing.

## Policy map

| Model | Methods |
| --- | --- |
| Listing | `viewPublic`, `viewRegistered`, `viewConfidential`, `create`, `update`, `submit`, `pause`, `review` |
| ListingDocument | `view`, `download`, `upload`, `delete` |
| BuyerInterest | `create`, `view`, `decide` |
| Inquiry / Conversation / Message | `view`, `create`, `reply` |
| NdaRequest | `request`, `view`, `approve`, `reject`, `sign` |
| VerificationRequest | `submit`, `view`, `decide` |
| User | `suspend`, `assignStaffRole` |

`viewConfidential` is true when any of these hold:

- caller owns the listing
- caller is `admin` or `super_admin`
- an `nda_requests` row exists for this listing and caller with status `active` and `expires_at` in the future

## Admin granularity

Filament shield (or an equivalent permission sync) maps the keys above onto admin navigation. `admin` can review listings, verification, users, interests, and audit logs. `admin` cannot create other admins, change payment provider keys, or edit system settings. `super_admin` can.

Admin document access is allowed and is written to `document_access_logs` and `audit_logs`.

## Field visibility matrix

| Field group | Guest | Member, no NDA | Member, active NDA | Member owner | Staff |
| --- | --- | --- | --- | --- | --- |
| Public listing card and summary | yes | yes | yes | yes | yes |
| Registered profile and exact registered financials | no | yes | yes | yes | yes |
| Confidential profile | no | no | yes | yes | yes |
| Public images | yes | yes | yes | yes | yes |
| Registered documents | no | yes | yes | yes | yes |
| Confidential documents | no | no | yes | yes | yes |
| Seller email and phone | no | no | no | self | yes |
| Buyer email and phone | no | self | self | no | yes |

Seller contact details stay hidden from members after an NDA. Communication stays inside conversations. Staff can see contact details for moderation and verification.

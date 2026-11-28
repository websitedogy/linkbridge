export type LegalSection = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type LegalPolicy = {
  title: string;
  description: string;
  intro: string;
  sections: LegalSection[];
};

export const legalPolicies = {
  privacy: {
    title: "Privacy Policy",
    description:
      "Learn what information Linkbridge collects, how it is used, and how to contact us about your data.",
    intro:
      "This policy applies to the Linkbridge website and mobile app. It explains how we handle personal information when you browse listings, create an account, contact another user, or use a transaction feature.",
    sections: [
      {
        title: "Who we are",
        paragraphs: [
          "Linkbridge operates the LinkBridge marketplace. For privacy questions or requests, contact taxlinkbridge@gmail.com. Our services are intended for users in India.",
        ],
      },
      {
        title: "Information we collect",
        paragraphs: [
          "We collect information you provide and information needed to operate the marketplace. The information depends on the features you use.",
        ],
        bullets: [
          "Account and profile details, such as your name, email address, mobile number, profile photo, and buyer or seller profile information.",
          "Business and listing details you submit, such as company name and type, CIN, listing descriptions, prices, photos, and contact details for company representatives.",
          "Location details when you choose to provide a location or grant your device/browser permission to detect it. You can enter a location manually instead.",
          "Transaction details such as listing, order and payment identifiers, payment status, and communications needed to support a transaction.",
          "Authentication information. Sign-in uses one-time codes sent to your email. The verification code expires after a short period.",
          "Basic technical and security records needed to keep the service reliable and prevent misuse.",
        ],
      },
      {
        title: "How we use information",
        paragraphs: [
          "We use information to create and secure accounts, provide marketplace features, show listings, connect buyers and sellers, process payment requests through the selected payment provider, respond to support requests, and meet legal obligations.",
          "We do not sell personal information. We do not currently use advertising or analytics trackers in the website or app.",
        ],
      },
      {
        title: "When information is shared",
        paragraphs: [
          "We share only information needed for the relevant service or transaction:",
        ],
        bullets: [
          "Listing information you publish may be visible to marketplace visitors and prospective buyers.",
          "Profile photos and seller profile details may be visible to other users when shown alongside a public listing.",
          "Information may be shared with the other party when needed to respond to an enquiry or complete a transaction. Avoid including private details in public listing fields.",
          "Razorpay processes payments when it is offered at checkout. Linkbridge receives transaction identifiers and payment status; payment credentials are handled by the payment provider.",
          "We use service providers for hosting, email delivery, storage, and security, and may disclose information when required by law or to protect users and the service.",
        ],
      },
      {
        title: "Cookies and device storage",
        paragraphs: [
          "The website uses an essential authentication cookie to keep you signed in. The mobile app stores an authentication token on your device for the same purpose. See our Cookie Policy for details.",
        ],
      },
      {
        title: "How long we keep information",
        paragraphs: [
          "We keep information for as long as needed to provide the service, administer transactions, resolve disputes, protect the marketplace, and meet legal or accounting requirements. Retention periods depend on the type of record and applicable law.",
        ],
      },
      {
        title: "Your choices and requests",
        paragraphs: [
          "You can update profile details in the service where those controls are available. You may also ask us to access, correct, or delete personal information, or raise a privacy concern, by emailing taxlinkbridge@gmail.com. See Account Deletion for the request steps. We may need to verify your identity and may retain records that the law requires us to keep.",
        ],
      },
      {
        title: "Children",
        paragraphs: [
          "The marketplace is not intended for anyone who is not legally able to enter a binding agreement. We do not knowingly seek personal information from children.",
        ],
      },
      {
        title: "Security and changes",
        paragraphs: [
          "We use reasonable safeguards to protect information, but no online service can guarantee absolute security. We may update this policy when the service or applicable requirements change. The effective date at the top of this page shows when the current version took effect.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    description:
      "Read the terms for using the Linkbridge website and mobile marketplace.",
    intro:
      "These terms apply when you access or use Linkbridge. By using the service, you agree to follow these terms and applicable Indian law.",
    sections: [
      {
        title: "Eligibility and accounts",
        paragraphs: [
          "You must be legally capable of entering a binding agreement to use the marketplace. Keep your account details accurate, protect your sign-in access, and tell us if you suspect unauthorised use.",
        ],
      },
      {
        title: "Marketplace role",
        paragraphs: [
          "Linkbridge provides tools for buyers and sellers to discover listings and communicate. Unless a transaction screen expressly says otherwise, Linkbridge is not the seller, buyer, broker, legal adviser, or transfer agent for a transaction between users.",
          "A listing, verification badge, or profile does not guarantee a user's identity, authority, financial condition, or the accuracy of every claim. Carry out your own due diligence before paying or signing an agreement.",
        ],
      },
      {
        title: "Listings and user content",
        paragraphs: [
          "You are responsible for the information, images, documents, and contact details you submit. You must have the right to share them and must not submit misleading, unlawful, confidential, or infringing material.",
          "You give Linkbridge permission to host, display, and use your submitted content as needed to operate and promote the marketplace. You can ask us to review or remove content by contacting support, subject to transaction and legal record requirements.",
        ],
      },
      {
        title: "Payments",
        paragraphs: [
          "Where payment is available, the amount, payment provider, and transaction conditions are shown at checkout. Razorpay may process the payment under its own terms and privacy practices.",
          "Do not assume that funds are held in escrow or that a payment guarantees completion of a sale unless that protection is expressly shown for your transaction. Ownership transfers, corporate filings, and other legal steps may require separate agreements and professional advice.",
        ],
      },
      {
        title: "Cancellations, delivery, and disputes",
        paragraphs: [
          "Cancellation and refund requests are handled under the Refund and Cancellation Policy, the transaction terms shown to you, and applicable law. Buyers and sellers are responsible for agreeing on delivery, inspection, title transfer, and other transaction details unless a specific Linkbridge feature says otherwise.",
        ],
      },
      {
        title: "Acceptable use",
        paragraphs: [
          "Do not misuse the service, interfere with its security, impersonate another person, scrape or harvest personal information, post fraudulent listings, or use the marketplace for unlawful activity. We may restrict access when necessary to protect users, investigate misuse, or comply with law.",
        ],
      },
      {
        title: "Availability and liability",
        paragraphs: [
          "We work to keep the service available and accurate, but features may change or be unavailable. To the extent permitted by law, Linkbridge is not responsible for losses arising from user-to-user transactions, inaccurate user-submitted content, third-party services, or interruptions outside our reasonable control. Nothing in these terms removes rights that cannot legally be excluded.",
        ],
      },
      {
        title: "Governing law and contact",
        paragraphs: [
          "These terms are governed by the laws of India. Subject to rights that cannot be restricted by law, disputes may be brought before the competent courts in Telangana. Contact taxlinkbridge@gmail.com with questions about these terms.",
        ],
      },
    ],
  },
  cookies: {
    title: "Cookie Policy",
    description:
      "Details about essential cookies used by the Linkbridge website and how to manage them.",
    intro:
      "Linkbridge uses a small number of technologies needed to sign in and protect the service. We do not currently use advertising or analytics cookies.",
    sections: [
      {
        title: "What cookies do",
        paragraphs: [
          "Cookies are small values stored by a website in your browser. They can keep an account signed in, remember settings, or support a third-party feature.",
        ],
      },
      {
        title: "Essential sign-in cookie",
        paragraphs: [
          "When you sign in on the website, Linkbridge uses an authentication cookie named linksbridge_token. It is marked HttpOnly and SameSite=Lax, is Secure in production, and is configured to expire after seven days. It carries the sign-in token and is required for authenticated pages.",
        ],
      },
      {
        title: "Third-party payment cookies",
        paragraphs: [
          "If you choose to pay through Razorpay Checkout, Razorpay may use cookies or similar technologies on its payment pages for payment processing, security, and fraud prevention. Those technologies are governed by Razorpay's own policies.",
        ],
      },
      {
        title: "Managing cookies",
        paragraphs: [
          "You can remove or block cookies in your browser settings. Blocking the sign-in cookie will prevent account features from working until you allow it again. The mobile app uses device storage for its sign-in token rather than the website cookie.",
        ],
      },
      {
        title: "Questions",
        paragraphs: [
          "For questions about cookies or privacy, email taxlinkbridge@gmail.com.",
        ],
      },
    ],
  },
  refunds: {
    title: "Refund and Cancellation Policy",
    description:
      "How to contact Linkbridge about a cancellation or refund for a marketplace payment.",
    intro:
      "This policy explains how to raise a cancellation or refund request for a payment made through Linkbridge. The specific terms shown before you confirm a transaction also apply.",
    sections: [
      {
        title: "Before you pay",
        paragraphs: [
          "Review the listing, seller information, amount, and transaction conditions before confirming payment. If you do not wish to proceed, do not submit the payment.",
        ],
      },
      {
        title: "Requesting cancellation or a refund",
        paragraphs: [
          "Email taxlinkbridge@gmail.com with the subject “Refund or cancellation request”. Include the email or mobile number on your account, the listing, the order or payment reference, and a short explanation. Do not send passwords, one-time codes, card numbers, CVV values, or UPI PINs.",
        ],
      },
      {
        title: "Review and eligibility",
        paragraphs: [
          "We review each request using the transaction status, the terms presented at checkout, the agreement between the buyer and seller, and applicable consumer-protection law. A request is not automatically approved because it has been submitted. Any fee that is non-refundable will be disclosed before you pay.",
        ],
      },
      {
        title: "Approved refunds",
        paragraphs: [
          "If a refund is approved, it will generally be requested through the original payment method or payment provider. The time for the funds to appear depends on the provider, bank, and payment method; Linkbridge cannot promise a fixed processing time.",
        ],
      },
      {
        title: "Transaction disputes",
        paragraphs: [
          "If a listing is materially different from what was agreed, contact us promptly with the order reference and relevant details. Do not assume that a payment is held in escrow or that a transaction can be reversed unless that protection is expressly shown for your purchase.",
        ],
      },
      {
        title: "Statutory rights",
        paragraphs: [
          "Nothing in this policy limits rights or remedies that cannot be excluded under applicable law. For help, contact taxlinkbridge@gmail.com.",
        ],
      },
    ],
  },
  shipping: {
    title: "Shipping and Delivery Policy",
    description:
      "How delivery, inspection, and business-transfer arrangements work for marketplace transactions.",
    intro:
      "Linkbridge is a marketplace. Delivery and transfer arrangements depend on the listing and the agreement between the buyer and seller.",
    sections: [
      {
        title: "Agree on delivery before purchase",
        paragraphs: [
          "Before paying, buyers and sellers should agree in writing on what is being transferred, the delivery or handover method, costs, timing, inspection, insurance, and who bears risk in transit. Check the listing and checkout details for any transaction-specific arrangements.",
        ],
      },
      {
        title: "Seller responsibilities",
        paragraphs: [
          "Unless a listing expressly says otherwise, the seller is responsible for accurately describing the item or business, preparing it for handover, and coordinating dispatch or transfer with the buyer. Sellers should provide realistic delivery information and promptly report changes.",
        ],
      },
      {
        title: "Buyer responsibilities",
        paragraphs: [
          "Buyers should provide correct delivery information, inspect the item or documents as agreed, and confirm receipt or raise an issue through the agreed channel. Do not share sensitive personal information in public listing fields.",
        ],
      },
      {
        title: "Business and company transfers",
        paragraphs: [
          "A company acquisition, share transfer, or other change in ownership may require separate contracts, due diligence, filings, and professional advice. Those steps are handled by the parties and their advisers unless a specific Linkbridge service expressly states otherwise.",
        ],
      },
      {
        title: "Delays or delivery issues",
        paragraphs: [
          "Delivery times, carrier availability, and transfer timelines vary by transaction. Contact the other party first and email taxlinkbridge@gmail.com if you need marketplace support. Linkbridge does not operate a carrier service or guarantee a delivery date.",
        ],
      },
    ],
  },
  deletion: {
    title: "Account and Data Deletion",
    description:
      "How to request deletion of a Linkbridge account and associated personal information.",
    intro:
      "You can ask Linkbridge to delete your account and personal information by contacting our support team. This page explains the request process and what may need to be retained.",
    sections: [
      {
        title: "Submit a request",
        paragraphs: [
          "Email taxlinkbridge@gmail.com with the subject “Account deletion request”. Send the request from the email address registered to your account, and include your name and registered mobile number so we can identify the account.",
          "Never include your password, one-time sign-in code, card details, or UPI PIN. If we need to verify that you own the account, we will contact you using the registered details.",
        ],
      },
      {
        title: "What happens next",
        paragraphs: [
          "We will review the request, verify account ownership, and explain any information that must be retained for an active transaction, dispute, fraud prevention, accounting, or legal compliance. Information that is no longer needed will be deleted or de-identified where reasonably possible.",
          "Deleting an account may affect access to listings, enquiries, and transaction history. Contact us before requesting deletion if you have an active purchase, sale, or dispute.",
        ],
      },
      {
        title: "Retention required by law",
        paragraphs: [
          "Some transaction, payment, tax, security, or dispute records may need to be retained for a period required by law or to establish and defend legal claims. Retained information will be limited to that purpose and handled under the Privacy Policy.",
        ],
      },
      {
        title: "Request deletion in the app",
        paragraphs: [
          "In the Linkbridge app, open Profile and choose “Request account deletion”. The app prepares an email to taxlinkbridge@gmail.com with your account details; review and send it to submit the request. This initiates a support request and does not immediately or automatically delete your account. You can also email us directly using the instructions above.",
        ],
      },
    ],
  },
} satisfies Record<string, LegalPolicy>;

export type LegalPolicyKey = keyof typeof legalPolicies;

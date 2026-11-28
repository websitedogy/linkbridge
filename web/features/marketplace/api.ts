import { apiRequest, authRequest } from "@/lib/api/client";
import type {
  Category,
  ChatConversation,
  ChatMessage,
  Company,
  CompanySetupForm,
  HomepageContent,
  Industry,
  Inquiry,
  Interest,
  Listing,
  Location,
  User,
} from "@/lib/types/marketplace";

export const marketplace = {
  me: (signal?: AbortSignal) =>
    authRequest<User>("me", undefined, { signal }).then(
      (response) => response.data,
    ),
  requestOtp: (email: string) =>
    authRequest<{ email: string }>("login", { email }).then(
      (response) => response.data,
    ),
  resendOtp: (email: string) =>
    authRequest<{ email: string }>("resend-otp", { email }).then(
      (response) => response.data,
    ),
  verifyOtp: (body: { email: string; otp: string }) =>
    authRequest<{ user: User }>("verify-otp", body).then(
      (response) => response.data.user,
    ),
  register: (body: { name: string; email: string; mobile: string }) =>
    authRequest<{ email: string }>("register", body).then(
      (response) => response.data,
    ),
  logout: () => authRequest<null>("logout"),
  updateProfile: (
    body: {
      name: string;
      email?: string;
      mobile?: string;
      current_password?: string;
      password?: string;
      password_confirmation?: string;
    },
    profileImage?: File,
  ) => {
    if (!profileImage) {
      return apiRequest<User>("/auth/profile", { method: "PUT", body }).then(
        (response) => response.data,
      );
    }

    const formData = new FormData();
    Object.entries(body).forEach(([key, value]) => {
      if (value !== undefined) formData.set(key, value);
    });
    formData.set("profile_image", profileImage);
    formData.set("_method", "PUT");

    return apiRequest<User>("/auth/profile", {
      method: "POST",
      formData,
    }).then((response) => response.data);
  },
  industries: () =>
    apiRequest<Industry[]>("/industries").then((response) => response.data),
  categories: () =>
    apiRequest<Category[]>("/categories").then((response) => response.data),
  locations: (type: string) =>
    apiRequest<Location[]>(`/locations?type=${type}`).then(
      (response) => response.data,
    ),
  homepage: () =>
    apiRequest<HomepageContent | null>("/homepage").then(
      (response) => response.data,
    ),
  companyTypes: () =>
    apiRequest<Array<{ name: string; type: string; form_title?: string | null; is_active?: boolean }>>(
      "/company-types",
    ).then((response) => response.data),
  listings: (query: string, signal?: AbortSignal) =>
    apiRequest<Listing[]>(`/listings${query}`, { signal }).then(
      (response) => response,
    ),
  listing: (slug: string, signal?: AbortSignal) =>
    apiRequest<Listing>(`/listings/${slug}`, { signal }).then(
      (response) => response.data,
    ),
  companies: () =>
    apiRequest<Company[]>("/seller/companies").then(
      (response) => response.data,
    ),
  createCompany: (body: Record<string, unknown>) =>
    apiRequest<Company>("/seller/companies", { method: "POST", body }).then(
      (response) => response.data,
    ),
  sellerListings: () => apiRequest<Listing[]>("/seller/listings"),
  sellerListing: (id: string, signal?: AbortSignal) =>
    apiRequest<Listing>(`/seller/listings/${id}`, { signal }).then(
      (response) => response.data,
    ),
  createListing: (body: Record<string, unknown>) =>
    apiRequest<Listing>("/seller/listings", { method: "POST", body }).then(
      (response) => response.data,
    ),
  updateListing: (id: string, body: Record<string, unknown>) =>
    apiRequest<Listing>(`/seller/listings/${id}`, { method: "PUT", body }).then(
      (response) => response.data,
    ),
  submitListing: (id: string) =>
    apiRequest<Listing>(`/seller/listings/${id}/submit`, {
      method: "POST",
    }).then((response) => response.data),
  uploadMedia: (id: string, file: File) => {
    const formData = new FormData();
    formData.set("file", file);
    return apiRequest<Listing>(`/seller/listings/${id}/media`, {
      method: "POST",
      formData,
    }).then((response) => response.data);
  },
  favorites: () =>
    apiRequest<Listing[]>("/buyer/favorites").then((response) => response.data),
  favorite: (id: string) =>
    apiRequest<null>(`/buyer/favorites/${id}`, { method: "POST" }),
  unfavorite: (id: string) =>
    apiRequest<null>(`/buyer/favorites/${id}`, { method: "DELETE" }),
  interests: () =>
    apiRequest<Interest[]>("/buyer/interests").then(
      (response) => response.data,
    ),
  inquiries: () =>
    apiRequest<Inquiry[]>("/buyer/inquiries").then((response) => response.data),
  expressInterest: (id: string, message: string) =>
    apiRequest<Interest>(`/buyer/listings/${id}/interest`, {
      method: "POST",
      body: { message },
    }).then((response) => response.data),
  sellerInterests: () =>
    apiRequest<Interest[]>("/seller/interests").then(
      (response) => response.data,
    ),
  updateInterest: (id: string, status: string) =>
    apiRequest<Interest>(`/seller/interests/${id}`, {
      method: "PATCH",
      body: { status },
    }).then((response) => response.data),
  inquire: (id: string, subject: string, message: string) =>
    apiRequest<Inquiry>(`/buyer/listings/${id}/inquiry`, {
      method: "POST",
      body: { subject, message },
    }),
  paymentSummary: (slug: string, signal?: AbortSignal) =>
    apiRequest<{
      total_amount_minor: number;
      paid_amount_minor: number;
      remaining_amount_minor: number;
      currency: string;
      status: "unpaid" | "partial" | "paid" | "unavailable";
      pending_payment: {
        amount_minor: number;
        percentage: number;
        expires_at: string;
      } | null;
      checkout_busy: boolean;
    }>(`/buyer/listings/${encodeURIComponent(slug)}/payment-summary`, {
      signal,
    }).then(
      (response) => response.data,
    ),
  createPaymentOrder: (slug: string, percentage: string) =>
    apiRequest<{
      purchase_id: string;
      key_id: string;
      order_id: string;
      amount: number;
      percentage: number;
      total_amount_minor: number;
      paid_amount_minor: number;
      remaining_amount_minor: number;
      currency: string;
      environment: "test" | "live";
    }>(`/buyer/listings/${encodeURIComponent(slug)}/razorpay-order`, {
      method: "POST",
      body: { percentage },
    }).then((response) => response.data),
  verifyPayment: (body: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => apiRequest<{
    purchase_id: string;
    status: string;
    purchase_status: "partial" | "paid";
    installment_percentage: number;
    installment_amount_minor: number;
    total_amount_minor: number;
    paid_amount_minor: number;
    remaining_amount_minor: number;
  }>("/buyer/razorpay/verify", {
      method: "POST",
      body,
    }).then((response) => response.data),
  sellerInquiries: () =>
    apiRequest<Inquiry[]>("/seller/inquiries").then(
      (response) => response.data,
    ),
  conversations: (signal?: AbortSignal) =>
    apiRequest<ChatConversation[]>("/conversations", { signal }).then(
      (response) => response.data,
    ),
  createConversation: (listingId: string) =>
    apiRequest<ChatConversation>("/conversations", {
      method: "POST",
      body: { listing_id: listingId },
    }).then((response) => response.data),
  conversationMessages: (conversationId: string, signal?: AbortSignal) =>
    apiRequest<ChatMessage[]>(
      `/conversations/${encodeURIComponent(conversationId)}/messages`,
      { signal },
    ).then((response) => response.data),
  sendConversationMessage: (conversationId: string, body: string) =>
    apiRequest<ChatMessage>(
      `/conversations/${encodeURIComponent(conversationId)}/messages`,
      { method: "POST", body: { body } },
    ).then((response) => response.data),
  registrySubmissions: () =>
    apiRequest<RegistrySubmission[]>("/registry-submissions").then(
      (response) => response.data,
    ),
  companySetupForm: (registrySubmissionId: string, signal?: AbortSignal) =>
    apiRequest<CompanySetupForm>(
      `/registry-submissions/${registrySubmissionId}/setup-form`,
      { signal },
    ).then((response) => response.data),
  submitCompanySetup: (registrySubmissionId: string, formData: FormData) =>
    apiRequest(
      `/registry-submissions/${registrySubmissionId}/setup-submissions`,
      {
        method: "POST",
        formData,
      },
    ),
  createRegistrySubmission: (body: RegistrySubmissionInput) =>
    apiRequest<RegistrySubmission>("/registry-submissions", {
      method: "POST",
      body,
    }).then((response) => response.data),
};

export type RegistrySubmission = {
  id: string;
  company_type: string;
  company_type_label: string;
  company_name: string;
  cin: string | null;
  director_contact: string;
  director_email: string;
  location: string;
  status: string;
  created_at: string;
  admin_note: string | null;
  setup_submission: {
    id: string;
    status: string;
    admin_note: string | null;
    listing_id: string | null;
    listing_slug: string | null;
  } | null;
};

export type RegistrySubmissionInput = {
  company_type: string;
  company_name: string;
  cin: string | null;
  director_contact: string;
  director_email: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
};

export type ApiMeta = {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
};

export type ApiSuccess<T> = {
  success: true;
  message: string;
  data: T;
  meta?: ApiMeta;
};

export type User = {
  id: string;
  name: string;
  email: string;
  mobile: string | null;
  status: string;
  email_verified_at: string | null;
  mobile_verified_at: string | null;
  profile?: {
    profile_image: string | null;
    profile_image_url: string | null;
  } | null;
};

export type Industry = { id: string; name: string; slug: string };
export type Category = {
  id: string;
  industry_id: string;
  name: string;
  slug: string;
};
export type Location = {
  id: string;
  parent_id: string | null;
  type: string;
  name: string;
  slug: string;
  country_code: string | null;
};

export type ListingCompany = {
  id: string | null;
  public_name: string | null;
  company_name?: string | null;
  slug: string | null;
  industry: string | null;
  industry_slug: string | null;
  category: string | null;
  category_slug: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  founded_year: number | null;
  employee_count: number | null;
  business_type: string | null;
  company_type: string | null;
  website?: string | null;
  description: string | null;
};

export type Listing = {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  description: string | null;
  asking_price: number | null;
  currency: string;
  revenue_min: number | null;
  revenue_max: number | null;
  profit_min: number | null;
  profit_max: number | null;
  employee_min: number | null;
  employee_max: number | null;
  listing_type: string | null;
  visibility: string;
  status: string | null;
  published_at: string | null;
  seller_profile_image_url?: string | null;
  custom_details: Array<{ key: string; label: string; value: unknown }>;
  company: ListingCompany;
  media?: ListingMedia[];
};

export type CompanySetupField = {
  key: string;
  label: string;
  type: string;
  required: boolean;
  visible_to_buyers: boolean;
  options: Record<string, string>;
  section?: string;
};

export type CompanySetupForm = {
  id: string;
  title: string;
  description: string | null;
  fields: CompanySetupField[];
};

export type HomepageContent = {
  title: string;
  paragraph: string;
  title_font_size: number;
  title_color: string;
  paragraph_color: string;
  image_url: string | null;
};

export type ListingMedia = {
  id: string;
  file_type: string;
  file_name: string;
  mime_type: string;
  file_size: number;
  sort_order: number;
  is_primary: boolean;
  url: string | null;
};

export type Company = {
  id: string;
  company_name: string;
  public_name: string;
  slug: string;
  industry_id: string;
  category_id: string;
  industry: string | null;
  category: string | null;
  location_id: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  employee_count: number | null;
  business_type: string | null;
  description: string | null;
  status: string;
  verification_status: string;
};

export type Interest = {
  id: string;
  listing_id: string;
  message: string | null;
  status: string;
  created_at: string;
  listing?: Listing;
  buyer?: { id: string; name: string };
};

export type Inquiry = {
  id: string;
  listing_id?: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
  listing?: Listing;
};

export type ChatConversation = {
  id: string;
  listing: {
    id: string | null;
    title: string | null;
    slug: string | null;
  };
  other_user: {
    name: string;
  };
  last_message: string | null;
  last_message_at: string | null;
  unread_count: number;
};

export type ChatMessage = {
  id: string;
  body: string;
  created_at: string;
  read_at: string | null;
  is_mine: boolean;
};

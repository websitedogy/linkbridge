abstract final class AppRoutes {
  static const String splash = 'splash';
  static const String splashPath = '/';

  static const String onboarding = 'onboarding';
  static const String onboardingPath = '/onboarding';

  static const String login = 'login';
  static const String loginPath = '/login';

  static const String createAccount = 'createAccount';
  static const String createAccountPath = '/create-account';

  static const String otp = 'otp';
  static const String otpPath = '/verify-otp';

  static const String home = 'home';
  static const String homePath = '/home';

  static const String search = 'search';
  static const String searchPath = '/search';

  static const String sellTab = 'sellTab';
  static const String sellTabPath = '/sell-tab';
  static const String companySetup = 'companySetup';
  static const String companySetupPath = 'setup/:id';

  static const String buy = 'buy';
  static const String buyPath = '/buy';
  static const String checkout = 'checkout';
  static const String checkoutPath = 'checkout/:slug';

  static const String saved = 'saved';
  static const String savedPath = '/saved';

  static const String interests = 'interests';
  static const String interestsPath = '/interests';

  static const String profile = 'profile';
  static const String profilePath = '/profile';

  static const String chatTab = 'chatTab';
  static const String chatTabPath = '/chats';
  static const String chatListingPicker = 'chatListingPicker';
  static const String chatListingPickerPath = '/chat/new';
  static const String chatConversation = 'chatConversation';
  static const String chatConversationPath = '/chat/:id';

  static const String editProfile = 'editProfile';
  static const String editProfilePath = '/edit-profile';

  static const String accountDeletionRequest = 'accountDeletionRequest';
  static const String accountDeletionRequestPath = 'account-deletion-request';

  static const String myAds = 'myAds';
  static const String myAdsPath = '/my-ads';

  static const String sell = 'sell';
  static const String sellPath = '/sell';

  static const String listing = 'listing';
  static const String listingPath = '/listing/:id';

  static const String companies = 'companies';
  static const String companiesPath = '/companies';
}

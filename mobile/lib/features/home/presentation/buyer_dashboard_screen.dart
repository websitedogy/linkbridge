import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';

import '../../../core/router/app_routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_shadows.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/theme/app_typography.dart';
import '../application/listings_controller.dart';
import '../data/buyer_mock.dart';
import 'location_picker_screen.dart';

class BuyerDashboardScreen extends ConsumerStatefulWidget {
  const BuyerDashboardScreen({super.key});

  @override
  ConsumerState<BuyerDashboardScreen> createState() =>
      _BuyerDashboardScreenState();
}

class _BuyerDashboardScreenState extends ConsumerState<BuyerDashboardScreen> {
  final _hero = PageController();
  var _heroPage = 0;
  var _selectedLocation = 'All in India';

  static const _slides = [
    (
      kicker: 'BUSINESSES FOR SALE',
      title: 'Companies for sale',
      subtitle: 'Browse LLP, Pvt Ltd, OPC and more in one marketplace.',
    ),
    (
      kicker: 'VERIFIED LISTINGS',
      title: 'Serious buyers, ready sellers',
      subtitle: 'Compare price, revenue, and location before you enquire.',
    ),
    (
      kicker: 'ONE MARKETPLACE',
      title: 'Sell your company',
      subtitle: 'Post company details and reach buyers on the same feed.',
    ),
  ];

  @override
  void dispose() {
    _hero.dispose();
    super.dispose();
  }

  void _openBuy() => context.goNamed(AppRoutes.buy);

  Future<void> _openLocationPicker() async {
    final location = await Navigator.of(context, rootNavigator: true)
        .push<String>(
          MaterialPageRoute<String>(
            builder: (_) => const LocationPickerScreen(),
          ),
        );
    if (location != null && mounted) {
      setState(() => _selectedLocation = location);
    }
  }

  @override
  Widget build(BuildContext context) {
    final listings = ref.watch(listingsProvider);
    final liveListings = ref.watch(liveListingsProvider);

    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: const SystemUiOverlayStyle(
        statusBarColor: Color(0xFF153C83),
        statusBarIconBrightness: Brightness.light,
        statusBarBrightness: Brightness.dark,
      ),
      child: Scaffold(
        backgroundColor: const Color(0xFFF7F8F6),
        body: SafeArea(
          top: false,
          child: ListView(
            padding: EdgeInsets.zero,
            children: [
              ColoredBox(
                color: const Color(0xFF153C83),
                child: SafeArea(
                  bottom: false,
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(
                      AppSpacing.screen,
                      AppSpacing.xs,
                      AppSpacing.screen,
                      AppSpacing.md,
                    ),
                    child: Column(
                      children: [
                        _DashboardHeroHeader(
                          location: _selectedLocation,
                          onTapLocation: _openLocationPicker,
                          onTapProfile: () =>
                              context.goNamed(AppRoutes.profile),
                        ),
                        const SizedBox(height: AppSpacing.md),
                        SizedBox(
                          height: 142,
                          child: PageView.builder(
                            controller: _hero,
                            itemCount: _slides.length,
                            onPageChanged: (index) =>
                                setState(() => _heroPage = index),
                            itemBuilder: (context, index) =>
                                _HeroSlide(slide: _slides[index]),
                          ),
                        ),
                        const SizedBox(height: AppSpacing.sm),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            for (var i = 0; i < _slides.length; i++)
                              AnimatedContainer(
                                duration: const Duration(milliseconds: 200),
                                width: i == _heroPage ? 16 : 6,
                                height: 6,
                                margin: const EdgeInsets.symmetric(
                                  horizontal: 3,
                                ),
                                decoration: BoxDecoration(
                                  color: i == _heroPage
                                      ? Colors.white
                                      : Colors.white.withValues(alpha: 0.45),
                                  borderRadius: BorderRadius.circular(99),
                                ),
                              ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(
                  AppSpacing.screen,
                  AppSpacing.md,
                  AppSpacing.screen,
                  AppSpacing.lg,
                ),
                child: Column(
                  children: [
                    _SectionTitle(
                      title: 'Company types',
                      onViewAll: () => _openBuy(),
                    ),
                    const SizedBox(height: 4),
                    GridView.builder(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      itemCount: BuyerMock.companyTypes.length,
                      gridDelegate:
                          const SliverGridDelegateWithFixedCrossAxisCount(
                            crossAxisCount: 2,
                            mainAxisSpacing: 12,
                            crossAxisSpacing: 12,
                            childAspectRatio: 2.15,
                          ),
                      itemBuilder: (context, index) {
                        final type = BuyerMock.companyTypes[index];
                        final count = listings
                            .where((listing) => listing.companyType == type.id)
                            .length;
                        return _TypeTile(
                          label: type.id == 'section-8'
                              ? 'Section 8'
                              : type.label,
                          count: count,
                          icon: type.icon,
                          color: type.color,
                          background: type.background,
                          onTap: () => context.pushNamed(
                            AppRoutes.companies,
                            queryParameters: {'type': type.id},
                          ),
                        );
                      },
                    ),
                    const SizedBox(height: AppSpacing.lg),
                    liveListings.when(
                      data: (items) => _CompanySections(
                        items: items,
                        onViewAll: _openBuy,
                        onOpen: (listing) => context.pushNamed(
                          AppRoutes.listing,
                          pathParameters: {'id': listing.slug ?? listing.id},
                        ),
                      ),
                      loading: () => const Padding(
                        padding: EdgeInsets.symmetric(vertical: AppSpacing.lg),
                        child: Center(
                          child: CircularProgressIndicator(strokeWidth: 2),
                        ),
                      ),
                      error: (_, _) => _CompaniesLoadError(
                        onRetry: () => ref.invalidate(liveListingsProvider),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _CompanySections extends StatelessWidget {
  const _CompanySections({
    required this.items,
    required this.onViewAll,
    required this.onOpen,
  });

  final List<BuyerListing> items;
  final VoidCallback onViewAll;
  final ValueChanged<BuyerListing> onOpen;

  @override
  Widget build(BuildContext context) {
    final featured = items.take(2).toList();
    final recent = items.skip(2).toList();

    return Column(
      children: [
        _SectionTitle(title: 'Featured Companies', onViewAll: onViewAll),
        const SizedBox(height: AppSpacing.sm),
        if (featured.isEmpty)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: AppSpacing.md),
            child: Text(
              'No companies are listed for sale yet.',
              style: AppTypography.bodySmall(),
            ),
          )
        else
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              for (var index = 0; index < featured.length; index++) ...[
                if (index > 0) const SizedBox(width: 12),
                Expanded(
                  child: _FeaturedCard(
                    listing: featured[index],
                    onOpen: () => onOpen(featured[index]),
                  ),
                ),
              ],
            ],
          ),
        if (recent.isNotEmpty) ...[
          const SizedBox(height: AppSpacing.lg),
          _SectionTitle(title: 'Recently Added', onViewAll: onViewAll),
          const SizedBox(height: AppSpacing.sm),
          SizedBox(
            height: 168,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: recent.length,
              separatorBuilder: (_, _) => const SizedBox(width: 12),
              itemBuilder: (context, index) => _RecentCard(
                listing: recent[index],
                onOpen: () => onOpen(recent[index]),
              ),
            ),
          ),
        ],
      ],
    );
  }
}

class _CompaniesLoadError extends StatelessWidget {
  const _CompaniesLoadError({required this.onRetry});

  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: Text(
            'Could not load companies. Check your connection and try again.',
            style: AppTypography.caption(),
          ),
        ),
        TextButton(onPressed: onRetry, child: const Text('Retry')),
      ],
    );
  }
}

class _DashboardHeroHeader extends StatelessWidget {
  const _DashboardHeroHeader({
    required this.location,
    required this.onTapLocation,
    required this.onTapProfile,
  });

  final String location;
  final VoidCallback onTapLocation;
  final VoidCallback onTapProfile;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        IconButton(
          tooltip: 'Profile',
          onPressed: onTapProfile,
          style: IconButton.styleFrom(
            foregroundColor: Colors.white,
            backgroundColor: Colors.white.withValues(alpha: 0.14),
            minimumSize: const Size(40, 40),
          ),
          icon: const Icon(Icons.person_outline),
        ),
        const SizedBox(width: AppSpacing.xs),
        const Spacer(),
        InkWell(
          borderRadius: BorderRadius.circular(8),
          onTap: onTapLocation,
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 2),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(
                  Icons.location_on_outlined,
                  size: 20,
                  color: Colors.white,
                ),
                const SizedBox(width: 7),
                ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 180),
                  child: Text(
                    location,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: AppTypography.caption(
                      color: Colors.white,
                    ).copyWith(fontWeight: FontWeight.w700),
                  ),
                ),
                const SizedBox(width: 3),
                const Icon(
                  Icons.keyboard_arrow_down,
                  size: 18,
                  color: Colors.white,
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _HeroSlide extends StatelessWidget {
  const _HeroSlide({required this.slide});

  final ({String kicker, String title, String subtitle}) slide;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 2),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(
            slide.kicker,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: AppTypography.captionSmall(
              color: Colors.white.withValues(alpha: 0.78),
            ).copyWith(letterSpacing: 0.7, fontWeight: FontWeight.w700),
          ),
          const SizedBox(height: 6),
          Text(
            slide.title,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: AppTypography.title(color: Colors.white),
          ),
          const SizedBox(height: 6),
          Text(
            slide.subtitle,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: AppTypography.caption(
              color: Colors.white.withValues(alpha: 0.92),
            ),
          ),
        ],
      ),
    );
  }
}

class _SectionTitle extends StatelessWidget {
  const _SectionTitle({required this.title, required this.onViewAll});

  final String title;
  final VoidCallback onViewAll;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: Text(
            title,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: AppTypography.section(),
          ),
        ),
        TextButton(
          onPressed: onViewAll,
          style: TextButton.styleFrom(
            foregroundColor: AppColors.accent,
            visualDensity: VisualDensity.compact,
            textStyle: AppTypography.caption(
              color: AppColors.accent,
            ).copyWith(fontWeight: FontWeight.w600),
          ),
          child: const Text('View All'),
        ),
      ],
    );
  }
}

class _TypeTile extends StatelessWidget {
  const _TypeTile({
    required this.label,
    required this.count,
    required this.icon,
    required this.color,
    required this.background,
    required this.onTap,
  });

  final String label;
  final int count;
  final IconData icon;
  final Color color;
  final Color background;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final selling = count == 1 ? '1 for sale' : '$count for sale';
    return Material(
      color: AppColors.background,
      elevation: 0,
      shadowColor: Colors.transparent,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: InkWell(
        borderRadius: BorderRadius.circular(16),
        onTap: onTap,
        child: Ink(
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(16),
            boxShadow: AppShadows.soft,
          ),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
            child: Row(
              children: [
                Container(
                  width: 40,
                  height: 40,
                  decoration: BoxDecoration(
                    color: background,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(icon, color: color, size: 20),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        label,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: AppTypography.caption(
                          color: AppColors.textPrimary,
                        ).copyWith(fontWeight: FontWeight.w700),
                      ),
                      Text(
                        selling,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: AppTypography.captionSmall(),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _FeaturedCard extends StatelessWidget {
  const _FeaturedCard({required this.listing, required this.onOpen});

  final BuyerListing listing;
  final VoidCallback onOpen;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.white,
      borderRadius: BorderRadius.circular(16),
      child: InkWell(
        borderRadius: BorderRadius.circular(16),
        onTap: onOpen,
        child: Ink(
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(16),
            boxShadow: AppShadows.soft,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              ClipRRect(
                borderRadius: const BorderRadius.vertical(
                  top: Radius.circular(16),
                ),
                child: SizedBox(
                  height: 108,
                  width: double.infinity,
                  child: _ListingImage(url: listing.imageUrl),
                ),
              ),
              _CompanyCardDetails(listing: listing, compact: false),
            ],
          ),
        ),
      ),
    );
  }
}

class _RecentCard extends StatelessWidget {
  const _RecentCard({required this.listing, required this.onOpen});

  final BuyerListing listing;
  final VoidCallback onOpen;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 148,
      child: Material(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        child: InkWell(
          borderRadius: BorderRadius.circular(16),
          onTap: onOpen,
          child: Ink(
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(16),
              boxShadow: AppShadows.soft,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                ClipRRect(
                  borderRadius: const BorderRadius.vertical(
                    top: Radius.circular(16),
                  ),
                  child: SizedBox(
                    height: 84,
                    width: double.infinity,
                    child: _ListingImage(url: listing.imageUrl),
                  ),
                ),
                _CompanyCardDetails(listing: listing, compact: true),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _CompanyCardDetails extends StatelessWidget {
  const _CompanyCardDetails({required this.listing, required this.compact});

  final BuyerListing listing;
  final bool compact;

  @override
  Widget build(BuildContext context) {
    final padding = compact
        ? const EdgeInsets.fromLTRB(8, 8, 8, 8)
        : const EdgeInsets.fromLTRB(10, 10, 10, 12);

    return Padding(
      padding: padding,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            listing.title,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: AppTypography.caption(
              color: AppColors.textPrimary,
            ).copyWith(fontWeight: FontWeight.w700, height: 1.25),
          ),
          const SizedBox(height: 4),
          Row(
            children: [
              const Icon(
                Icons.location_on_outlined,
                size: 13,
                color: AppColors.textSecondary,
              ),
              const SizedBox(width: 3),
              Expanded(
                child: Text(
                  listing.location,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: AppTypography.captionSmall(),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _ListingImage extends StatelessWidget {
  const _ListingImage({required this.url});

  final String url;

  @override
  Widget build(BuildContext context) {
    if (url.trim().isEmpty) {
      return const ColoredBox(
        color: AppColors.surface,
        child: Center(
          child: Icon(
            Icons.apartment_outlined,
            color: AppColors.textSecondary,
            size: 32,
          ),
        ),
      );
    }

    return CachedNetworkImage(
      imageUrl: url,
      fit: BoxFit.cover,
      placeholder: (_, _) => const ColoredBox(color: AppColors.surface),
      errorWidget: (_, _, _) => const ColoredBox(
        color: AppColors.surface,
        child: Center(
          child: Icon(
            Icons.apartment_outlined,
            color: AppColors.textSecondary,
            size: 32,
          ),
        ),
      ),
    );
  }
}

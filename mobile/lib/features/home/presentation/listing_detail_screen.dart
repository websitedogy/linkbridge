import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/router/app_routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/theme/app_typography.dart';
import '../../../shared/widgets/primary_button.dart';
import '../application/listings_controller.dart';
import '../data/buyer_mock.dart';

class ListingDetailScreen extends ConsumerWidget {
  const ListingDetailScreen({super.key, required this.id});

  final String id;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final localListing = ref.watch(
      listingsProvider.select((items) {
        for (final item in items) {
          if (item.id == id) return item;
        }
        return null;
      }),
    );
    final remoteListing = localListing == null
        ? ref.watch(liveListingProvider(id))
        : null;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Company'),
        leading: IconButton(
          tooltip: 'Back',
          onPressed: () {
            if (context.canPop()) {
              context.pop();
              return;
            }
            context.goNamed(AppRoutes.home);
          },
          icon: const Icon(Icons.arrow_back),
        ),
      ),
      body: localListing != null
          ? _Detail(listing: localListing)
          : remoteListing!.when(
              data: (listing) => _Detail(listing: listing),
              loading: () => const Center(
                child: CircularProgressIndicator(strokeWidth: 2),
              ),
              error: (_, _) => Center(
                child: Padding(
                  padding: const EdgeInsets.all(AppSpacing.lg),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        'Could not load this company. Check your connection and try again.',
                        textAlign: TextAlign.center,
                        style: AppTypography.bodySmall(),
                      ),
                      TextButton(
                        onPressed: () =>
                            ref.invalidate(liveListingProvider(id)),
                        child: const Text('Retry'),
                      ),
                    ],
                  ),
                ),
              ),
            ),
    );
  }
}

class _Detail extends StatelessWidget {
  const _Detail({required this.listing});

  final BuyerListing listing;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Expanded(
          child: ListView(
            padding: const EdgeInsets.fromLTRB(
              AppSpacing.screen,
              0,
              AppSpacing.screen,
              AppSpacing.lg,
            ),
            children: [
              ClipRRect(
                borderRadius: BorderRadius.circular(AppRadius.card),
                child: AspectRatio(
                  aspectRatio: 16 / 9,
                  child: listing.imageUrl.trim().isEmpty
                      ? const ColoredBox(
                          color: AppColors.surface,
                          child: Center(
                            child: Icon(
                              Icons.apartment_outlined,
                              color: AppColors.textSecondary,
                              size: 36,
                            ),
                          ),
                        )
                      : CachedNetworkImage(
                          imageUrl: listing.imageUrl,
                          fit: BoxFit.cover,
                          placeholder: (_, _) =>
                              const ColoredBox(color: AppColors.surface),
                          errorWidget: (_, _, _) =>
                              const ColoredBox(color: AppColors.surface),
                        ),
                ),
              ),
              for (final imageUrl in listing.imageUrls)
                if (imageUrl != listing.imageUrl) ...[
                  const SizedBox(height: AppSpacing.sm),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(AppRadius.card),
                    child: AspectRatio(
                      aspectRatio: 16 / 9,
                      child: CachedNetworkImage(
                        imageUrl: imageUrl,
                        fit: BoxFit.cover,
                        placeholder: (_, _) =>
                            const ColoredBox(color: AppColors.surface),
                        errorWidget: (_, _, _) =>
                            const ColoredBox(color: AppColors.surface),
                      ),
                    ),
                  ),
                ],
              const SizedBox(height: AppSpacing.md),
              Text(listing.title, style: AppTypography.title()),
              const SizedBox(height: AppSpacing.xxs),
              Text(
                listing.askingPrice,
                style: AppTypography.section(color: AppColors.primary),
              ),
              const SizedBox(height: AppSpacing.xs),
              Row(
                children: [
                  const Icon(
                    Icons.location_on_outlined,
                    size: 16,
                    color: AppColors.textSecondary,
                  ),
                  const SizedBox(width: 4),
                  Expanded(
                    child: Text(
                      listing.location,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: AppTypography.bodySmall(),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: AppSpacing.sm),
              Wrap(
                spacing: 6,
                runSpacing: 6,
                children: [
                  for (final tag in listing.tags)
                    Chip(
                      label: Text(
                        tag,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      visualDensity: VisualDensity.compact,
                      backgroundColor: AppColors.surface,
                      side: BorderSide.none,
                    ),
                ],
              ),
              const SizedBox(height: AppSpacing.md),
              Text('About this company', style: AppTypography.section()),
              const SizedBox(height: AppSpacing.xs),
              Text(listing.description, style: AppTypography.body()),
              if (listing.customDetails.isNotEmpty) ...[
                const SizedBox(height: AppSpacing.md),
                Text('Business details', style: AppTypography.section()),
                const SizedBox(height: AppSpacing.xs),
                for (final detail in listing.customDetails)
                  _DetailRow(
                    label: detail['label']?.toString() ?? '',
                    value: _formatDetail(detail['value']),
                  ),
              ],
              const SizedBox(height: AppSpacing.md),
              Text(
                'Listed by ${listing.sellerName}',
                style: AppTypography.bodySmall(),
              ),
            ],
          ),
        ),
        SafeArea(
          top: false,
          child: Padding(
            padding: const EdgeInsets.fromLTRB(
              AppSpacing.screen,
              AppSpacing.xs,
              AppSpacing.screen,
              AppSpacing.md,
            ),
            child: PrimaryButton(
              label: listing.mine ? 'Your listing' : 'Buy Now',
              onPressed: listing.mine || listing.slug == null
                  ? null
                  : () => context.goNamed(
                      AppRoutes.checkout,
                      pathParameters: {'slug': listing.slug!},
                    ),
            ),
          ),
        ),
      ],
    );
  }
}

class _DetailRow extends StatelessWidget {
  const _DetailRow({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: AppSpacing.xs),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: AppTypography.caption()),
          const SizedBox(height: 2),
          Text(value, style: AppTypography.body()),
        ],
      ),
    );
  }
}

String _formatDetail(dynamic value) {
  if (value is List) return value.map(_formatDetail).join(', ');
  if (value is Map) return value.values.map(_formatDetail).join(', ');
  return value?.toString() ?? '';
}

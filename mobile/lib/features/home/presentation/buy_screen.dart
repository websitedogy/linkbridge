import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/router/app_routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/theme/app_typography.dart';
import '../application/listings_controller.dart';
import '../data/buyer_mock.dart';

class BuyScreen extends ConsumerStatefulWidget {
  const BuyScreen({super.key, this.initialQuery = ''});

  final String initialQuery;

  @override
  ConsumerState<BuyScreen> createState() => _BuyScreenState();
}

class _BuyScreenState extends ConsumerState<BuyScreen> {
  late final TextEditingController _query = TextEditingController(
    text: widget.initialQuery,
  );

  @override
  void didUpdateWidget(BuyScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.initialQuery != oldWidget.initialQuery &&
        _query.text != widget.initialQuery) {
      _query.text = widget.initialQuery;
    }
  }

  @override
  void dispose() {
    _query.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final listings = ref.watch(liveListingsProvider);
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(title: const Text('Buy')),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(
              AppSpacing.screen,
              AppSpacing.xs,
              AppSpacing.screen,
              AppSpacing.sm,
            ),
            child: TextField(
              controller: _query,
              style: AppTypography.body(),
              decoration: const InputDecoration(
                hintText: 'Search businesses',
                prefixIcon: Icon(Icons.search, color: AppColors.textSecondary),
              ),
              onChanged: (_) => setState(() {}),
            ),
          ),
          Expanded(
            child: listings.when(
              data: (items) {
                final query = _query.text.trim().toLowerCase();
                final visible = items.where((listing) {
                  if (query.isEmpty) return true;
                  return '${listing.title} ${listing.location}'
                      .toLowerCase()
                      .contains(query);
                }).toList();

                if (visible.isEmpty) {
                  return Center(
                    child: Padding(
                      padding: const EdgeInsets.all(AppSpacing.lg),
                      child: Text(
                        items.isEmpty
                            ? 'No businesses are listed for sale yet.'
                            : 'No businesses match your search.',
                        textAlign: TextAlign.center,
                        style: AppTypography.bodySmall(),
                      ),
                    ),
                  );
                }

                return ListView.separated(
                  padding: const EdgeInsets.fromLTRB(
                    AppSpacing.screen,
                    AppSpacing.xs,
                    AppSpacing.screen,
                    AppSpacing.lg,
                  ),
                  itemCount: visible.length,
                  separatorBuilder: (_, _) =>
                      const SizedBox(height: AppSpacing.sm),
                  itemBuilder: (context, index) {
                    final listing = visible[index];
                    return _CompanyListingCard(
                      listing: listing,
                      onOpen: () => context.pushNamed(
                        AppRoutes.listing,
                        pathParameters: {'id': listing.slug ?? listing.id},
                      ),
                    );
                  },
                );
              },
              loading: () => const Center(
                child: CircularProgressIndicator(strokeWidth: 2),
              ),
              error: (_, _) => _ListingsLoadError(
                onRetry: () => ref.invalidate(liveListingsProvider),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _ListingsLoadError extends StatelessWidget {
  const _ListingsLoadError({required this.onRetry});

  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(AppSpacing.lg),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              'Could not load businesses. Check your connection and try again.',
              textAlign: TextAlign.center,
              style: AppTypography.bodySmall(),
            ),
            const SizedBox(height: AppSpacing.sm),
            TextButton(onPressed: onRetry, child: const Text('Retry')),
          ],
        ),
      ),
    );
  }
}

class _CompanyListingCard extends StatelessWidget {
  const _CompanyListingCard({required this.listing, required this.onOpen});

  final BuyerListing listing;
  final VoidCallback onOpen;

  @override
  Widget build(BuildContext context) {
    final image = listing.imageUrl.trim().isEmpty
        ? const _ListingImagePlaceholder()
        : CachedNetworkImage(
            imageUrl: listing.imageUrl,
            fit: BoxFit.cover,
            placeholder: (_, _) => const _ListingImagePlaceholder(),
            errorWidget: (_, _, _) => const _ListingImagePlaceholder(),
          );
    final borderRadius = BorderRadius.circular(14);

    return Material(
      color: AppColors.background,
      borderRadius: borderRadius,
      child: InkWell(
        borderRadius: borderRadius,
        onTap: onOpen,
        child: Container(
          decoration: BoxDecoration(
            borderRadius: borderRadius,
            border: Border.all(color: AppColors.border),
          ),
          clipBehavior: Clip.antiAlias,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SizedBox(width: double.infinity, height: 184, child: image),
              Padding(
                padding: const EdgeInsets.all(AppSpacing.sm),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      listing.title,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: AppTypography.section().copyWith(fontSize: 15),
                    ),
                    const SizedBox(height: 4),
                    Row(
                      children: [
                        const Icon(
                          Icons.location_on_outlined,
                          size: 15,
                          color: AppColors.textSecondary,
                        ),
                        const SizedBox(width: 3),
                        Expanded(
                          child: Text(
                            listing.location,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: AppTypography.caption(),
                          ),
                        ),
                      ],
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

class _ListingImagePlaceholder extends StatelessWidget {
  const _ListingImagePlaceholder();

  @override
  Widget build(BuildContext context) {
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
}

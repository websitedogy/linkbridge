import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/network/api_exception.dart';
import '../../../core/router/app_routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/theme/app_typography.dart';
import '../../auth/application/account_controller.dart';
import '../../registry/application/registry_submissions_controller.dart';
import '../../registry/data/registry_submission.dart';

class SellHubScreen extends ConsumerWidget {
  const SellHubScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final account = ref.watch(accountControllerProvider);
    final submissions = ref.watch(registrySubmissionsProvider);

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Sell'),
        automaticallyImplyLeading: false,
      ),
      body: account == null
          ? _SignedOut(onSignIn: () => context.goNamed(AppRoutes.login))
          : RefreshIndicator(
              onRefresh: () =>
                  ref.read(registrySubmissionsProvider.notifier).reload(),
              child: ListView(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.all(AppSpacing.screen),
                children: [
                  Row(
                    children: [
                      Container(
                        width: 4,
                        height: 26,
                        decoration: BoxDecoration(
                          gradient: const LinearGradient(
                            begin: Alignment.topCenter,
                            end: Alignment.bottomCenter,
                            colors: [AppColors.gold, AppColors.primary],
                          ),
                          borderRadius: BorderRadius.circular(4),
                        ),
                      ),
                      const SizedBox(width: AppSpacing.sm),
                      Expanded(
                        child: Text(
                          'Your Companies',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: AppTypography.title(
                            color: AppColors.primary,
                          ).copyWith(fontSize: 18),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: AppSpacing.md),
                  ...submissions.when(
                    data: (items) {
                      if (items.isEmpty) {
                        return [const _EmptyCompaniesCard()];
                      }
                      return [
                        for (final item in items)
                          _SubmissionCard(item: item, account: account),
                      ];
                    },
                    loading: () => const [
                      Padding(
                        padding: EdgeInsets.only(top: AppSpacing.lg),
                        child: Center(child: CircularProgressIndicator()),
                      ),
                    ],
                    error: (error, _) => [
                      Text(
                        error is ApiException
                            ? error.message
                            : 'Could not load your submissions.',
                        style: AppTypography.body(color: AppColors.error),
                      ),
                    ],
                  ),
                ],
              ),
            ),
    );
  }
}

class _SubmissionCard extends StatelessWidget {
  const _SubmissionCard({required this.item, required this.account});

  final RegistrySubmission item;
  final AppAccount account;

  @override
  Widget build(BuildContext context) {
    final setupStatus = item.setupSubmission?.status.toUpperCase();
    final isApproved = item.status == 'APPROVED';
    final canSetUp =
        isApproved &&
        (item.setupSubmission == null || setupStatus == 'REJECTED');
    final listingSlug = item.setupSubmission?.listingSlug;
    final canViewListing =
        setupStatus == 'APPROVED' && listingSlug?.isNotEmpty == true;
    final status = switch (setupStatus) {
      'PENDING' => 'Pending',
      'APPROVED' => canViewListing ? 'Live' : 'Approved',
      'REJECTED' => 'Rejected',
      _ => item.statusLabel,
    };

    return Padding(
      padding: const EdgeInsets.only(bottom: AppSpacing.sm),
      child: Row(
        children: [
          _ProfileAvatar(account: account),
          const SizedBox(width: AppSpacing.sm),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  item.companyName,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: AppTypography.body().copyWith(
                    color: AppColors.textPrimary,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: AppSpacing.xxs),
                Row(
                  children: [
                    Icon(
                      Icons.location_on_outlined,
                      size: 14,
                      color: AppColors.textSecondary,
                    ),
                    const SizedBox(width: 2),
                    Expanded(
                      child: Text(
                        item.location,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: AppTypography.caption(
                          color: AppColors.textSecondary,
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(width: AppSpacing.xs),
          _StatusChip(status: status),
          if (canSetUp) ...[
            const SizedBox(width: 6),
            TextButton(
              style: TextButton.styleFrom(
                minimumSize: const Size(72, 40),
                backgroundColor: AppColors.primary,
                foregroundColor: AppColors.onPrimary,
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 10,
                ),
                tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                visualDensity: VisualDensity.compact,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(AppRadius.button),
                ),
                textStyle: AppTypography.caption().copyWith(
                  color: AppColors.onPrimary,
                  fontWeight: FontWeight.w700,
                ),
              ),
              onPressed: () => context.goNamed(
                AppRoutes.companySetup,
                pathParameters: {'id': item.id},
              ),
              child: Text(item.setupSubmission == null ? 'Setup' : 'Update'),
            ),
          ] else if (canViewListing) ...[
            const SizedBox(width: 6),
            TextButton(
              style: TextButton.styleFrom(
                minimumSize: Size.zero,
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
                tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                visualDensity: VisualDensity.compact,
              ),
              onPressed: () => context.goNamed(
                AppRoutes.listing,
                pathParameters: {'id': listingSlug!},
              ),
              child: const Text('View'),
            ),
          ],
        ],
      ),
    );
  }
}

class _ProfileAvatar extends StatelessWidget {
  const _ProfileAvatar({required this.account});

  final AppAccount account;

  @override
  Widget build(BuildContext context) {
    final imageUrl = account.profileImageUrl;
    return ClipOval(
      child: SizedBox(
        width: 42,
        height: 42,
        child: imageUrl == null || imageUrl.isEmpty
            ? _initialsAvatar()
            : Image.network(
                imageUrl,
                fit: BoxFit.cover,
                errorBuilder: (context, error, stackTrace) => _initialsAvatar(),
              ),
      ),
    );
  }

  Widget _initialsAvatar() {
    final initials = account.name
        .trim()
        .split(RegExp(r'\s+'))
        .where((part) => part.isNotEmpty)
        .take(2)
        .map((part) => part[0])
        .join()
        .toUpperCase();
    return ColoredBox(
      color: const Color(0xFFE8EEF9),
      child: Center(
        child: Text(
          initials.isEmpty ? 'A' : initials,
          style: AppTypography.body(
            color: const Color(0xFF1E3A8A),
          ).copyWith(fontWeight: FontWeight.w700),
        ),
      ),
    );
  }
}

class _StatusChip extends StatelessWidget {
  const _StatusChip({required this.status});

  final String status;

  @override
  Widget build(BuildContext context) {
    final isApproved =
        status == 'Approved' ||
        status == 'Listed' ||
        status == 'Setup approved';
    final isRejected = status == 'Rejected' || status == 'Setup rejected';
    final color = isApproved
        ? AppColors.featured
        : isRejected
        ? AppColors.error
        : AppColors.underReview;

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 4),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.09),
        border: Border.all(color: color.withValues(alpha: 0.12)),
        borderRadius: BorderRadius.circular(AppRadius.chip),
      ),
      child: Text(
        status,
        style: AppTypography.captionSmall(
          color: color,
        ).copyWith(fontSize: 9, letterSpacing: 0, fontWeight: FontWeight.w700),
      ),
    );
  }
}

class _EmptyCompaniesCard extends StatelessWidget {
  const _EmptyCompaniesCard();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.lg),
      decoration: BoxDecoration(
        color: AppColors.surface,
        border: Border.all(color: AppColors.border),
        borderRadius: BorderRadius.circular(AppRadius.hero),
      ),
      child: Row(
        children: [
          Container(
            width: 46,
            height: 46,
            decoration: BoxDecoration(
              color: AppColors.primary.withValues(alpha: 0.08),
              borderRadius: BorderRadius.circular(AppRadius.button),
            ),
            child: const Icon(
              Icons.business_outlined,
              color: AppColors.primary,
            ),
          ),
          const SizedBox(width: AppSpacing.md),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('No companies yet', style: AppTypography.section()),
                const SizedBox(height: AppSpacing.xxs),
                Text(
                  'Your submitted companies will appear here.',
                  style: AppTypography.bodySmall(),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _SignedOut extends StatelessWidget {
  const _SignedOut({required this.onSignIn});

  final VoidCallback onSignIn;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(AppSpacing.screen),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(
            'Sign in to see companies you submitted.',
            textAlign: TextAlign.center,
            style: AppTypography.body(),
          ),
          const SizedBox(height: AppSpacing.md),
          FilledButton(onPressed: onSignIn, child: const Text('Sign in')),
        ],
      ),
    );
  }
}

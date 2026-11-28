import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/theme/app_typography.dart';
import '../application/listings_controller.dart';
import '../data/buyer_mock.dart';

class BuyCheckoutScreen extends ConsumerStatefulWidget {
  const BuyCheckoutScreen({super.key, required this.slug});

  final String slug;

  @override
  ConsumerState<BuyCheckoutScreen> createState() => _BuyCheckoutScreenState();
}

class _BuyCheckoutScreenState extends ConsumerState<BuyCheckoutScreen> {
  String _paymentMethod = 'escrow';
  var _continued = false;

  @override
  Widget build(BuildContext context) {
    final listing = ref.watch(liveListingProvider(widget.slug));

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(title: const Text('Buy')),
      body: listing.when(
        loading: () =>
            const Center(child: CircularProgressIndicator(strokeWidth: 2)),
        error: (_, _) => Center(
          child: Padding(
            padding: const EdgeInsets.all(AppSpacing.lg),
            child: Text(
              'Could not load checkout details. Check your connection and try again.',
              textAlign: TextAlign.center,
              style: AppTypography.bodySmall(),
            ),
          ),
        ),
        data: (item) => _CheckoutContent(
          listing: item,
          paymentMethod: _paymentMethod,
          continued: _continued,
          onPaymentMethod: (value) => setState(() => _paymentMethod = value),
          onContinue: () => setState(() => _continued = true),
        ),
      ),
    );
  }
}

class _CheckoutContent extends StatelessWidget {
  const _CheckoutContent({
    required this.listing,
    required this.paymentMethod,
    required this.continued,
    required this.onPaymentMethod,
    required this.onContinue,
  });

  final BuyerListing listing;
  final String paymentMethod;
  final bool continued;
  final ValueChanged<String> onPaymentMethod;
  final VoidCallback onContinue;

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(AppSpacing.screen),
      children: [
        Text('Buy this business', style: AppTypography.title()),
        const SizedBox(height: AppSpacing.xs),
        Text(
          'Checkout preview only. No payment is collected or processed.',
          style: AppTypography.bodySmall(),
        ),
        const SizedBox(height: AppSpacing.md),
        Container(
          padding: const EdgeInsets.all(AppSpacing.md),
          decoration: BoxDecoration(
            color: AppColors.background,
            border: Border.all(color: AppColors.border),
            borderRadius: BorderRadius.circular(AppRadius.card),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(listing.title, style: AppTypography.section()),
              const SizedBox(height: AppSpacing.xxs),
              Text(listing.location, style: AppTypography.bodySmall()),
              const Divider(height: AppSpacing.lg),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Asking price'),
                  Text(
                    listing.askingPrice,
                    style: AppTypography.body().copyWith(
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: AppSpacing.md),
        Text('Payment method', style: AppTypography.section()),
        const SizedBox(height: AppSpacing.xs),
        RadioGroup<String>(
          groupValue: paymentMethod,
          onChanged: (value) {
            if (value != null) onPaymentMethod(value);
          },
          child: Column(
            children: const [
              _PaymentOption(
                value: 'escrow',
                title: 'Escrow after due diligence',
                subtitle:
                    'Payment instructions will be provided after seller and buyer verification.',
              ),
              _PaymentOption(
                value: 'bank-transfer',
                title: 'Bank transfer',
                subtitle:
                    'Bank details are not requested or stored on this screen.',
              ),
            ],
          ),
        ),
        if (continued) ...[
          const SizedBox(height: AppSpacing.sm),
          Container(
            padding: const EdgeInsets.all(AppSpacing.sm),
            decoration: BoxDecoration(
              color: AppColors.accent.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(AppRadius.card),
            ),
            child: Text(
              'This is a checkout preview. No payment was processed.',
              style: AppTypography.bodySmall(color: AppColors.accent),
            ),
          ),
        ],
        const SizedBox(height: AppSpacing.md),
        SizedBox(
          height: AppSpacing.minTouch,
          child: FilledButton(
            onPressed: onContinue,
            child: const Text('Continue'),
          ),
        ),
        TextButton(
          onPressed: () => context.pop(),
          child: const Text('Back to listing'),
        ),
      ],
    );
  }
}

class _PaymentOption extends StatelessWidget {
  const _PaymentOption({
    required this.value,
    required this.title,
    required this.subtitle,
  });

  final String value;
  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return Card(
      color: AppColors.background,
      margin: const EdgeInsets.only(bottom: AppSpacing.xs),
      child: RadioListTile<String>(
        value: value,
        title: Text(title, style: AppTypography.body()),
        subtitle: Text(subtitle, style: AppTypography.caption()),
        dense: true,
        contentPadding: const EdgeInsets.symmetric(horizontal: AppSpacing.xs),
      ),
    );
  }
}

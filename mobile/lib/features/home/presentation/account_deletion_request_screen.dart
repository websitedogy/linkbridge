import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/theme/app_typography.dart';
import '../../auth/application/account_controller.dart';

class AccountDeletionRequestScreen extends ConsumerWidget {
  const AccountDeletionRequestScreen({super.key});

  static const _supportEmail = 'taxlinkbridge@gmail.com';

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final account = ref.watch(accountControllerProvider);

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Delete account'),
        backgroundColor: AppColors.background,
        foregroundColor: AppColors.textPrimary,
      ),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(AppSpacing.screen),
          children: [
            Icon(
              Icons.person_remove_outlined,
              size: 48,
              color: AppColors.error,
            ),
            const SizedBox(height: AppSpacing.md),
            Text('Request account deletion', style: AppTypography.title()),
            const SizedBox(height: AppSpacing.sm),
            Text(
              'This starts a request with LinkBridge support; it does not '
              'delete your account immediately. Your email app will open with '
              'a request draft that you must review and send.',
              style: AppTypography.body(color: AppColors.textSecondary),
            ),
            const SizedBox(height: AppSpacing.md),
            Container(
              padding: const EdgeInsets.all(AppSpacing.md),
              decoration: BoxDecoration(
                color: AppColors.surface,
                borderRadius: BorderRadius.circular(AppRadius.card),
                border: Border.all(color: AppColors.border),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('What happens next', style: AppTypography.body()),
                  const SizedBox(height: AppSpacing.xs),
                  Text(
                    'Support will verify that you own the account and review '
                    'the request. Some transaction, payment, accounting, or '
                    'legal records may need to be retained. Active purchases, '
                    'sales, or disputes may affect the timing.',
                    style: AppTypography.bodySmall(
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: AppSpacing.md),
            Text(
              'Never include your password, one-time code, card details, '
              'or UPI PIN in the request.',
              style: AppTypography.bodySmall(color: AppColors.error),
            ),
            const SizedBox(height: AppSpacing.lg),
            SizedBox(
              width: double.infinity,
              height: AppSpacing.minTouch,
              child: FilledButton.icon(
                onPressed: account == null
                    ? null
                    : () => _openRequestEmail(context, account),
                icon: const Icon(Icons.mail_outline),
                label: const Text('Continue to email'),
              ),
            ),
            if (account == null) ...[
              const SizedBox(height: AppSpacing.sm),
              Text(
                'Sign in to prepare a request for your account.',
                textAlign: TextAlign.center,
                style: AppTypography.bodySmall(color: AppColors.textSecondary),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Future<void> _openRequestEmail(
    BuildContext context,
    AppAccount account,
  ) async {
    final email = account.email.trim().isNotEmpty
        ? account.email.trim()
        : (account.contact.contains('@') ? account.contact.trim() : '');
    final mobile = account.mobile.trim().isNotEmpty
        ? account.mobile.trim()
        : (account.contact.contains('@') ? '' : account.contact.trim());
    final body = [
      'Hello LinkBridge Support,',
      '',
      'Please process my request to delete my LinkBridge account and personal '
          'information.',
      '',
      'Name: ${account.name.trim()}',
      'Registered email: ${email.isEmpty ? 'Not provided' : email}',
      'Registered mobile: ${mobile.isEmpty ? 'Not provided' : mobile}',
      '',
      'I understand that some records may need to be retained for legal, '
          'accounting, or transaction-related reasons.',
    ].join('\n');
    final uri = Uri(
      scheme: 'mailto',
      path: _supportEmail,
      queryParameters: {'subject': 'Account deletion request', 'body': body},
    );

    try {
      final opened = await launchUrl(uri, mode: LaunchMode.externalApplication);
      if (!context.mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            opened
                ? 'Email draft opened. Send it to submit your request.'
                : 'No email app is available. Email $_supportEmail with the '
                      'subject “Account deletion request”.',
          ),
        ),
      );
    } on PlatformException {
      if (!context.mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            'Could not open your email app. Email $_supportEmail with the '
            'subject “Account deletion request”.',
          ),
        ),
      );
    }
  }
}

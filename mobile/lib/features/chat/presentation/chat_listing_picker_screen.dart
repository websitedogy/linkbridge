import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/network/api_exception.dart';
import '../../../core/router/app_routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/theme/app_typography.dart';
import '../../../state/session.dart';
import '../application/chat_controller.dart';
import '../data/chat_models.dart';
import '../../home/application/listings_controller.dart';
import '../../home/data/buyer_mock.dart';

class ChatListingPickerScreen extends ConsumerStatefulWidget {
  const ChatListingPickerScreen({super.key});

  @override
  ConsumerState<ChatListingPickerScreen> createState() =>
      _ChatListingPickerScreenState();
}

class _ChatListingPickerScreenState
    extends ConsumerState<ChatListingPickerScreen> {
  String? _startingListingId;

  Future<void> _startConversation(BuyerListing listing) async {
    setState(() => _startingListingId = listing.id);
    try {
      final data = await ref.read(apiProvider).createConversation(listing.id);
      if (!mounted) return;
      final conversation = ChatConversation.fromApi(data);
      ref.invalidate(conversationsProvider);
      context.pushNamed(
        AppRoutes.chatConversation,
        pathParameters: {'id': conversation.id},
        extra: conversation,
      );
    } on ApiException catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text(error.message)));
    } finally {
      if (mounted) setState(() => _startingListingId = null);
    }
  }

  @override
  Widget build(BuildContext context) {
    final listings = ref.watch(liveListingsProvider);

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(title: const Text('Start a chat')),
      body: listings.when(
        data: (items) => items.isEmpty
            ? Center(
                child: Padding(
                  padding: const EdgeInsets.all(AppSpacing.lg),
                  child: Text(
                    'There are no public business listings to chat about yet.',
                    textAlign: TextAlign.center,
                    style: AppTypography.bodySmall(),
                  ),
                ),
              )
            : ListView.separated(
                padding: const EdgeInsets.all(AppSpacing.screen),
                itemCount: items.length,
                separatorBuilder: (_, _) =>
                    const SizedBox(height: AppSpacing.sm),
                itemBuilder: (context, index) {
                  final listing = items[index];
                  final isStarting = _startingListingId == listing.id;

                  return Card(
                    color: AppColors.background,
                    elevation: 0,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(14),
                      side: const BorderSide(color: AppColors.border),
                    ),
                    child: ListTile(
                      leading: const CircleAvatar(
                        backgroundColor: AppColors.surface,
                        child: Icon(
                          Icons.business_outlined,
                          color: AppColors.primary,
                        ),
                      ),
                      title: Text(
                        listing.title,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: AppTypography.section(),
                      ),
                      subtitle: Text(
                        '${listing.location} · ${listing.askingPrice}',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: AppTypography.caption(),
                      ),
                      trailing: isStarting
                          ? const SizedBox(
                              width: 20,
                              height: 20,
                              child: CircularProgressIndicator(strokeWidth: 2),
                            )
                          : const Icon(
                              Icons.chat_bubble_outline,
                              color: AppColors.primary,
                            ),
                      onTap: _startingListingId == null
                          ? () => _startConversation(listing)
                          : null,
                    ),
                  );
                },
              ),
        loading: () =>
            const Center(child: CircularProgressIndicator(strokeWidth: 2)),
        error: (_, _) => Center(
          child: Padding(
            padding: const EdgeInsets.all(AppSpacing.lg),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  'Could not load business listings. Check your connection and try again.',
                  textAlign: TextAlign.center,
                  style: AppTypography.bodySmall(),
                ),
                TextButton(
                  onPressed: () => ref.invalidate(liveListingsProvider),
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

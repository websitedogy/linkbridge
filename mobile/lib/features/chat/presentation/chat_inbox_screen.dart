import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/network/api_exception.dart';
import '../../../core/router/app_routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/theme/app_typography.dart';
import '../application/chat_controller.dart';
import '../data/chat_models.dart';

class ChatInboxScreen extends ConsumerStatefulWidget {
  const ChatInboxScreen({super.key});

  @override
  ConsumerState<ChatInboxScreen> createState() => _ChatInboxScreenState();
}

class _ChatInboxScreenState extends ConsumerState<ChatInboxScreen> {
  Timer? _pollTimer;

  @override
  void initState() {
    super.initState();
    _pollTimer = Timer.periodic(const Duration(seconds: 10), (_) {
      if (mounted) ref.invalidate(conversationsProvider);
    });
  }

  @override
  void dispose() {
    _pollTimer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final conversations = ref.watch(conversationsProvider);

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Chats'),
        actions: [
          IconButton(
            tooltip: 'Start a chat',
            onPressed: () => context.pushNamed(AppRoutes.chatListingPicker),
            icon: const Icon(Icons.add_comment_outlined),
          ),
        ],
      ),
      body: conversations.when(
        data: (items) => items.isEmpty
            ? _EmptyChats(
                onStart: () => context.pushNamed(AppRoutes.chatListingPicker),
              )
            : ListView.separated(
                itemCount: items.length,
                separatorBuilder: (_, _) =>
                    const Divider(height: 1, indent: 72),
                itemBuilder: (context, index) => _ConversationTile(
                  conversation: items[index],
                  onTap: () => context.pushNamed(
                    AppRoutes.chatConversation,
                    pathParameters: {'id': items[index].id},
                    extra: items[index],
                  ),
                ),
              ),
        loading: () =>
            const Center(child: CircularProgressIndicator(strokeWidth: 2)),
        error: (error, _) {
          final needsLogin = error is ApiException && error.status == 401;
          return Center(
            child: Padding(
              padding: const EdgeInsets.all(AppSpacing.lg),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    needsLogin
                        ? 'Sign in to view your chats.'
                        : error is ApiException
                        ? error.message
                        : 'Could not load your chats. Check your connection and try again.',
                    textAlign: TextAlign.center,
                    style: AppTypography.bodySmall(),
                  ),
                  TextButton(
                    onPressed: needsLogin
                        ? () => context.goNamed(AppRoutes.login)
                        : () => ref.invalidate(conversationsProvider),
                    child: Text(needsLogin ? 'Sign in' : 'Retry'),
                  ),
                ],
              ),
            ),
          );
        },
        skipLoadingOnReload: true,
        skipLoadingOnRefresh: true,
      ),
    );
  }
}

class _EmptyChats extends StatelessWidget {
  const _EmptyChats({required this.onStart});

  final VoidCallback onStart;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(AppSpacing.lg),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(
              Icons.chat_bubble_outline,
              size: 44,
              color: AppColors.textSecondary,
            ),
            const SizedBox(height: AppSpacing.md),
            Text('No chats yet', style: AppTypography.section()),
            const SizedBox(height: AppSpacing.xs),
            Text(
              'Choose a business listing to start a conversation with its seller.',
              textAlign: TextAlign.center,
              style: AppTypography.bodySmall(),
            ),
            const SizedBox(height: AppSpacing.md),
            FilledButton.icon(
              onPressed: onStart,
              icon: const Icon(Icons.search),
              label: const Text('Find a business'),
            ),
          ],
        ),
      ),
    );
  }
}

class _ConversationTile extends StatelessWidget {
  const _ConversationTile({required this.conversation, required this.onTap});

  final ChatConversation conversation;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final time = conversation.lastMessageAt;
    final timeLabel = time == null
        ? ''
        : TimeOfDay.fromDateTime(time.toLocal()).format(context);

    return ListTile(
      contentPadding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.screen,
        vertical: AppSpacing.xs,
      ),
      leading: CircleAvatar(
        backgroundColor: const Color(0xFFE8EEF9),
        foregroundColor: AppColors.primary,
        child: Text(_initial(conversation.otherUserName)),
      ),
      title: Row(
        children: [
          Expanded(
            child: Text(
              conversation.otherUserName,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: AppTypography.section(),
            ),
          ),
          if (timeLabel.isNotEmpty)
            Text(timeLabel, style: AppTypography.captionSmall()),
        ],
      ),
      subtitle: Padding(
        padding: const EdgeInsets.only(top: 3),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              conversation.listingTitle,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: AppTypography.caption(color: AppColors.primary),
            ),
            const SizedBox(height: 2),
            Text(
              conversation.lastMessage.isEmpty
                  ? 'Conversation started'
                  : conversation.lastMessage,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: AppTypography.bodySmall(),
            ),
          ],
        ),
      ),
      trailing: conversation.unreadCount == 0
          ? const Icon(Icons.chevron_right, color: AppColors.textSecondary)
          : CircleAvatar(
              radius: 11,
              backgroundColor: AppColors.primary,
              child: Text(
                conversation.unreadCount > 99
                    ? '99+'
                    : conversation.unreadCount.toString(),
                style: AppTypography.captionSmall(color: Colors.white),
              ),
            ),
      onTap: onTap,
    );
  }
}

String _initial(String value) {
  final trimmed = value.trim();
  return trimmed.isEmpty ? '?' : trimmed.characters.first.toUpperCase();
}

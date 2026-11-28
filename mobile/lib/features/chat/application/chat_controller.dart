import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../state/session.dart';
import '../data/chat_models.dart';

final conversationsProvider = FutureProvider<List<ChatConversation>>((
  ref,
) async {
  final rows = await ref.watch(apiProvider).conversations();
  return rows.map(ChatConversation.fromApi).toList(growable: false);
});

final conversationMessagesProvider =
    FutureProvider.family<List<ChatMessage>, String>((
      ref,
      conversationId,
    ) async {
      final rows = await ref
          .watch(apiProvider)
          .conversationMessages(conversationId);
      return rows.map(ChatMessage.fromApi).toList(growable: false);
    });

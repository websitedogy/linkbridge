import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:linksbridge/features/chat/application/chat_controller.dart';
import 'package:linksbridge/features/chat/data/chat_models.dart';
import 'package:linksbridge/features/chat/presentation/chat_inbox_screen.dart';

void main() {
  testWidgets('shows listing context, last message, and unread count', (
    tester,
  ) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          conversationsProvider.overrideWith(
            (ref) async => [
              const ChatConversation(
                id: 'conversation-id',
                listingTitle: 'Technology business',
                otherUserName: 'Alex Seller',
                lastMessage: 'Can we schedule a call?',
                unreadCount: 2,
              ),
            ],
          ),
        ],
        child: const MaterialApp(home: ChatInboxScreen()),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Chats'), findsOneWidget);
    expect(find.text('Alex Seller'), findsOneWidget);
    expect(find.text('Technology business'), findsOneWidget);
    expect(find.text('Can we schedule a call?'), findsOneWidget);
    expect(find.text('2'), findsOneWidget);
  });

  testWidgets('shows a clear start-chat state when inbox is empty', (
    tester,
  ) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          conversationsProvider.overrideWith((ref) async => const []),
        ],
        child: const MaterialApp(home: ChatInboxScreen()),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('No chats yet'), findsOneWidget);
    expect(find.text('Find a business'), findsOneWidget);
  });
}

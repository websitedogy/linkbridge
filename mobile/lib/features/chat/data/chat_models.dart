class ChatConversation {
  const ChatConversation({
    required this.id,
    required this.listingTitle,
    required this.otherUserName,
    required this.lastMessage,
    required this.unreadCount,
    this.lastMessageAt,
  });

  factory ChatConversation.fromApi(Map<String, dynamic> data) {
    final listing = data['listing'];
    final otherUser = data['other_user'];
    return ChatConversation(
      id: data['id']?.toString() ?? '',
      listingTitle: listing is Map
          ? listing['title']?.toString() ?? 'Business listing'
          : 'Business listing',
      otherUserName: otherUser is Map
          ? otherUser['name']?.toString() ?? 'LinksBridge member'
          : 'LinksBridge member',
      lastMessage: data['last_message']?.toString() ?? '',
      lastMessageAt: DateTime.tryParse(
        data['last_message_at']?.toString() ?? '',
      ),
      unreadCount: data['unread_count'] is num
          ? (data['unread_count'] as num).toInt()
          : 0,
    );
  }

  final String id;
  final String listingTitle;
  final String otherUserName;
  final String lastMessage;
  final DateTime? lastMessageAt;
  final int unreadCount;
}

class ChatMessage {
  const ChatMessage({
    required this.id,
    required this.body,
    required this.isMine,
    this.createdAt,
  });

  factory ChatMessage.fromApi(Map<String, dynamic> data) {
    return ChatMessage(
      id: data['id']?.toString() ?? '',
      body: data['body']?.toString() ?? '',
      isMine: data['is_mine'] == true,
      createdAt: DateTime.tryParse(data['created_at']?.toString() ?? ''),
    );
  }

  final String id;
  final String body;
  final bool isMine;
  final DateTime? createdAt;
}

"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ErrorBanner } from "@/components/error-banner";
import { isUnauthorized, useSession } from "@/features/auth/use-session";
import { marketplace } from "@/features/marketplace/api";
import type { ChatMessage } from "@/lib/types/marketplace";

export function ChatPage() {
  const session = useSession();
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showListingPicker, setShowListingPicker] = useState(false);
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [startError, setStartError] = useState<unknown>(null);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  const conversations = useQuery({
    queryKey: ["conversations"],
    queryFn: ({ signal }) => marketplace.conversations(signal),
    enabled: Boolean(session.data),
    refetchInterval: session.data ? 10_000 : false,
  });
  const selectedConversation = conversations.data?.find(
    (conversation) => conversation.id === selectedId,
  );
  const normalizedSearch = search.trim().toLowerCase();
  const visibleConversations = (conversations.data ?? []).filter(
    (conversation) =>
      (!unreadOnly || conversation.unread_count > 0) &&
      `${conversation.other_user.name} ${conversation.listing.title ?? ""} ${conversation.last_message ?? ""}`
        .toLowerCase()
        .includes(normalizedSearch),
  );
  const unreadTotal = (conversations.data ?? []).reduce(
    (total, conversation) => total + conversation.unread_count,
    0,
  );
  const messages = useQuery({
    queryKey: ["conversation-messages", selectedId],
    queryFn: ({ signal }) =>
      selectedId
        ? marketplace.conversationMessages(selectedId, signal)
        : Promise.resolve([]),
    enabled: Boolean(session.data && selectedId),
    refetchInterval: selectedId ? 5_000 : false,
  });

  const createConversation = useMutation({
    mutationFn: (listingId: string) => marketplace.createConversation(listingId),
    onSuccess: async (conversation) => {
      setSelectedId(conversation.id);
      setShowListingPicker(false);
      await queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
  const sendMessage = useMutation({
    mutationFn: ({ conversationId, body }: { conversationId: string; body: string }) =>
      marketplace.sendConversationMessage(conversationId, body),
    onSuccess: async () => {
      setDraft("");
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["conversation-messages", selectedId],
        }),
        queryClient.invalidateQueries({ queryKey: ["conversations"] }),
      ]);
    },
  });

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.data, selectedId]);

  if (session.isLoading) {
    return <p className="p-6 text-sm text-zinc-600">Loading chats…</p>;
  }

  if (!session.data) {
    return (
      <section className="mx-auto max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF6EC] text-[#087F32]">
          <ChatBubbleIcon />
        </div>
        <h1 className="text-2xl font-semibold">Your chats</h1>
        <p className="mt-2 text-sm text-zinc-600">
          {session.error && !isUnauthorized(session.error)
            ? "We could not verify your account."
            : "Sign in to chat with buyers and sellers."}
        </p>
        <ErrorBanner error={session.error} />
        <Link
          href="/login"
          className="mt-2 inline-flex rounded-lg bg-[#087F32] px-4 py-2 font-semibold text-white hover:bg-[#066A2A]"
        >
          Sign in
        </Link>
      </section>
    );
  }

  function startConversation(listingId: string) {
    setStartError(null);
    createConversation.mutate(listingId, {
      onError: (error) => setStartError(error),
    });
  }

  function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = draft.trim();
    if (!selectedId || !body || sendMessage.isPending) return;
    sendMessage.mutate({ conversationId: selectedId, body });
  }

  return (
    <section className="mx-auto max-w-6xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
      <div className="grid min-h-[min(72vh,760px)] md:grid-cols-[minmax(19rem,0.38fr)_1fr]">
        <aside
          className={`min-w-0 flex-col border-zinc-200 bg-white md:flex md:border-r ${selectedId ? "hidden" : "flex"}`}
        >
          <header className="flex items-center justify-between gap-3 bg-[#087F32] px-4 py-3 text-white">
            <div>
              <h1 className="text-lg font-semibold">Chats</h1>
              <p className="text-xs text-white/80">Buyer and seller messages</p>
            </div>
            <button
              type="button"
              aria-label="Start a chat"
              title="Start a chat"
              onClick={() => {
                setSelectedId(null);
                setStartError(null);
                setShowListingPicker(true);
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/15"
            >
              <NewChatIcon />
            </button>
          </header>

          <div className="space-y-3 border-b border-zinc-200 bg-white px-3 py-3">
            <label className="relative block">
              <span className="sr-only">Search chats</span>
              <SearchIcon />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search or start a new chat"
                className="h-10 w-full rounded-lg bg-[#F0F2F5] pl-10 pr-3 text-sm outline-none transition focus:ring-2 focus:ring-[#087F32]/30"
              />
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                aria-pressed={!unreadOnly}
                onClick={() => setUnreadOnly(false)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${unreadOnly ? "bg-[#F0F2F5] text-zinc-600" : "bg-[#EAF6EC] text-[#087F32]"}`}
              >
                All
              </button>
              <button
                type="button"
                aria-pressed={unreadOnly}
                onClick={() => setUnreadOnly(true)}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${unreadOnly ? "bg-[#EAF6EC] text-[#087F32]" : "bg-[#F0F2F5] text-zinc-600"}`}
              >
                Unread
                {unreadTotal > 0 ? (
                  <span className="rounded-full bg-[#087F32] px-1.5 py-0.5 text-[10px] text-white">
                    {unreadTotal > 99 ? "99+" : unreadTotal}
                  </span>
                ) : null}
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto bg-white">
          {showListingPicker ? (
            <ListingPicker
              onCancel={() => setShowListingPicker(false)}
              onStart={startConversation}
              pending={createConversation.isPending}
              error={startError}
            />
          ) : conversations.isLoading ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="flex animate-pulse items-center gap-3">
                  <div className="h-11 w-11 rounded-full bg-zinc-100" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-2/3 rounded bg-zinc-100" />
                    <div className="h-3 w-full rounded bg-zinc-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : conversations.error ? (
            <div className="space-y-3 p-5">
              <ErrorBanner error={conversations.error} />
              <button
                type="button"
                onClick={() => void conversations.refetch()}
                className="text-sm font-semibold text-[#087F32]"
              >
                Retry
              </button>
            </div>
          ) : visibleConversations.length ? (
            <ul>
              {visibleConversations.map((conversation) => (
                <li key={conversation.id}>
                  <button
                    type="button"
                    aria-current={selectedId === conversation.id ? "true" : undefined}
                    onClick={() => setSelectedId(conversation.id)}
                    className={`flex w-full items-center gap-3 px-3 py-3 text-left transition hover:bg-[#F6F7F8] ${selectedId === conversation.id ? "bg-[#F0F2F5]" : ""}`}
                  >
                    <ChatAvatar name={conversation.other_user.name} />
                    <div className="min-w-0 flex-1 self-stretch border-b border-zinc-100 py-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-zinc-900">
                          {conversation.other_user.name}
                        </span>
                        <span className={`shrink-0 text-[11px] ${conversation.unread_count ? "font-medium text-[#087F32]" : "text-zinc-500"}`}>
                          {formatTime(conversation.last_message_at)}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs font-medium text-zinc-500">
                        {conversation.listing.title ?? "Business listing"}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-zinc-600">
                          {conversation.last_message || "Conversation started"}
                        </p>
                        {conversation.unread_count > 0 ? (
                          <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#087F32] px-1.5 text-[10px] font-semibold text-white">
                            {conversation.unread_count > 99
                              ? "99+"
                              : conversation.unread_count}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyChatList
              hasConversations={Boolean(conversations.data?.length)}
              onStart={() => setShowListingPicker(true)}
            />
          )}
          </div>
        </aside>

        <section
          className={`min-h-[min(72vh,760px)] min-w-0 flex-col bg-[#F7F5F0] ${selectedId ? "flex" : "hidden md:flex"}`}
          aria-label="Conversation"
        >
          {selectedId && !selectedConversation ? (
            <div className="flex flex-1 items-center justify-center text-sm text-zinc-500">
              Loading conversation…
            </div>
          ) : selectedConversation ? (
            <>
              <header className="flex items-center gap-3 border-b border-zinc-200 bg-white px-3 py-2.5 md:px-5">
                <button
                  type="button"
                  aria-label="Back to chats"
                  onClick={() => setSelectedId(null)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-600 hover:bg-zinc-100 md:hidden"
                >
                  <BackIcon />
                </button>
                <ChatAvatar name={selectedConversation.other_user.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-zinc-900">
                    {selectedConversation.other_user.name}
                  </p>
                  {selectedConversation.listing.slug ? (
                    <Link
                      href={`/businesses/${selectedConversation.listing.slug}`}
                      className="block truncate text-xs text-zinc-500 hover:text-[#087F32]"
                    >
                      {selectedConversation.listing.title ?? "Business listing"}
                    </Link>
                  ) : (
                    <p className="truncate text-xs text-zinc-600">
                      {selectedConversation.listing.title ?? "Business listing"}
                    </p>
                  )}
                </div>
                {selectedConversation.listing.slug ? (
                  <Link
                    href={`/businesses/${selectedConversation.listing.slug}`}
                    aria-label="View business listing"
                    title="View business listing"
                    className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full text-zinc-500 hover:bg-zinc-100 sm:flex"
                  >
                    <ListingIcon />
                  </Link>
                ) : null}
              </header>

              <div className="flex-1 space-y-2 overflow-y-auto bg-[#F7F5F0] bg-[radial-gradient(circle_at_1px_1px,rgba(15,35,65,0.045)_1px,transparent_0)] bg-[length:22px_22px] p-3 md:p-5">
                <ErrorBanner error={messages.error} />
                {messages.isLoading ? (
                  <p className="text-center text-sm text-zinc-500">Loading messages…</p>
                ) : messages.data?.length ? (
                  messages.data.map((message) => (
                    <MessageBubble key={message.id} message={message} />
                  ))
                ) : (
                  <div className="mx-auto mt-8 max-w-xs rounded-xl bg-[#FFF9C4]/90 px-4 py-2 text-center text-xs text-zinc-700 shadow-sm">
                    Messages about this business stay between you and the other participant.
                  </div>
                )}
                <div ref={endOfMessagesRef} />
              </div>

              {sendMessage.error ? (
                <div className="bg-white px-3 pt-2">
                  <ErrorBanner error={sendMessage.error} />
                </div>
              ) : null}
              <form
                onSubmit={submitMessage}
                className="flex items-end gap-2 border-t border-zinc-200 bg-[#F0F2F5] px-3 py-2.5 md:px-4"
              >
                <textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  maxLength={5000}
                  rows={1}
                  placeholder="Write a message"
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      event.currentTarget.form?.requestSubmit();
                    }
                  }}
                  className="max-h-28 min-h-10 flex-1 resize-none rounded-2xl border border-zinc-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#087F32]"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || sendMessage.isPending}
                  aria-label="Send message"
                  title="Send message"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#087F32] text-white transition hover:bg-[#066A2A] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {sendMessage.isPending ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/50 border-t-white" />
                  ) : (
                    <SendIcon />
                  )}
                </button>
              </form>
            </>
          ) : (
            <EmptyConversation
              onStart={() => {
                setStartError(null);
                setShowListingPicker(true);
              }}
            />
          )}
        </section>
      </div>
    </section>
  );
}

function ListingPicker({
  onCancel,
  onStart,
  pending,
  error,
}: {
  onCancel: () => void;
  onStart: (listingId: string) => void;
  pending: boolean;
  error: unknown;
}) {
  const [filter, setFilter] = useState("");
  const listings = useQuery({
    queryKey: ["chat-listings"],
    queryFn: async () =>
      (await marketplace.listings("?per_page=50&sort=newest")).data,
  });
  const normalizedFilter = filter.trim().toLowerCase();
  const visibleListings = (listings.data ?? []).filter((listing) =>
    `${listing.title} ${listing.company.public_name ?? ""} ${listing.company.city ?? ""}`
      .toLowerCase()
      .includes(normalizedFilter),
  );

  return (
    <div className="space-y-3 p-3">
      <div>
        <h2 className="font-semibold text-zinc-900">New chat</h2>
        <p className="mt-1 text-xs text-zinc-500">
          Choose a public business listing to contact its seller.
        </p>
      </div>
      <label className="relative block">
        <span className="sr-only">Search business listings</span>
        <SearchIcon />
        <input
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="Search businesses"
          className="h-10 w-full rounded-lg bg-[#F0F2F5] pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-[#087F32]/30"
        />
      </label>
      <ErrorBanner error={error} />
      {listings.error ? <ErrorBanner error={listings.error} /> : null}
      {listings.isLoading ? (
        <div className="flex items-center justify-center py-8">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-200 border-t-[#087F32]" />
        </div>
      ) : visibleListings.length ? (
        <ul className="max-h-[55vh] space-y-1 overflow-y-auto">
          {visibleListings.map((listing) => (
            <li key={listing.id}>
              <button
                type="button"
                disabled={pending}
                onClick={() => onStart(listing.id)}
                className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left transition hover:bg-[#F0F2F5] disabled:opacity-50"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EAF6EC] text-[#087F32]">
                  <ListingIcon />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-zinc-900">
                    {listing.company.public_name ?? listing.title}
                  </span>
                  <span className="mt-1 block truncate text-xs text-zinc-500">
                    {[listing.company.city, listing.company.state]
                      .filter(Boolean)
                      .join(", ") || "Location not specified"}
                  </span>
                </span>
                {pending ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-200 border-t-[#087F32]" />
                ) : (
                  <span className="text-xs font-medium text-[#087F32]">Chat</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="py-7 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F0F2F5] text-zinc-500">
            <ListingIcon />
          </div>
          <p className="mt-3 text-sm font-medium text-zinc-800">
            {listings.data?.length
              ? "No businesses match your search."
              : "No public listings are available yet."}
          </p>
        </div>
      )}
      <div className="border-t border-zinc-100 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="text-xs font-medium text-zinc-500 hover:text-zinc-800"
        >
          Back to chats
        </button>
      </div>
    </div>
  );
}

function EmptyChatList({
  hasConversations,
  onStart,
}: {
  hasConversations: boolean;
  onStart: () => void;
}) {
  return (
    <div className="flex h-full min-h-64 flex-col items-center justify-center px-6 py-10 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF6EC] text-[#087F32]">
        <ChatBubbleIcon />
      </div>
      <p className="mt-4 text-sm font-semibold text-zinc-800">
        {hasConversations ? "No chats match your filters" : "No chats yet"}
      </p>
      <p className="mt-1 max-w-xs text-xs leading-5 text-zinc-500">
        {hasConversations
          ? "Try another name or switch back to all chats."
          : "Start a conversation about a business listing."}
      </p>
      <button
        type="button"
        onClick={onStart}
        className="mt-4 rounded-full bg-[#EAF6EC] px-4 py-2 text-xs font-semibold text-[#087F32] transition hover:bg-[#D9F0DD]"
      >
        {hasConversations ? "Start a new chat" : "Browse listings"}
      </button>
    </div>
  );
}

function EmptyConversation({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-[#087F32] shadow-sm">
        <ChatBubbleIcon />
      </div>
      <h2 className="mt-5 text-lg font-semibold text-zinc-800">
        Keep the conversation going
      </h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-500">
        Select a chat to view messages, or start a conversation about a business listing.
      </p>
      <button
        type="button"
        onClick={onStart}
        className="mt-5 rounded-lg bg-[#087F32] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#066A2A]"
      >
        Start a chat
      </button>
    </div>
  );
}

function ChatAvatar({ name }: { name: string }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#DDF3E1] text-sm font-semibold text-[#087F32]">
      {initials || "LB"}
    </span>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  return (
    <div
      className={`max-w-[86%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-sm shadow-sm sm:max-w-[76%] ${
        message.is_mine
          ? "ml-auto rounded-tr-sm bg-[#D9FDD3] text-zinc-900"
          : "mr-auto rounded-tl-sm bg-white text-zinc-900"
      }`}
    >
      <p className="min-w-24">{message.body}</p>
      <div className="mt-1 flex items-center justify-end gap-1">
        <span className="text-[10px] text-zinc-500">
          {formatTime(message.created_at)}
        </span>
        {message.is_mine ? (
          <span
            aria-label={message.read_at ? "Read" : "Sent"}
            title={message.read_at ? "Read" : "Sent"}
            className={message.read_at ? "text-sky-600" : "text-zinc-400"}
          >
            <ReadReceipt read={Boolean(message.read_at)} />
          </span>
        ) : null}
      </div>
    </div>
  );
}

function ReadReceipt({ read }: { read: boolean }) {
  return (
    <svg
      width="16"
      height="12"
      viewBox="0 0 16 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="m1 6 3 3 6-6" />
      {read ? <path d="m6 6 3 3 6-6" /> : null}
    </svg>
  );
}

function ChatBubbleIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <path d="M5 18.5 3.5 21V6.5A2.5 2.5 0 0 1 6 4h12a2.5 2.5 0 0 1 2.5 2.5v9A3 3 0 0 1 17.5 18.5z" />
      <path d="M8 9h8M8 12.5h5" />
    </svg>
  );
}

function NewChatIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="M5 18.5 3.5 21V6.5A2.5 2.5 0 0 1 6 4h12a2.5 2.5 0 0 1 2.5 2.5v6" />
      <path d="M8 9h8M8 12.5h4M19 16v6M16 19h6" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="m15.5 15.5 5 5" />
    </svg>
  );
}

function ListingIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 9h.01M15 9h.01M9 12h.01M15 12h.01" />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="m14.5 5-7 7 7 7M8 12h12" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="m3 11 18-8-8 18-2.5-7.5L3 11zM10.5 13.5 21 3" />
    </svg>
  );
}

function formatTime(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

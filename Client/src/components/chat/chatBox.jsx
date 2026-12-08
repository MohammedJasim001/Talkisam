import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";

const getId = (value) => {
  if (!value) return "";
  return String(typeof value === "object" ? value._id : value);
};

const ChatBox = ({
  currentUserId,
  selectedUser,
  messages = [],
  messagesLoading,
  connectionStatus,
  onSendMessage,
}) => {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  const bottomRef = useRef(null);

  const statusText = {
    connected: "Connected",
    connecting: "Connecting...",
    error: "Connection failed",
    disconnected: "Offline",
  }[connectionStatus];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Clear input when switching conversations
  useEffect(() => {
    setText("");
    setSendError("");
  }, [selectedUser?._id]);

  const handleSend = async () => {
    const messageText = text.trim();

    if (!messageText || sending || connectionStatus !== "connected") {
      return;
    }

    try {
      setSending(true);
      setSendError("");

      await onSendMessage(messageText);

      setText("");
    } catch (error) {
      setSendError(error.message || "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  if (!selectedUser) {
    return (
      <section className="flex h-full min-h-0 flex-col items-center justify-center overflow-hidden bg-[#fbfcfd] p-6 text-center">
        <p className="mt-2 max-w-sm text-sm text-slate-500">
          Select a user from the left to start a conversation.
        </p>
      </section>
    );
  }

  return (
    <section className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
      {/* Chat header */}
      <header className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 text-lg font-bold text-white">
            {selectedUser.username?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold text-slate-900 sm:text-base">
              {selectedUser.username}
            </h1>

            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
              <span
                className={`size-1.5 rounded-full ${
                  connectionStatus === "connected"
                    ? "bg-emerald-500"
                    : connectionStatus === "error"
                      ? "bg-rose-500"
                      : "bg-slate-300"
                }`}
              />

              {statusText}
            </p>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain bg-[#fbfcfd] px-4 py-6 sm:px-8">
        {messagesLoading && (
          <p className="text-center text-sm text-slate-400">
            Loading messages...
          </p>
        )}

        {!messagesLoading && messages.length === 0 && (
          <div className="my-auto text-center">
            <p className="font-semibold text-slate-700">No messages yet</p>
            <p className="mt-1 text-sm text-slate-400">
              Send a message to start the conversation.
            </p>
          </div>
        )}

        {messages.map((message, index) => {
          const senderId = getId(message.sender);
          const isMine = senderId === String(currentUserId);

          const messageId = message._id || message.id || `${senderId}-${index}`;

          return (
            <div
              key={messageId}
              className={`flex max-w-[88%] items-end gap-2.5 sm:max-w-[75%] ${
                isMine ? "ml-auto flex-row-reverse" : ""
              }`}
            >
              {!isMine && (
                <div className="grid size-8 shrink-0 place-items-center rounded-xl bg-green-100 text-sm font-bold text-green-700">
                  {selectedUser.username?.charAt(0).toUpperCase() || "U"}
                </div>
              )}

              <div className={`min-w-0 ${isMine ? "text-right" : "text-left"}`}>
                <div
                  className={`rounded-2xl px-4 py-3 text-sm leading-6 ${
                    isMine
                      ? "rounded-br-md bg-green-600 text-white shadow-md"
                      : "rounded-bl-md border border-slate-100 bg-white text-slate-700 shadow-sm"
                  }`}
                >
                  {message.text}
                </div>

                <p
                  className={`mt-1.5 text-[10px] text-slate-400 ${
                    isMine ? "mr-1" : "ml-1"
                  }`}
                >
                  {message.createdAt
                    ? new Date(message.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : message.time || ""}
                </p>
              </div>
            </div>
          );
        })}

        <div ref={bottomRef} />
      </div>

      {/* Send error */}
      {sendError && (
        <p className="shrink-0 bg-rose-50 px-5 py-2 text-sm text-rose-600">
          {sendError}
        </p>
      )}

      {/* Message input */}
      <div className="shrink-0 border-t border-slate-100 bg-white px-4 py-4 sm:px-8 sm:py-5">
        <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm transition focus-within:border-green-400 focus-within:ring-4 focus-within:ring-green-50">
          <textarea
            rows={1}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={handleKeyDown}
            aria-label={`Message ${selectedUser.username}`}
            placeholder={`Message ${selectedUser.username}...`}
            className="max-h-28 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />

          <button
            type="button"
            onClick={handleSend}
            disabled={
              !text.trim() || sending || connectionStatus !== "connected"
            }
            aria-label="Send message"
            className="mb-0.5 grid size-10 shrink-0 place-items-center rounded-xl bg-green-600 text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="size-5" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default ChatBox;

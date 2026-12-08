import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";

import UserLists from "../components/chat/userLists";
import ChatBox from "../components/chat/chatBox";
import apiClient from "../services/axiosIntsance";

const getId = (value) => {
  if (!value) return "";
  return String(typeof value === "object" ? value._id : value);
};

const getStoredUser = () => {
  try {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  } catch (error) {
    console.error("Failed to read the stored user:", error);
    return null;
  }
};

const addUniqueMessage = (previous, incoming) => {
  const incomingId = getId(incoming?._id || incoming?.id);

  if (
    incomingId &&
    previous.some((message) => getId(message._id || message.id) === incomingId)
  ) {
    return previous;
  }

  return [...previous, incoming];
};

const mergeMessages = (previous, incoming) =>
  [...incoming.reduce(addUniqueMessage, previous)].sort(
    (first, second) =>
      new Date(first.createdAt).getTime() - new Date(second.createdAt).getTime(),
  );

const Chat = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const authenticatedUser = useSelector((state) => state.auth.user);
  const user = authenticatedUser || getStoredUser();
  const currentUserId = getId(user?._id || user?.id);
  const users = useSelector((state) => state.user.users);

  const selectedUser =
    users.find((item) => getId(item._id) === userId) || null;
  const [messages, setMessages] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState("connecting");
  const [messagesLoading, setMessagesLoading] = useState(false);

  const socketRef = useRef(null);
  const selectedUserRef = useRef(null);

  useEffect(() => {
    selectedUserRef.current = selectedUser;
  }, [selectedUser]);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      setConnectionStatus("error");
      return;
    }

    const socket = io(import.meta.env.VITE_SOCKET_URL || undefined, {
      auth: {
        token,
      },
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
      setConnectionStatus("connected");
    });

    socket.on("disconnect", () => {
      setConnectionStatus("disconnected");
    });

    socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error.message);
      setConnectionStatus("error");
    });

    // Receive messages from other users
    socket.on("message:receive", (message) => {
      const currentSelectedUser = selectedUserRef.current;

      if (!currentSelectedUser || !currentUserId) return;

      const senderId = getId(message.sender);
      const receiverId = getId(message.receiver);
      const selectedId = getId(currentSelectedUser._id);

      const belongsToCurrentChat =
        (senderId === selectedId && receiverId === currentUserId) ||
        (senderId === currentUserId && receiverId === selectedId);

      if (belongsToCurrentChat) {
        setMessages((previous) => addUniqueMessage(previous, message));
      }
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("connect_error");
      socket.off("message:receive");
      socket.disconnect();
      socketRef.current = null;
    };
  }, [currentUserId]);

  // Fetch previous messages whenever a user is selected
  useEffect(() => {
    if (!selectedUser?._id) {
      setMessages([]);
      return;
    }

    let cancelled = false;

    const fetchMessages = async () => {
      try {
        setMessages([]);
        setMessagesLoading(true);

        const response = await apiClient.get(`/message/${selectedUser._id}`);

        const fetchedMessages = response.data.messages || response.data;

        if (!cancelled && Array.isArray(fetchedMessages)) {
          setMessages((previous) => mergeMessages(previous, fetchedMessages));
        }
      } catch (error) {
        console.error(
          "Failed to fetch messages:",
          error.response?.data || error.message,
        );
      } finally {
        if (!cancelled) {
          setMessagesLoading(false);
        }
      }
    };

    fetchMessages();

    return () => {
      cancelled = true;
    };
  }, [selectedUser?._id]);

  const handleSelectUser = (nextUser) => {
    navigate(`/${nextUser._id}`);
  };

  // Send message 
  const handleSendMessage = (text) => {
    return new Promise((resolve, reject) => {
      const socket = socketRef.current;

      if (!socket?.connected) {
        reject(new Error("Socket is not connected."));
        return;
      }

      if (!selectedUser?._id || !text.trim()) {
        reject(new Error("Select a user and enter a message."));
        return;
      }

      socket.emit(
        "message:send",
        {
          receiverId: selectedUser._id,
          text: text.trim(),
        },
        (response) => {
          if (!response?.success) {
            reject(
              new Error(response?.message || "Message could not be sent."),
            );
            return;
          }

          const savedMessage = response.message;

          setMessages((previous) => addUniqueMessage(previous, savedMessage));

          resolve(savedMessage);
        },
      );
    });
  };

  return (
    <main className="p-5 h-[calc(100dvh-2.5rem)] min-h-0 overflow-hidden bg-slate-100">
      <div className="mx-auto grid h-full min-h-0 max-w-7xl grid-cols-1 grid-rows-[minmax(0,35%)_minmax(0,65%)] overflow-hidden bg-white shadow-xl sm:rounded-2xl lg:grid-cols-[320px_minmax(0,1fr)] lg:grid-rows-1">
        <UserLists
          user={user}
          selectedUser={selectedUser}
          onSelectUser={handleSelectUser}
        />

        <ChatBox
          currentUserId={currentUserId}
          selectedUser={selectedUser}
          messages={messages}
          messagesLoading={messagesLoading}
          connectionStatus={connectionStatus}
          onSendMessage={handleSendMessage}
        />
      </div>
    </main>
  );
};

export default Chat;

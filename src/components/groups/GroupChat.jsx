import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../../firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  doc,
  getDoc,
} from "firebase/firestore";
import { useAuth } from "../../contexts/AuthContext";

export default function GroupChat() {
  const { groupId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!groupId || !user) return;

    const q = query(
      collection(db, "groups", groupId, "messages"),
      orderBy("createdAt", "asc")
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMessages(msgs);
    });

    return () => unsub();
  }, [groupId, user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMsg.trim() || !user) return;

    let name = user.displayName || user.name;
    if (!name && user.uid) {
      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.exists()) {
        name = snap.data().name;
      }
    }
    await addDoc(collection(db, "groups", groupId, "messages"), {
      text: newMsg,
      senderId: user.uid,
      senderName: name || user.email,
      createdAt: serverTimestamp(),
    });
    setNewMsg("");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)",
        padding: "2rem",
      }}
    >
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            background: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            borderRadius: "24px 24px 0 0",
            padding: "1.5rem 2rem",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
            border: "1px solid rgba(255, 255, 255, 0.8)",
            borderBottom: "none",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                background: "linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.5rem",
                boxShadow: "0 4px 12px rgba(142, 197, 252, 0.3)",
              }}
            >
              💬
            </div>
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: "700",
                color: "#1e293b",
                margin: 0,
              }}
            >
              Group Chat
            </h2>
          </div>
          <button
            onClick={() => navigate("/dashboard")}
            style={{
              padding: "0.75rem 1.5rem",
              borderRadius: "12px",
              border: "2px solid #e2e8f0",
              background: "white",
              color: "#475569",
              fontWeight: "600",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = "#8ec5fc";
              e.currentTarget.style.transform = "translateY(-2px)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = "#e2e8f0";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            ← Back
          </button>
        </div>

        {/* Chat Messages */}
        <div
          style={{
            background: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            height: "500px",
            overflowY: "auto",
            padding: "2rem",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
            border: "1px solid rgba(255, 255, 255, 0.8)",
            borderTop: "none",
            borderBottom: "none",
          }}
        >
          {messages.length === 0 && (
            <div
              style={{
                textAlign: "center",
                padding: "3rem 1rem",
                color: "#64748b",
              }}
            >
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>💬</div>
              <p style={{ fontSize: "1.1rem", margin: 0 }}>
                No messages yet
              </p>
              <p style={{ fontSize: "0.95rem", margin: "0.5rem 0 0 0" }}>
                Start the conversation!
              </p>
            </div>
          )}

          {messages.map((msg) => {
            const isSelf = msg.senderId === user.uid;
            return (
              <div
                key={msg.id}
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: isSelf ? "flex-end" : "flex-start",
                  gap: "0.75rem",
                  animation: "slideIn 0.3s ease",
                }}
              >
                {!isSelf && (
                  <img
                    src={"https://via.placeholder.com/40"}
                    alt={msg.senderName || "User"}
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      objectFit: "cover",
                      border: "2px solid white",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                )}
                <div
                  style={{
                    maxWidth: "70%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: isSelf ? "flex-end" : "flex-start",
                  }}
                >
                  {!isSelf && (
                    <span
                      style={{
                        fontSize: "0.8rem",
                        color: "#64748b",
                        marginBottom: "0.25rem",
                        fontWeight: "600",
                      }}
                    >
                      {msg.senderName || "Unknown"}
                    </span>
                  )}
                  <div
                    style={{
                      backgroundColor: isSelf ? "#3b82f6" : "#f1f5f9",
                      color: isSelf ? "white" : "#1e293b",
                      padding: "0.875rem 1.25rem",
                      borderRadius: isSelf
                        ? "20px 20px 4px 20px"
                        : "20px 20px 20px 4px",
                      boxShadow: isSelf
                        ? "0 4px 12px rgba(59, 130, 246, 0.3)"
                        : "0 4px 12px rgba(0, 0, 0, 0.08)",
                      wordBreak: "break-word",
                    }}
                  >
                    <span style={{ fontSize: "1rem" }}>{msg.text}</span>
                  </div>
                </div>
                {isSelf && (
                  <img
                    src={user.photoURL || "https://via.placeholder.com/40"}
                    alt={user.displayName || user.email || "Me"}
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      objectFit: "cover",
                      border: "2px solid white",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                )}
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Chat Input */}
        <form
          onSubmit={sendMessage}
          style={{
            background: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            borderRadius: "0 0 24px 24px",
            padding: "1.5rem 2rem",
            boxShadow: "0 -4px 12px rgba(0, 0, 0, 0.1)",
            border: "1px solid rgba(255, 255, 255, 0.8)",
            borderTop: "none",
            display: "flex",
            gap: "1rem",
          }}
        >
          <input
            value={newMsg}
            onChange={(e) => setNewMsg(e.target.value)}
            placeholder="Type your message..."
            style={{
              flex: 1,
              padding: "0.875rem 1.5rem",
              borderRadius: "24px",
              border: "2px solid #e2e8f0",
              fontSize: "1rem",
              outline: "none",
              backgroundColor: "#f8fafc",
              color: "#1e293b",
              transition: "all 0.2s ease",
            }}
            onFocus={(e) => {
              e.target.style.borderColor = "#8ec5fc";
              e.target.style.backgroundColor = "#fff";
            }}
            onBlur={(e) => {
              e.target.style.borderColor = "#e2e8f0";
              e.target.style.backgroundColor = "#f8fafc";
            }}
            disabled={!user}
          />
          <button
            type="submit"
            disabled={!user || !newMsg.trim()}
            style={{
              padding: "0.875rem 2rem",
              borderRadius: "24px",
              border: "none",
              background:
                !user || !newMsg.trim()
                  ? "#94a3b8"
                  : "linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)",
              color: !user || !newMsg.trim() ? "#fff" : "#1e293b",
              fontWeight: "700",
              cursor: !user || !newMsg.trim() ? "not-allowed" : "pointer",
              boxShadow:
                !user || !newMsg.trim()
                  ? "none"
                  : "0 8px 20px rgba(142, 197, 252, 0.3)",
              transition: "all 0.2s ease",
            }}
            onMouseOver={(e) => {
              if (user && newMsg.trim()) {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow =
                  "0 10px 25px rgba(142, 197, 252, 0.4)";
              }
            }}
            onMouseOut={(e) => {
              if (user && newMsg.trim()) {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 8px 20px rgba(142, 197, 252, 0.3)";
              }
            }}
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
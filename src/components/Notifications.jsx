import React, { useState, useEffect, useRef } from "react";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  updateDoc,
  doc,
  limit,
} from "firebase/firestore";
import { Bell } from "lucide-react";

export default function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // --- Fetch notifications in real time
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "notifications"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc"),
      limit(20)
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const notifs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setNotifications(notifs);
      setUnreadCount(notifs.filter((n) => !n.read).length);
    });

    return () => unsub();
  }, [user]);

  // --- Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markAsRead = async (notifId) => {
    await updateDoc(doc(db, "notifications", notifId), { read: true });
  };

  const markAllAsRead = async () => {
    const unread = notifications.filter((n) => !n.read);
    await Promise.all(
      unread.map((n) =>
        updateDoc(doc(db, "notifications", n.id), { read: true })
      )
    );
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "session":
        return "📅";
      case "message":
        return "💬";
      case "join":
        return "👋";
      case "badge":
        return "🏆";
      default:
        return "🔔";
    }
  };

  const getTimeAgo = (timestamp) => {
    if (!timestamp) return "Just now";
    const diff = (Date.now() - timestamp.toDate()) / 1000;
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <div
      ref={dropdownRef}
      style={{
        position: "relative",
        zIndex: 9999, // ensures it stays above all other UI
      }}
    >
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        style={{
          marginRight: "0.8rem",
          background: "white",
          border: "2px solid #e2e8f0",
          borderRadius: "12px",
          padding: "0.6rem 0.8rem",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "0.2s",
          position: "relative",
        }}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span
            style={{
              position: "absolute",
              top: "-4px",
              right: "-4px",
              background: "#ef4444",
              color: "white",
              fontSize: "0.7rem",
              fontWeight: "700",
              borderRadius: "50%",
              width: "18px",
              height: "18px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid white",
            }}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <div
          style={{
            position: "absolute",
            top: "120%", // slight gap below the bell icon
            right: "0",
            width: "380px",
            maxWidth: "90vw",
            background: "white",
            borderRadius: "20px",
            boxShadow: "0 20px 60px rgba(0, 0, 0, 0.25)",
            border: "2px solid #e2e8f0",
            zIndex: 99999, // 💪 absolutely ensures visibility
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "1.25rem 1.5rem",
              borderBottom: "2px solid #e2e8f0",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
            }}
          >
            <strong style={{ fontSize: "1.1rem", color: "#1e293b" }}>
              Notifications
            </strong>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                style={{
                  fontSize: "0.85rem",
                  background: "white",
                  border: "2px solid #e2e8f0",
                  borderRadius: "10px",
                  padding: "0.4rem 0.8rem",
                  cursor: "pointer",
                  fontWeight: "600",
                  color: "#475569",
                  transition: "all 0.2s ease",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = "#f1f5f9";
                  e.currentTarget.style.borderColor = "#cbd5e1";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = "white";
                  e.currentTarget.style.borderColor = "#e2e8f0";
                }}
              >
                Mark all read
              </button>
            )}
          </div>

          <div style={{ maxHeight: "400px", overflowY: "auto" }}>
            {notifications.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "3rem 1.5rem",
                  color: "#64748b",
                }}
              >
                <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>
                  🔔
                </div>
                <p style={{ margin: 0, fontWeight: "600" }}>
                  No notifications yet
                </p>
                <p
                  style={{
                    margin: "0.5rem 0 0 0",
                    fontSize: "0.9rem",
                    color: "#94a3b8",
                  }}
                >
                  You're all caught up!
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => markAsRead(n.id)}
                  style={{
                    padding: "1rem 1.5rem",
                    background: n.read ? "white" : "#f0f9ff",
                    borderBottom: "1px solid #f1f5f9",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    display: "flex",
                    gap: "1rem",
                    alignItems: "start",
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = n.read
                      ? "#f8fafc"
                      : "#e0f2fe";
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = n.read
                      ? "white"
                      : "#f0f9ff";
                  }}
                >
                  <div
                    style={{
                      fontSize: "1.5rem",
                      flexShrink: 0,
                      width: "40px",
                      height: "40px",
                      borderRadius: "50%",
                      background:
                        "linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {getNotificationIcon(n.type)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p
                      style={{
                        margin: "0 0 0.25rem 0",
                        fontWeight: n.read ? "500" : "700",
                        color: "#1e293b",
                        fontSize: "0.95rem",
                        lineHeight: "1.4",
                      }}
                    >
                      {n.message}
                    </p>
                    <small
                      style={{
                        color: "#64748b",
                        fontSize: "0.8rem",
                        fontWeight: "500",
                      }}
                    >
                      {getTimeAgo(n.createdAt)}
                    </small>
                  </div>
                  {!n.read && (
                    <div
                      style={{
                        width: "8px",
                        height: "8px",
                        borderRadius: "50%",
                        background: "#3b82f6",
                        flexShrink: 0,
                        marginTop: "0.5rem",
                      }}
                    />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

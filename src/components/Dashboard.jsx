import React, { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext.jsx";
import { db } from "../firebase.js";
import {
  collection,
  doc,
  getDoc,
  addDoc,
  updateDoc,
  arrayUnion,
  serverTimestamp,
  onSnapshot,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import Notifications from "../components/Notifications";
import PomodoroTimer from "../components/PomodoroTimer";
import {
  createNotification,
  notifyGroupMembers,
} from "../lib/notificationHelper";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [message, setMessage] = useState("");
  const [createdGroupId, setCreatedGroupId] = useState("");
  const [userName, setUserName] = useState("");
  const [members, setMembers] = useState({});
  const [loading, setLoading] = useState(false);
  const [showTimer, setShowTimer] = useState(false);
  const navigate = useNavigate();

  // Fetch user name
  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(doc(db, "users", user.uid), (snap) => {
      if (snap.exists()) {
        setUserName(snap.data().name || "");
      }
    });
    return () => unsub();
  }, [user]);

  // Fetch groups joined by user
  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(doc(db, "users", user.uid), async (snap) => {
      if (snap.exists()) {
        const joined = snap.data().joinedGroups || [];
        const groupData = [];
        for (let gid of joined) {
          const gRef = doc(db, "groups", gid);
          const gSnap = await getDoc(gRef);
          if (gSnap.exists()) {
            groupData.push({ id: gid, ...gSnap.data() });
          }
        }
        setGroups(groupData);
      }
    });
    return () => unsub();
  }, [user]);

  // Fetch members of each group
  useEffect(() => {
    async function fetchMembers() {
      const allMembers = {};
      for (let g of groups) {
        const data = [];
        for (let uid of g.members || []) {
          const snap = await getDoc(doc(db, "users", uid));
          if (snap.exists()) {
            data.push({ id: uid, ...snap.data() });
          }
        }
        allMembers[g.id] = data;
      }
      setMembers(allMembers);
    }
    if (groups.length) fetchMembers();
  }, [groups]);

  // Create a group
  async function handleCreateGroup(e) {
    e.preventDefault();
    if (!groupName) return;
    setLoading(true);
    try {
      const groupRef = await addDoc(collection(db, "groups"), {
        name: groupName,
        members: [user.uid],
        createdAt: serverTimestamp(),
      });

      await updateDoc(groupRef, { id: groupRef.id });

      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        joinedGroups: arrayUnion(groupRef.id),
      });

      await createNotification(
        user.uid,
        `You created a new group: ${groupName}`,
        "general"
      );

      setGroupName("");
      setCreatedGroupId(groupRef.id);
      setMessage("✅ Group created successfully!");
      setTimeout(() => {
        setMessage("");
        setCreatedGroupId("");
      }, 5000);
    } catch (err) {
      setMessage("❌ Failed to create group");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setLoading(false);
    }
  }

  // Join an existing group
  async function handleJoinGroup(e) {
    e.preventDefault();
    if (!joinCode) return;
    setLoading(true);
    try {
      const groupRef = doc(db, "groups", joinCode);
      const snap = await getDoc(groupRef);
      if (snap.exists()) {
        const groupData = snap.data();

        await updateDoc(groupRef, {
          members: arrayUnion(user.uid),
        });

        const userRef = doc(db, "users", user.uid);
        await updateDoc(userRef, {
          joinedGroups: arrayUnion(joinCode),
        });

        await notifyGroupMembers(
          joinCode,
          groupData.members,
          `${userName || user.email} joined ${groupData.name}`,
          "join",
          user.uid
        );

        setJoinCode("");
        setMessage("✅ Joined group successfully!");
        setTimeout(() => setMessage(""), 3000);
      } else {
        setMessage("❌ Invalid group code.");
        setTimeout(() => setMessage(""), 3000);
      }
    } catch (err) {
      setMessage("❌ Failed to join group");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setLoading(false);
    }
  }

  if (!user)
    return (
      <p
        style={{
          textAlign: "center",
          marginTop: "3rem",
          fontSize: "1.1rem",
          color: "#64748b",
        }}
      >
        Please log in
      </p>
    );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #ba44edff 0%, #fed6e3 100%)",
        padding: "2rem",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        {/* Header */}
        <header
          style={{
            background: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            borderRadius: "24px",
            padding: "2rem",
            marginBottom: "2rem",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.1)",
            border: "1px solid rgba(255, 255, 255, 0.8)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem",
            position: "relative",
            zIndex: 10, // ensures Notifications appear above cards
          }}
        >
          <div>
            <h1
              style={{
                fontSize: "2.25rem",
                fontWeight: "800",
                color: "#1e293b",
                margin: "0 0 0.5rem 0",
                letterSpacing: "-0.5px",
              }}
            >
              📚 StudyBuddy
            </h1>
            <p style={{ color: "#64748b", margin: 0, fontSize: "1.05rem" }}>
              Welcome back, <strong>{userName || user.email}</strong>
            </p>
          </div>

          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              alignItems: "center",
              flexWrap: "wrap",
              position: "relative",
              zIndex: 20,
            }}
          >
            <button
              onClick={() => setShowTimer(!showTimer)}
              style={{
                padding: "0.75rem 1.5rem",
                borderRadius: "16px",
                border: "2px solid #e2e8f0",
                background: "white",
                color: "#475569",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              ⏱️ Timer
            </button>

            <button
              onClick={() => navigate("/analytics")}
              style={{
                padding: "0.75rem 1.5rem",
                borderRadius: "16px",
                border: "2px solid #e2e8f0",
                background: "white",
                color: "#475569",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              📊 Analytics
            </button>

            <button
              onClick={() => navigate("/tasks")}
              style={{
                padding: "0.75rem 1.5rem",
                borderRadius: "16px",
                border: "2px solid #e2e8f0",
                background: "white",
                color: "#475569",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              ✅ Tasks
            </button>

            <Notifications />

            <button
              onClick={() => navigate("/profile")}
              style={{
                padding: "0.75rem 1.5rem",
                borderRadius: "16px",
                border: "2px solid #e2e8f0",
                background: "white",
                color: "#475569",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              My Profile
            </button>

            <button
              onClick={logout}
              style={{
                padding: "0.75rem 1.5rem",
                borderRadius: "16px",
                border: "none",
                background:
                  "linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)",
                color: "white",
                fontWeight: "600",
                cursor: "pointer",
                boxShadow: "0 4px 12px rgba(255, 107, 107, 0.3)",
              }}
            >
              Logout
            </button>
          </div>
        </header>

        {/* Pomodoro Timer */}
        {showTimer && (
          <div style={{ marginBottom: "2rem" }}>
            <PomodoroTimer />
          </div>
        )}

        {/* Messages */}
        {message && (
          <div
            style={{
              padding: "1rem",
              borderRadius: "16px",
              backgroundColor: message.startsWith("❌")
                ? "#fee2e2"
                : "#dcfce7",
              border: message.startsWith("❌")
                ? "1px solid #fca5a5"
                : "1px solid #86efac",
              marginBottom: "1.5rem",
              textAlign: "center",
            }}
          >
            <p
              style={{
                color: message.startsWith("❌") ? "#dc2626" : "#16a34a",
                fontWeight: "600",
                margin: 0,
              }}
            >
              {message}
            </p>
          </div>
        )}

        {/* Show Created Group ID */}
{createdGroupId && (
  <div
    style={{
      padding: "1.5rem",
      borderRadius: "16px",
      backgroundColor: "#dbeafe",
      border: "1px solid #93c5fd",
      marginBottom: "1.5rem",
      textAlign: "center",
    }}
  >
    <p style={{ color: "#1e40af", fontWeight: "600", margin: 0 }}>
      🔑 Your new group ID: <strong>{createdGroupId}</strong>
    </p>
    <p
      style={{
        color: "#64748b",
        fontSize: "0.9rem",
        margin: "0.5rem 0 0 0",
      }}
    >
      Share this code with others to invite them
    </p>
  </div>
)}

{/* Create / Join Forms */}
<div
  style={{
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "1.5rem",
    marginBottom: "2rem",
  }}
>
  {/* Create Group Form */}
  <div
    style={{
      background: "rgba(255, 255, 255, 0.95)",
      backdropFilter: "blur(20px)",
      borderRadius: "24px",
      padding: "2rem",
      boxShadow: "0 10px 30px rgba(0, 0, 0, 0.1)",
      border: "1px solid rgba(255, 255, 255, 0.8)",
    }}
  >
    <h3
      style={{
        fontSize: "1.25rem",
        fontWeight: "700",
        color: "#1e293b",
        marginBottom: "1.5rem",
      }}
    >
      Create New Group
    </h3>

    <form
      onSubmit={handleCreateGroup}
      style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
    >
      <input
        type="text"
        value={groupName}
        onChange={(e) => setGroupName(e.target.value)}
        placeholder="Enter group name"
        required
        style={{
          width: "100%",
          padding: "0.875rem 1.25rem",
          borderRadius: "16px",
          border: "2px solid #e2e8f0",
          fontSize: "1rem",
          outline: "none",
          backgroundColor: "#f8fafc",
          color: "#1e293b",
          transition: "all 0.2s ease",
          boxSizing: "border-box",
        }}
        onFocus={(e) => {
          e.target.style.borderColor = "#a8edea";
          e.target.style.backgroundColor = "#fff";
        }}
        onBlur={(e) => {
          e.target.style.borderColor = "#e2e8f0";
          e.target.style.backgroundColor = "#f8fafc";
        }}
      />

      <button
        type="submit"
        disabled={loading}
        style={{
          padding: "0.875rem",
          borderRadius: "16px",
          background: loading
            ? "#94a3b8"
            : "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
          color: loading ? "#fff" : "#475569",
          border: "none",
          fontWeight: "700",
          cursor: loading ? "not-allowed" : "pointer",
          boxShadow: loading
            ? "none"
            : "0 8px 20px rgba(168, 237, 234, 0.3)",
          transition: "all 0.2s ease",
        }}
        onMouseOver={(e) => {
          if (!loading) {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow =
              "0 10px 25px rgba(168, 237, 234, 0.4)";
          }
        }}
        onMouseOut={(e) => {
          if (!loading) {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow =
              "0 8px 20px rgba(168, 237, 234, 0.3)";
          }
        }}
      >
        {loading ? "Creating..." : "Create Group"}
      </button>
    </form>
  </div>

  {/* Join Group Form */}
  <div
    style={{
      background: "rgba(255, 255, 255, 0.95)",
      backdropFilter: "blur(20px)",
      borderRadius: "24px",
      padding: "2rem",
      boxShadow: "0 10px 30px rgba(0, 0, 0, 0.1)",
      border: "1px solid rgba(255, 255, 255, 0.8)",
    }}
  >
    <h3
      style={{
        fontSize: "1.25rem",
        fontWeight: "700",
        color: "#1e293b",
        marginBottom: "1.5rem",
      }}
    >
      Join Existing Group
    </h3>

    <form
      onSubmit={handleJoinGroup}
      style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
    >
      <input
        type="text"
        value={joinCode}
        onChange={(e) => setJoinCode(e.target.value)}
        placeholder="Enter group code"
        required
        style={{
          width: "100%",
          padding: "0.875rem 1.25rem",
          borderRadius: "16px",
          border: "2px solid #e2e8f0",
          fontSize: "1rem",
          outline: "none",
          backgroundColor: "#f8fafc",
          color: "#1e293b",
          transition: "all 0.2s ease",
          boxSizing: "border-box",
        }}
        onFocus={(e) => {
          e.target.style.borderColor = "#fed6e3";
          e.target.style.backgroundColor = "#fff";
        }}
        onBlur={(e) => {
          e.target.style.borderColor = "#e2e8f0";
          e.target.style.backgroundColor = "#f8fafc";
        }}
      />

      <button
        type="submit"
        disabled={loading}
        style={{
          padding: "0.875rem",
          borderRadius: "16px",
          background: loading
            ? "#94a3b8"
            : "linear-gradient(135deg, #fed6e3 0%, #a8edea 100%)",
          color: loading ? "#fff" : "#475569",
          border: "none",
          fontWeight: "700",
          cursor: loading ? "not-allowed" : "pointer",
          boxShadow: loading
            ? "none"
            : "0 8px 20px rgba(254, 214, 227, 0.3)",
          transition: "all 0.2s ease",
        }}
        onMouseOver={(e) => {
          if (!loading) {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow =
              "0 10px 25px rgba(254, 214, 227, 0.4)";
          }
        }}
        onMouseOut={(e) => {
          if (!loading) {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow =
              "0 8px 20px rgba(254, 214, 227, 0.3)";
          }
        }}
      >
        {loading ? "Joining..." : "Join Group"}
      </button>
    </form>
  </div>
</div>

{/* Groups List */}
<div
  style={{
    background: "rgba(255, 255, 255, 0.95)",
    backdropFilter: "blur(20px)",
    borderRadius: "24px",
    padding: "2rem",
    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.1)",
    border: "1px solid rgba(255, 255, 255, 0.8)",
  }}
>
  <h2
    style={{
      fontSize: "1.75rem",
      fontWeight: "700",
      color: "#1e293b",
      marginBottom: "1.5rem",
    }}
  >
    Your Groups
  </h2>

  {!groups.length && (
    <div
      style={{
        textAlign: "center",
        padding: "3rem 1rem",
        color: "#64748b",
      }}
    >
      <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>👥</div>
      <p style={{ fontSize: "1.1rem", margin: 0 }}>
        You haven't joined any groups yet
      </p>
      <p style={{ fontSize: "0.95rem", margin: "0.5rem 0 0 0" }}>
        Create a new group or join one using a code
      </p>
    </div>
  )}

  <div
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
      gap: "1.5rem",
    }}
  >
    {groups.map((g, idx) => (
      <div
        key={g.id}
        style={{
          background: "white",
          borderRadius: "20px",
          padding: "1.5rem",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
          border: "2px solid #f1f5f9",
          borderLeft: `6px solid hsl(${(idx * 44) % 360}, 70%, 60%)`,
          transition: "all 0.3s ease",
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.transform = "translateY(-4px)";
          e.currentTarget.style.boxShadow =
            "0 8px 20px rgba(0, 0, 0, 0.12)";
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.transform = "translateY(0)";
          e.currentTarget.style.boxShadow =
            "0 4px 12px rgba(0, 0, 0, 0.08)";
        }}
      >
        {/* Group Header */}
        <div
          style={{
            display: "flex",
            alignItems: "start",
            gap: "1rem",
            marginBottom: "1rem",
          }}
        >
          <img
            src={`https://api.dicebear.com/7.x/personas/svg?seed=${g.id}`}
            alt="group avatar"
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "16px",
              boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
            }}
          />
          <div style={{ flex: 1 }}>
            <h3
              style={{
                fontSize: "1.25rem",
                fontWeight: "700",
                color: "#1e293b",
                margin: "0 0 0.25rem 0",
              }}
            >
              {g.name}
            </h3>
            <p
              style={{
                fontSize: "0.85rem",
                color: "#64748b",
                margin: 0,
              }}
            >
              ID: {g.id}
            </p>
          </div>
        </div>

        {/* Members */}
        <div style={{ marginBottom: "1rem" }}>
          <p
            style={{
              fontSize: "0.9rem",
              fontWeight: "600",
              color: "#475569",
              marginBottom: "0.75rem",
            }}
          >
            Members ({(members[g.id] || []).length})
          </p>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.75rem",
            }}
          >
            {(members[g.id] || []).map((m) => (
              <div
                key={m.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.5rem 0.75rem",
                  background: "#f8fafc",
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                }}
              >
                <img
                  src={m.photoURL || "https://via.placeholder.com/24"}
                  alt={m.name}
                  style={{
                    width: "24px",
                    height: "24px",
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />
                <span
                  style={{
                    fontSize: "0.85rem",
                    color: "#475569",
                    fontWeight: "500",
                  }}
                >
                  {m.name || "Unknown"}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <button
            onClick={() => navigate(`/groups/${g.id}/calendar`)}
            style={{
              flex: 1,
              minWidth: "120px",
              padding: "0.75rem",
              borderRadius: "12px",
              border: "2px solid #e2e8f0",
              background: "white",
              color: "#475569",
              fontWeight: "600",
              cursor: "pointer",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = "#3b82f6";
              e.currentTarget.style.color = "#3b82f6";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = "#e2e8f0";
              e.currentTarget.style.color = "#475569";
            }}
          >
            📅 Calendar
          </button>

          <button
            onClick={() => navigate(`/groups/${g.id}/chat`)}
            style={{
              flex: 1,
              minWidth: "120px",
              padding: "0.75rem",
              borderRadius: "12px",
              border: "2px solid #e2e8f0",
              background: "white",
              color: "#475569",
              fontWeight: "600",
              cursor: "pointer",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = "#10b981";
              e.currentTarget.style.color = "#10b981";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = "#e2e8f0";
              e.currentTarget.style.color = "#475569";
            }}
          >
            💬 Chat
          </button>

          <button
            onClick={() => navigate(`/groups/${g.id}/notes`)}
            style={{
              flex: 1,
              minWidth: "120px",
              padding: "0.75rem",
              borderRadius: "12px",
              border: "2px solid #e2e8f0",
              background: "white",
              color: "#475569",
              fontWeight: "600",
              cursor: "pointer",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.borderColor = "#f59e0b";
              e.currentTarget.style.color = "#f59e0b";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.borderColor = "#e2e8f0";
              e.currentTarget.style.color = "#475569";
            }}
          >
            📚 Notes
          </button>
        </div>
      </div>
    ))}
  </div>
</div>

      </div>
    </div>
  );
}

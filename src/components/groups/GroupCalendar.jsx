import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../../firebase";
import {
  addDoc,
  collection,
  serverTimestamp,
  onSnapshot,
  query,
  orderBy,
  updateDoc,
  doc,
} from "firebase/firestore";
import { useAuth } from "../../contexts/AuthContext";

export default function GroupCalendar() {
  const { groupId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [sessions, setSessions] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) navigate("/login");
  }, [user, navigate]);

  useEffect(() => {
    if (!groupId) return;

    const q = query(
      collection(db, "groups", groupId, "sessions"),
      orderBy("createdAt", "desc")
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setSessions(data);
    });

    return () => unsub();
  }, [groupId]);

  async function handleAdd(e) {
    e.preventDefault();
    if (!title || !date || !time) return;
    setLoading(true);

    try {
      const docRef = await addDoc(collection(db, "groups", groupId, "sessions"), {
        title,
        date,
        time,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });

      const domain = "meet.jit.si";
      const roomName = `${groupId}_${docRef.id}`;
      const callURL = `https://${domain}/${roomName}`;

      await updateDoc(doc(db, "groups", groupId, "sessions", docRef.id), {
        id: docRef.id,
        roomName,
        callURL,
      });

      setMessage("✅ Session scheduled successfully!");
      setTimeout(() => setMessage(""), 3000);

      setTitle("");
      setDate("");
      setTime("");
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to schedule session.");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 100%)",
        padding: "2rem",
      }}
    >
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            background: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            borderRadius: "24px",
            padding: "1.5rem 2rem",
            marginBottom: "2rem",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.1)",
            border: "1px solid rgba(255, 255, 255, 0.8)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                background: "linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.5rem",
                boxShadow: "0 4px 12px rgba(253, 203, 110, 0.3)",
              }}
            >
              📅
            </div>
            <h2
              style={{
                fontSize: "1.75rem",
                fontWeight: "700",
                color: "#1e293b",
                margin: 0,
              }}
            >
              Study Sessions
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
              e.currentTarget.style.borderColor = "#fdcb6e";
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

        {/* Create Session Form */}
        <div
          style={{
            background: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            borderRadius: "24px",
            padding: "2rem",
            marginBottom: "2rem",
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
            Schedule New Session
          </h3>
          <form
            onSubmit={handleAdd}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "1.25rem",
            }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  color: "#475569",
                  fontWeight: "600",
                  fontSize: "0.9rem",
                }}
              >
                Session Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Math Study Group"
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
                  e.target.style.borderColor = "#fdcb6e";
                  e.target.style.backgroundColor = "#fff";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e2e8f0";
                  e.target.style.backgroundColor = "#f8fafc";
                }}
              />
            </div>
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  color: "#475569",
                  fontWeight: "600",
                  fontSize: "0.9rem",
                }}
              >
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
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
                  e.target.style.borderColor = "#fdcb6e";
                  e.target.style.backgroundColor = "#fff";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e2e8f0";
                  e.target.style.backgroundColor = "#f8fafc";
                }}
              />
            </div>
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  color: "#475569",
                  fontWeight: "600",
                  fontSize: "0.9rem",
                }}
              >
                Time
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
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
                  e.target.style.borderColor = "#fdcb6e";
                  e.target.style.backgroundColor = "#fff";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e2e8f0";
                  e.target.style.backgroundColor = "#f8fafc";
                }}
              />
            </div>
            <div style={{ display: "flex", alignItems: "flex-end" }}>
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "0.875rem",
                  borderRadius: "16px",
                  border: "none",
                  background: loading
                    ? "#94a3b8"
                    : "linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 100%)",
                  color: loading ? "#fff" : "#1e293b",
                  fontWeight: "700",
                  cursor: loading ? "not-allowed" : "pointer",
                  boxShadow: loading
                    ? "none"
                    : "0 8px 20px rgba(253, 203, 110, 0.3)",
                  transition: "all 0.2s ease",
                }}
                onMouseOver={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow =
                      "0 10px 25px rgba(253, 203, 110, 0.4)";
                  }
                }}
                onMouseOut={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow =
                      "0 8px 20px rgba(253, 203, 110, 0.3)";
                  }
                }}
              >
                {loading ? "Creating..." : "Add Session"}
              </button>
            </div>
          </form>
        </div>

        {/* Sessions List */}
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
            Upcoming Sessions
          </h3>

          {sessions.length === 0 && (
            <div
              style={{
                textAlign: "center",
                padding: "3rem 1rem",
                color: "#64748b",
              }}
            >
              <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>📅</div>
              <p style={{ fontSize: "1.1rem", margin: 0 }}>
                No sessions scheduled yet
              </p>
              <p style={{ fontSize: "0.95rem", margin: "0.5rem 0 0 0" }}>
                Create your first study session above
              </p>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {sessions.map((s) => (
              <div
                key={s.id}
                style={{
                  background: "white",
                  borderRadius: "16px",
                  padding: "1.5rem",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
                  border: "2px solid #f1f5f9",
                  borderLeft: "6px solid #fdcb6e",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "1rem",
                  transition: "all 0.3s ease",
                  flexWrap: "wrap",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = "translateX(4px)";
                  e.currentTarget.style.boxShadow =
                    "0 8px 20px rgba(0, 0, 0, 0.12)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = "translateX(0)";
                  e.currentTarget.style.boxShadow =
                    "0 4px 12px rgba(0, 0, 0, 0.08)";
                }}
              >
                <div style={{ flex: 1 }}>
                  <h4
                    style={{
                      fontSize: "1.15rem",
                      fontWeight: "700",
                      color: "#1e293b",
                      margin: "0 0 0.5rem 0",
                    }}
                  >
                    {s.title}
                  </h4>
                  <div
                    style={{
                      display: "flex",
                      gap: "1.5rem",
                      flexWrap: "wrap",
                      fontSize: "0.9rem",
                      color: "#64748b",
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      📅 {s.date}
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      ⏰ {s.time}
                    </span>
                  </div>
                </div>

                {s.callURL && (
                  <button
                    onClick={() =>
                      navigate(`/groups/${groupId}/sessions/${s.id}/call`)
                    }
                    style={{
                      padding: "0.875rem 1.75rem",
                      borderRadius: "16px",
                      border: "none",
                      background:
                        "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                      color: "white",
                      fontWeight: "700",
                      cursor: "pointer",
                      boxShadow: "0 4px 12px rgba(16, 185, 129, 0.3)",
                      transition: "all 0.2s ease",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow =
                        "0 6px 16px rgba(16, 185, 129, 0.4)";
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow =
                        "0 4px 12px rgba(16, 185, 129, 0.3)";
                    }}
                  >
                    📞 Join Call
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { joinGroupByCode } from "../../lib/groups";

export default function JoinGroup() {
  const { user } = useAuth();
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const groupId = await joinGroupByCode(code, user.uid);
      setMessage(`Successfully joined group! (id: ${groupId})`);
      setCode("");
    } catch (err) {
      setMessage("Group not found.");
    }
  }

  return (
    <div className="dashboard-container" style={{ paddingTop: "3rem" }}>
      <div
        className="glass-card"
        style={{
          maxWidth: "400px",
          margin: "0 auto",
          padding: "2rem",
          borderRadius: "24px",
          boxShadow: "0 8px 30px rgba(0, 0, 0, 0.12)",
          background: "rgba(255, 255, 255, 0.4)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          border: "1px solid rgba(255, 255, 255, 0.6)",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <h2
          style={{
            fontSize: "1.5rem",
            fontWeight: "700",
            marginBottom: "1rem",
            color: "#1e293b",
          }}
        >
          Join a Group
        </h2>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Enter Invite Code"
            required
            style={{
              padding: "0.5rem 1rem",
              borderRadius: "12px",
              border: "none",
              boxShadow: "inset 0 0 8px rgba(0, 0, 0, 0.1)",
              fontSize: "1rem",
              outline: "none",
              backgroundColor: "#dbeafe",
              color: "#1e293b",
            }}
          />
          <button
            type="submit"
            style={{
              background:
                "linear-gradient(60deg, #22c55e, #16a34a)",
              color: "white",
              padding: "0.75rem",
              borderRadius: "24px",
              fontWeight: "700",
              border: "none",
              cursor: "pointer",
              boxShadow: "0 8px 15px rgba(34, 197, 94, 0.6)",
              transition: "background 0.3s ease",
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = "linear-gradient(60deg, #16a34a, #22c55e)")}
            onMouseOut={(e) => (e.currentTarget.style.background = "linear-gradient(60deg, #22c55e, #16a34a)")}
          >
            Join Group
          </button>
        </form>
        {message && (
          <p
            style={{
              marginTop: "1rem",
              textAlign: "center",
              color: message.startsWith("Successfully") ? "#15803d" : "#b91c1c",
              fontWeight: "600",
            }}
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

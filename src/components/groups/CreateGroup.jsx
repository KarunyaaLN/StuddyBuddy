import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { createGroup } from "../../lib/groups";

export default function CreateGroup() {
  const { user } = useAuth();
  const [groupName, setGroupName] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const { accessCode } = await createGroup(groupName, user.uid);
      setAccessCode(accessCode);
      setMessage(`Group created! Share this code: ${accessCode}`);
      setGroupName("");
    } catch (err) {
      console.error(err);
      setMessage("Error creating group");
    }
  }

  return (
    <div
      className="dashboard-container"
      style={{ maxWidth: "400px", margin: "3rem auto", padding: "2rem" }}
    >
      <div
        className="glass-card"
        style={{
          borderRadius: "24px",
          boxShadow: "0 8px 30px rgba(0, 0, 0, 0.12)",
          background: "rgba(255, 255, 255, 0.4)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          border: "1px solid rgba(255, 255, 255, 0.6)",
          padding: "2rem",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <h2
          style={{
            fontSize: "1.5rem",
            fontWeight: "700",
            marginBottom: "1.5rem",
            color: "#1e293b",
            textAlign: "center",
          }}
        >
          Create a Study Group
        </h2>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <input
            type="text"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="Group Name"
            required
            style={{
              padding: "0.6rem 1rem",
              borderRadius: "12px",
              border: "none",
              boxShadow: "inset 0 0 8px rgba(0,0,0,0.1)",
              fontSize: "1rem",
              outline: "none",
              backgroundColor: "#dbeafe",
              color: "#1e293b",
            }}
          />
          <button
            type="submit"
            style={{
              padding: "0.75rem",
              borderRadius: "24px",
              background: "linear-gradient(60deg, #3b82f6, #2563eb)",
              color: "white",
              border: "none",
              fontWeight: "700",
              cursor: "pointer",
              boxShadow: "0 8px 15px rgba(59, 130, 246, 0.6)",
              transition: "background 0.3s ease",
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = "linear-gradient(60deg, #2563eb, #3b82f6)")}
            onMouseOut={(e) => (e.currentTarget.style.background = "linear-gradient(60deg, #3b82f6, #2563eb)")}
          >
            Create Group
          </button>
        </form>
        {message && (
          <p
            style={{
              marginTop: "1rem",
              textAlign: "center",
              color: message.startsWith("Error") ? "#b91c1c" : "#15803d",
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

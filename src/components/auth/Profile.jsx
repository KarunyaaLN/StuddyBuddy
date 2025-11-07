import React, { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { db } from "../../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      const ref = doc(db, "users", user.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        setName(data.name || "");
        setBio(data.bio || "");
      }
    };
    fetchData();
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      await updateDoc(doc(db, "users", user.uid), {
        name,
        bio,
      });
      setMessage("Profile updated successfully!");
      setMessageType("success");
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setMessage("Failed to update profile");
      setMessageType("error");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setLoading(false);
    }
  };

  if (!user)
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundImage: "url('/bg1.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <p style={{ color: "white", fontSize: "1.2rem" }}>
          Please log in to view your profile.
        </p>
      </div>
    );

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        backgroundImage: "url('/bg1.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        padding: "2rem",
        position: "relative",
      }}
    >
      {/* Overlay */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0, 0, 0, 0.4)",
          backdropFilter: "blur(8px)",
        }}
      />

      <div
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: "700px",
          margin: "0 auto",
        }}
      >
        {/* Back Button */}
        <button
          onClick={() => navigate("/dashboard")}
          style={{
            marginBottom: "2rem",
            padding: "0.875rem 1.75rem",
            borderRadius: "16px",
            border: "none",
            background: "rgba(255, 255, 255, 0.95)",
            color: "#1e293b",
            fontWeight: "700",
            cursor: "pointer",
            boxShadow: "0 8px 25px rgba(0, 0, 0, 0.3)",
            transition: "all 0.3s ease",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            fontSize: "1rem",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 12px 35px rgba(0, 0, 0, 0.4)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 8px 25px rgba(0, 0, 0, 0.3)";
          }}
        >
          ← Back to Dashboard
        </button>

        {/* Profile Card */}
        <div
          style={{
            background: "rgba(255, 255, 255, 0.98)",
            backdropFilter: "blur(20px)",
            borderRadius: "32px",
            padding: "3rem",
            boxShadow: "0 30px 80px rgba(0, 0, 0, 0.5)",
            border: "1px solid rgba(255, 255, 255, 0.9)",
          }}
        >
          {/* Profile Header */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              marginBottom: "3rem",
            }}
          >
            <div
              style={{
                width: "140px",
                height: "140px",
                borderRadius: "50%",
                background: "linear-gradient(135deg, #14b8a6 0%, #06b6d4 50%, #3b82f6 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "4.5rem",
                marginBottom: "1.5rem",
                boxShadow: "0 15px 40px rgba(20, 184, 166, 0.4)",
                border: "5px solid white",
                animation: "float 3s ease-in-out infinite",
              }}
            >
              {name ? name.charAt(0).toUpperCase() : "👤"}
            </div>
            <h1
              style={{
                fontSize: "2.5rem",
                fontWeight: "900",
                background: "linear-gradient(135deg, #14b8a6 0%, #06b6d4 50%, #3b82f6 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                margin: "0 0 0.5rem 0",
                letterSpacing: "-1px",
              }}
            >
              My Profile
            </h1>
            <p
              style={{
                color: "#64748b",
                fontSize: "1.05rem",
                margin: 0,
                fontWeight: "500",
              }}
            >
              {user.email}
            </p>
          </div>

          {/* Success/Error Message */}
          {message && (
            <div
              style={{
                padding: "1rem 1.25rem",
                borderRadius: "16px",
                backgroundColor:
                  messageType === "success" ? "#f0fdf4" : "#fef2f2",
                border:
                  messageType === "success"
                    ? "2px solid #86efac"
                    : "2px solid #fca5a5",
                marginBottom: "2rem",
                animation: "slideDown 0.3s ease",
              }}
            >
              <p
                style={{
                  color: messageType === "success" ? "#16a34a" : "#dc2626",
                  fontSize: "0.95rem",
                  fontWeight: "600",
                  margin: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <span style={{ fontSize: "1.25rem" }}>
                  {messageType === "success" ? "✅" : "⚠️"}
                </span>
                {message}
              </p>
            </div>
          )}

          {/* Profile Form */}
          <form onSubmit={handleSave}>
            <div style={{ marginBottom: "2rem" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "0.75rem",
                  color: "#1e293b",
                  fontWeight: "700",
                  fontSize: "1rem",
                  letterSpacing: "0.3px",
                }}
              >
                Display Name
              </label>
              <div style={{ position: "relative" }}>
                <span
                  style={{
                    position: "absolute",
                    left: "1.25rem",
                    top: "1.25rem",
                    fontSize: "1.25rem",
                    zIndex: 1,
                  }}
                >
                  ✨
                </span>
                <input
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "1.125rem 1.25rem 1.125rem 3.5rem",
                    borderRadius: "16px",
                    border: "2px solid #e2e8f0",
                    fontSize: "1.05rem",
                    outline: "none",
                    backgroundColor: "#f8fafc",
                    color: "#1e293b",
                    transition: "all 0.3s ease",
                    boxSizing: "border-box",
                    fontWeight: "500",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#14b8a6";
                    e.target.style.backgroundColor = "#fff";
                    e.target.style.boxShadow =
                      "0 0 0 4px rgba(20, 184, 166, 0.1)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#e2e8f0";
                    e.target.style.backgroundColor = "#f8fafc";
                    e.target.style.boxShadow = "none";
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: "2.5rem" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "0.75rem",
                  color: "#1e293b",
                  fontWeight: "700",
                  fontSize: "1rem",
                  letterSpacing: "0.3px",
                }}
              >
                Bio
              </label>
              <div style={{ position: "relative" }}>
                <span
                  style={{
                    position: "absolute",
                    left: "1.25rem",
                    top: "1.25rem",
                    fontSize: "1.25rem",
                    zIndex: 1,
                  }}
                >
                  📝
                </span>
                <textarea
                  placeholder="Tell us about yourself..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={5}
                  style={{
                    width: "100%",
                    padding: "1.125rem 1.25rem 1.125rem 3.5rem",
                    borderRadius: "16px",
                    border: "2px solid #e2e8f0",
                    fontSize: "1.05rem",
                    outline: "none",
                    backgroundColor: "#f8fafc",
                    color: "#1e293b",
                    resize: "vertical",
                    transition: "all 0.3s ease",
                    boxSizing: "border-box",
                    fontFamily: "inherit",
                    fontWeight: "500",
                    lineHeight: "1.6",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#14b8a6";
                    e.target.style.backgroundColor = "#fff";
                    e.target.style.boxShadow =
                      "0 0 0 4px rgba(20, 184, 166, 0.1)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#e2e8f0";
                    e.target.style.backgroundColor = "#f8fafc";
                    e.target.style.boxShadow = "none";
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "1.25rem",
                borderRadius: "16px",
                border: "none",
                background: loading
                  ? "#94a3b8"
                  : "linear-gradient(135deg, #14b8a6 0%, #06b6d4 50%, #3b82f6 100%)",
                color: "white",
                fontSize: "1.15rem",
                fontWeight: "700",
                cursor: loading ? "not-allowed" : "pointer",
                boxShadow: loading
                  ? "none"
                  : "0 12px 30px rgba(20, 184, 166, 0.4)",
                transition: "all 0.3s ease",
              }}
              onMouseOver={(e) => {
                if (!loading) {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow =
                    "0 16px 40px rgba(20, 184, 166, 0.5)";
                }
              }}
              onMouseOut={(e) => {
                if (!loading) {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow =
                    "0 12px 30px rgba(20, 184, 166, 0.4)";
                }
              }}
            >
              {loading ? (
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem",
                  }}
                >
                  <span
                    style={{
                      width: "20px",
                      height: "20px",
                      border: "3px solid rgba(255,255,255,0.3)",
                      borderTop: "3px solid white",
                      borderRadius: "50%",
                      animation: "spin 1s linear infinite",
                    }}
                  />
                  Saving Changes...
                </span>
              ) : (
                "Save Profile"
              )}
            </button>
          </form>

          {/* Stats Section */}
          <div
            style={{
              marginTop: "3rem",
              paddingTop: "2rem",
              borderTop: "2px solid #e2e8f0",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: "1.5rem",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  fontSize: "2.5rem",
                  fontWeight: "800",
                  background:
                    "linear-gradient(135deg, #14b8a6 0%, #06b6d4 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                0
              </div>
              <p
                style={{
                  color: "#64748b",
                  fontSize: "0.9rem",
                  margin: "0.5rem 0 0 0",
                  fontWeight: "600",
                }}
              >
                Study Hours
              </p>
            </div>
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  fontSize: "2.5rem",
                  fontWeight: "800",
                  background: "linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                0
              </div>
              <p
                style={{
                  color: "#64748b",
                  fontSize: "0.9rem",
                  margin: "0.5rem 0 0 0",
                  fontWeight: "600",
                }}
              >
                Tasks Done
              </p>
            </div>
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  fontSize: "2.5rem",
                  fontWeight: "800",
                  background: "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                0
              </div>
              <p
                style={{
                  color: "#64748b",
                  fontSize: "0.9rem",
                  margin: "0.5rem 0 0 0",
                  fontWeight: "600",
                }}
              >
                Groups Joined
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>
        {`
          @keyframes float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
          }
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          @keyframes slideDown {
            from {
              opacity: 0;
              transform: translateY(-10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}
      </style>
    </div>
  );
}
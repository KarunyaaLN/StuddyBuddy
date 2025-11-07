import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate, Link } from "react-router-dom";

export default function Signup() {
  const { signup } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await signup(email, password, name);
      navigate("/dashboard");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        backgroundImage: "url('/bg1.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        position: "relative",
      }}
    >
      {/* Overlay for better readability */}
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

      {/* Signup Card */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          maxWidth: "480px",
          background: "rgba(255, 255, 255, 0.98)",
          backdropFilter: "blur(20px)",
          borderRadius: "32px",
          padding: "3rem 2.5rem",
          boxShadow: "0 30px 80px rgba(0, 0, 0, 0.5)",
          border: "1px solid rgba(255, 255, 255, 0.9)",
        }}
      >
        {/* Logo Section */}
        <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
          <div
            style={{
              width: "100px",
              height: "100px",
              margin: "0 auto 1.5rem",
              background: "linear-gradient(135deg, #ec4899 0%, #f97316 50%, #eab308 100%)",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "3rem",
              boxShadow: "0 15px 40px rgba(236, 72, 153, 0.4)",
              animation: "float 3s ease-in-out infinite",
            }}
          >
            🚀
          </div>
          <h1
            style={{
              fontSize: "2.5rem",
              fontWeight: "900",
              background: "linear-gradient(135deg, #ec4899 0%, #f97316 50%, #eab308 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              margin: "0 0 0.5rem 0",
              letterSpacing: "-1px",
            }}
          >
            Join StudyBuddy
          </h1>
          <p
            style={{
              color: "#64748b",
              fontSize: "1.05rem",
              margin: 0,
              fontWeight: "500",
            }}
          >
            Start your learning journey today
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div
            style={{
              padding: "1rem 1.25rem",
              borderRadius: "16px",
              backgroundColor: "#fef2f2",
              border: "2px solid #fca5a5",
              marginBottom: "1.5rem",
              animation: "slideDown 0.3s ease",
            }}
          >
            <p
              style={{
                color: "#dc2626",
                fontSize: "0.95rem",
                fontWeight: "600",
                margin: 0,
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <span style={{ fontSize: "1.25rem" }}>⚠️</span>
              {error}
            </p>
          </div>
        )}

        {/* Signup Form */}
        <form onSubmit={handleSubmit} style={{ marginBottom: "2rem" }}>
          <div style={{ marginBottom: "1.5rem" }}>
            <label
              style={{
                display: "block",
                marginBottom: "0.75rem",
                color: "#1e293b",
                fontWeight: "700",
                fontSize: "0.95rem",
                letterSpacing: "0.3px",
              }}
            >
              Full Name
            </label>
            <div style={{ position: "relative" }}>
              <span
                style={{
                  position: "absolute",
                  left: "1.25rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  fontSize: "1.25rem",
                  zIndex: 1,
                }}
              >
                👤
              </span>
              <input
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "1rem 1.25rem 1rem 3.5rem",
                  borderRadius: "16px",
                  border: "2px solid #e2e8f0",
                  fontSize: "1rem",
                  outline: "none",
                  backgroundColor: "#f8fafc",
                  color: "#1e293b",
                  transition: "all 0.3s ease",
                  boxSizing: "border-box",
                  fontWeight: "500",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#ec4899";
                  e.target.style.backgroundColor = "#fff";
                  e.target.style.boxShadow = "0 0 0 4px rgba(236, 72, 153, 0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e2e8f0";
                  e.target.style.backgroundColor = "#f8fafc";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label
              style={{
                display: "block",
                marginBottom: "0.75rem",
                color: "#1e293b",
                fontWeight: "700",
                fontSize: "0.95rem",
                letterSpacing: "0.3px",
              }}
            >
              Email Address
            </label>
            <div style={{ position: "relative" }}>
              <span
                style={{
                  position: "absolute",
                  left: "1.25rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  fontSize: "1.25rem",
                  zIndex: 1,
                }}
              >
                📧
              </span>
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "1rem 1.25rem 1rem 3.5rem",
                  borderRadius: "16px",
                  border: "2px solid #e2e8f0",
                  fontSize: "1rem",
                  outline: "none",
                  backgroundColor: "#f8fafc",
                  color: "#1e293b",
                  transition: "all 0.3s ease",
                  boxSizing: "border-box",
                  fontWeight: "500",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#ec4899";
                  e.target.style.backgroundColor = "#fff";
                  e.target.style.boxShadow = "0 0 0 4px rgba(236, 72, 153, 0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e2e8f0";
                  e.target.style.backgroundColor = "#f8fafc";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: "2rem" }}>
            <label
              style={{
                display: "block",
                marginBottom: "0.75rem",
                color: "#1e293b",
                fontWeight: "700",
                fontSize: "0.95rem",
                letterSpacing: "0.3px",
              }}
            >
              Password
            </label>
            <div style={{ position: "relative" }}>
              <span
                style={{
                  position: "absolute",
                  left: "1.25rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  fontSize: "1.25rem",
                  zIndex: 1,
                }}
              >
                🔒
              </span>
              <input
                type="password"
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "1rem 1.25rem 1rem 3.5rem",
                  borderRadius: "16px",
                  border: "2px solid #e2e8f0",
                  fontSize: "1rem",
                  outline: "none",
                  backgroundColor: "#f8fafc",
                  color: "#1e293b",
                  transition: "all 0.3s ease",
                  boxSizing: "border-box",
                  fontWeight: "500",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#ec4899";
                  e.target.style.backgroundColor = "#fff";
                  e.target.style.boxShadow = "0 0 0 4px rgba(236, 72, 153, 0.1)";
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
              padding: "1.125rem",
              borderRadius: "16px",
              border: "none",
              background: loading
                ? "#94a3b8"
                : "linear-gradient(135deg, #ec4899 0%, #f97316 50%, #eab308 100%)",
              color: "white",
              fontSize: "1.1rem",
              fontWeight: "700",
              cursor: loading ? "not-allowed" : "pointer",
              boxShadow: loading
                ? "none"
                : "0 12px 30px rgba(236, 72, 153, 0.4)",
              transition: "all 0.3s ease",
              position: "relative",
              overflow: "hidden",
            }}
            onMouseOver={(e) => {
              if (!loading) {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow =
                  "0 16px 40px rgba(236, 72, 153, 0.5)";
              }
            }}
            onMouseOut={(e) => {
              if (!loading) {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 12px 30px rgba(236, 72, 153, 0.4)";
              }
            }}
          >
            {loading ? (
              <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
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
                Creating Account...
              </span>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        {/* Footer */}
        <div
          style={{
            textAlign: "center",
            paddingTop: "1.5rem",
            borderTop: "1px solid #e2e8f0",
          }}
        >
          <p
            style={{
              color: "#64748b",
              fontSize: "0.95rem",
              margin: 0,
            }}
          >
            Already have an account?{" "}
            <Link
              to="/login"
              style={{
                color: "#ec4899",
                fontWeight: "700",
                textDecoration: "none",
                transition: "all 0.2s ease",
              }}
              onMouseOver={(e) => {
                e.target.style.color = "#f97316";
                e.target.style.textDecoration = "underline";
              }}
              onMouseOut={(e) => {
                e.target.style.color = "#ec4899";
                e.target.style.textDecoration = "none";
              }}
            >
              Sign In →
            </Link>
          </p>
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
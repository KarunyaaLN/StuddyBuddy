import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../contexts/AuthContext";
import { db } from "../firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

export default function PomodoroTimer() {
  const { user } = useAuth();
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState("focus"); // focus, shortBreak, longBreak
  const [cycles, setCycles] = useState(0);
  const [subject, setSubject] = useState("");
  const audioRef = useRef(null);

  const modes = {
    focus: { duration: 25, label: "Focus Time", emoji: "🎯" },
    shortBreak: { duration: 5, label: "Short Break", emoji: "☕" },
    longBreak: { duration: 15, label: "Long Break", emoji: "🎉" },
  };

  useEffect(() => {
    let interval = null;

    if (isActive) {
      interval = setInterval(() => {
        if (seconds === 0) {
          if (minutes === 0) {
            // Timer finished
            playSound();
            handleTimerComplete();
          } else {
            setMinutes(minutes - 1);
            setSeconds(59);
          }
        } else {
          setSeconds(seconds - 1);
        }
      }, 1000);
    } else {
      clearInterval(interval);
    }

    return () => clearInterval(interval);
  }, [isActive, minutes, seconds]);

  function playSound() {
    if (audioRef.current) {
      audioRef.current.play();
    }
  }

  async function handleTimerComplete() {
    setIsActive(false);

    // Log study session if it was a focus period
    if (mode === "focus" && user) {
      try {
        await addDoc(collection(db, "studyLogs"), {
          userId: user.uid,
          duration: modes.focus.duration,
          subject: subject || "General",
          date: new Date().toISOString().split("T")[0],
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.error("Error logging study session:", err);
      }

      // Increment cycles
      const newCycles = cycles + 1;
      setCycles(newCycles);

      // Auto-switch to break
      if (newCycles % 4 === 0) {
        switchMode("longBreak");
      } else {
        switchMode("shortBreak");
      }
    } else {
      // After break, go back to focus
      switchMode("focus");
    }
  }

  function switchMode(newMode) {
    setMode(newMode);
    setMinutes(modes[newMode].duration);
    setSeconds(0);
    setIsActive(false);
  }

  function toggleTimer() {
    setIsActive(!isActive);
  }

  function resetTimer() {
    setIsActive(false);
    setMinutes(modes[mode].duration);
    setSeconds(0);
  }

  const totalSeconds = modes[mode].duration * 60;
  const currentSeconds = minutes * 60 + seconds;
  const progress = ((totalSeconds - currentSeconds) / totalSeconds) * 100;

  return (
    <div
      style={{
        background: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(20px)",
        borderRadius: "24px",
        padding: "2.5rem",
        boxShadow: "0 20px 60px rgba(0, 0, 0, 0.15)",
        border: "1px solid rgba(255, 255, 255, 0.8)",
        maxWidth: "500px",
        margin: "0 auto",
      }}
    >
      {/* Mode Selector */}
      <div
        style={{
          display: "flex",
          gap: "0.75rem",
          marginBottom: "2rem",
          justifyContent: "center",
        }}
      >
        {Object.entries(modes).map(([key, val]) => (
          <button
            key={key}
            onClick={() => switchMode(key)}
            disabled={isActive}
            style={{
              padding: "0.75rem 1.5rem",
              borderRadius: "12px",
              border: "2px solid",
              borderColor: mode === key ? "#667eea" : "#e2e8f0",
              background: mode === key ? "#667eea" : "white",
              color: mode === key ? "white" : "#475569",
              fontWeight: "600",
              cursor: isActive ? "not-allowed" : "pointer",
              opacity: isActive ? 0.6 : 1,
              transition: "all 0.2s ease",
              fontSize: "0.9rem",
            }}
          >
            {val.emoji} {val.label}
          </button>
        ))}
      </div>

      {/* Timer Display */}
      <div
        style={{
          position: "relative",
          width: "280px",
          height: "280px",
          margin: "0 auto 2rem",
        }}
      >
        {/* Progress Circle */}
        <svg
          style={{
            transform: "rotate(-90deg)",
            position: "absolute",
            top: 0,
            left: 0,
          }}
          width="280"
          height="280"
        >
          <circle
            cx="140"
            cy="140"
            r="130"
            stroke="#e2e8f0"
            strokeWidth="12"
            fill="none"
          />
          <circle
            cx="140"
            cy="140"
            r="130"
            stroke="#667eea"
            strokeWidth="12"
            fill="none"
            strokeDasharray={`${2 * Math.PI * 130}`}
            strokeDashoffset={`${2 * Math.PI * 130 * (1 - progress / 100)}`}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 1s linear" }}
          />
        </svg>

        {/* Time Text */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: "4rem",
              fontWeight: "800",
              color: "#1e293b",
              fontFamily: "monospace",
            }}
          >
            {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
          </div>
          <div style={{ fontSize: "1.1rem", color: "#64748b", marginTop: "0.5rem" }}>
            {modes[mode].label}
          </div>
        </div>
      </div>

      {/* Subject Input (only for focus mode) */}
      {mode === "focus" && !isActive && (
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="What are you studying?"
          style={{
            width: "100%",
            padding: "0.875rem 1.25rem",
            borderRadius: "16px",
            border: "2px solid #e2e8f0",
            fontSize: "1rem",
            outline: "none",
            backgroundColor: "#f8fafc",
            color: "#1e293b",
            marginBottom: "1.5rem",
            boxSizing: "border-box",
            transition: "all 0.2s ease",
          }}
          onFocus={(e) => {
            e.target.style.borderColor = "#667eea";
            e.target.style.backgroundColor = "#fff";
          }}
          onBlur={(e) => {
            e.target.style.borderColor = "#e2e8f0";
            e.target.style.backgroundColor = "#f8fafc";
          }}
        />
      )}

      {/* Controls */}
      <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
        <button
          onClick={toggleTimer}
          style={{
            padding: "1rem 3rem",
            borderRadius: "16px",
            border: "none",
            background: isActive
              ? "linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)"
              : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            fontWeight: "700",
            fontSize: "1.1rem",
            cursor: "pointer",
            boxShadow: isActive
              ? "0 8px 20px rgba(255, 107, 107, 0.4)"
              : "0 8px 20px rgba(102, 126, 234, 0.4)",
            transition: "all 0.2s ease",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = isActive
              ? "0 10px 25px rgba(255, 107, 107, 0.5)"
              : "0 10px 25px rgba(102, 126, 234, 0.5)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = isActive
              ? "0 8px 20px rgba(255, 107, 107, 0.4)"
              : "0 8px 20px rgba(102, 126, 234, 0.4)";
          }}
        >
          {isActive ? "Pause" : "Start"}
        </button>
        <button
          onClick={resetTimer}
          style={{
            padding: "1rem 2rem",
            borderRadius: "16px",
            border: "2px solid #e2e8f0",
            background: "white",
            color: "#475569",
            fontWeight: "600",
            fontSize: "1.1rem",
            cursor: "pointer",
            transition: "all 0.2s ease",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.borderColor = "#667eea";
            e.currentTarget.style.transform = "translateY(-2px)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.borderColor = "#e2e8f0";
            e.currentTarget.style.transform = "translateY(0)";
          }}
        >
          Reset
        </button>
      </div>

      {/* Cycles Counter */}
      <div
        style={{
          marginTop: "2rem",
          textAlign: "center",
          color: "#64748b",
          fontSize: "0.95rem",
        }}
      >
        <strong>{cycles}</strong> focus session{cycles !== 1 ? "s" : ""} completed
        today 🎯
      </div>

      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYJGGS54+ikUhMLWKrs78tvKAklftDq56xUEgxInub1w2sjCCp+0e/joFgIE2S56v/oo0kSCViq5vy4dCgKKXfH8NqQQQoUXrTp7KhVFApGn+DyvmwhBSuBzvLZiTYJGWS64+ikUxILWKrs7sxuKQklfszp56tVEgxInub1w2skCCp+0u7ioFgIE2S56v/oo0kSCViq5vy4dCgKKXfH8NqQQQoUXrTp7KhVFApGn+DyvmwhBSuBzvLZiTYJGWS64+ikUxILWKrr78xvKQklfsrp6KtUEgxInub1w2skCCp+0e7ioFgIE2S56v/oo0kSCViq5vy4dCgKKXfH8NqQQQoUXrTp7KhVFApGn+DyvmwhBSuBzvLZiTYJGWS64+ikUxILWKrr8MtvKQklfsrq56tUEgxInub1w2sjCCl+0e7kn1kIE2S66v/op0kSCViq5vy4dCgKKXfH8NqQQQoUXrTp7KhVFApGn+DyvmwhBSuBzvLZiTYJGWS64+ikUxILWKrr8MtvKQklfsrq56tUEgxInub1w2sjCCl+0e7kn1kIE2S66v/op0kSCViq5vy4dCgKKXfH8NqQQQoUXrTp7KhVFApGn+DyvmwhBSuBzvLZiTYJGWS64+ikUxILWKrr8MtvKQklfsrq56tUEgxInub1w2sjCCl+0e7kn1kIE2S66v/op0kSCViq5vy4dCgKKXfH8NqQQQoUXrTp7KhVFApGn+DyvmwhBSuBzvLZiTYJGWS64+ikUxILWKrr8MtvKQklfsrq56tUEgxInub1w2sjCCl+0e7kn1kIE2S66v/op0kSCViq5vy4dCgKKXfH8NqQQQoUXrTp7KhVFApGn+DyvmwhBSuBzvLZiTYJGWS64+ikUxILWKrr8MtvKQklfsrq56tUEgxInub1w2sjCCl+0e7kn1kIE2S66v/op0kSCViq5vy4dCgKKXfH8NqQQQoUXrTp7KhVFApGn+DyvmwhBSuBzvLZiTYJGWS64+ikUxILWKrr8MtvKQklfsrq56tUEgxInub1w2sjCCl+0e7kn1kIE2S66v/op0kSCViq5vy4dCgKKXfH8NqQQQoUXrTp7KhVFApGn+DyvmwhBSuBzvLZiTYJGWS64+ikUxILWKrr8MtvKQklfsrq56tUEgxInub1w2sjCCl+0e7kn1kIE2S66v/op0kSCViq5vy4dCgKKXfH8NqQQQoUXrTp7KhVFApGn+DyvmwhBSuBzvLZiTYJGWS64+ikUxILWKrr8MtvKQklfsrq56tUEgxInub1w2sjCCl+0e7kn1kIE2S66v/op0kSCViq5vy4dCgKKXfH8NqQQQoUXrTp7KhVFApGn+DyvmwhBSuBzvLZiTYJGWS64+ikUxILWKrr8MtvKQklfsrq56tUEg"
      />
    </div>
  );
}
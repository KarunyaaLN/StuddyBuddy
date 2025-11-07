import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import {
  collection,
  query,
  where,
  onSnapshot,
  orderBy,
} from "firebase/firestore";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function Analytics() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [studyData, setStudyData] = useState([]);
  const [stats, setStats] = useState({
    totalHours: 0,
    totalSessions: 0,
    mostActiveSubject: "N/A",
    collaborations: 0,
  });

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "studyLogs"),
      where("userId", "==", user.uid),
      orderBy("date", "desc")
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const logs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Calculate stats
      const totalHours = logs.reduce((sum, log) => sum + (log.duration || 0), 0);
      const totalSessions = logs.length;

      // Find most active subject
      const subjectCount = {};
      logs.forEach((log) => {
        if (log.subject) {
          subjectCount[log.subject] = (subjectCount[log.subject] || 0) + 1;
        }
      });
      const mostActive =
        Object.keys(subjectCount).length > 0
          ? Object.entries(subjectCount).sort((a, b) => b[1] - a[1])[0][0]
          : "N/A";

      // Count collaborations (sessions with groups)
      const collabs = logs.filter((log) => log.groupId).length;

      setStats({
        totalHours: (totalHours / 60).toFixed(1),
        totalSessions,
        mostActiveSubject: mostActive,
        collaborations: collabs,
      });

      // Prepare chart data (last 7 days)
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.toISOString().split("T")[0];
      }).reverse();

      const chartData = last7Days.map((date) => {
        const dayLogs = logs.filter((log) => log.date === date);
        const hours = dayLogs.reduce((sum, log) => sum + (log.duration || 0), 0) / 60;
        return {
          date: new Date(date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          hours: parseFloat(hours.toFixed(1)),
        };
      });

      setStudyData(chartData);
    });

    return () => unsub();
  }, [user]);

  const COLORS = ["#667eea", "#764ba2", "#f093fb", "#f5576c"];

  const subjectData = [
    { name: "Math", value: 30 },
    { name: "Physics", value: 25 },
    { name: "CS", value: 35 },
    { name: "Other", value: 10 },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        padding: "2rem",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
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
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.5rem",
                boxShadow: "0 4px 12px rgba(102, 126, 234, 0.3)",
              }}
            >
              📊
            </div>
            <h2
              style={{
                fontSize: "1.75rem",
                fontWeight: "700",
                color: "#1e293b",
                margin: 0,
              }}
            >
              Study Analytics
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
              e.currentTarget.style.borderColor = "#667eea";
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

        {/* Stats Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "1.5rem",
            marginBottom: "2rem",
          }}
        >
          <div
            style={{
              background: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(20px)",
              borderRadius: "20px",
              padding: "2rem",
              boxShadow: "0 10px 30px rgba(0, 0, 0, 0.1)",
              border: "1px solid rgba(255, 255, 255, 0.8)",
            }}
          >
            <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>⏱️</div>
            <h3
              style={{
                fontSize: "2rem",
                fontWeight: "800",
                color: "#1e293b",
                margin: "0 0 0.25rem 0",
              }}
            >
              {stats.totalHours}h
            </h3>
            <p style={{ color: "#64748b", margin: 0, fontSize: "0.9rem" }}>
              Total Study Hours
            </p>
          </div>

          <div
            style={{
              background: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(20px)",
              borderRadius: "20px",
              padding: "2rem",
              boxShadow: "0 10px 30px rgba(0, 0, 0, 0.1)",
              border: "1px solid rgba(255, 255, 255, 0.8)",
            }}
          >
            <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>📚</div>
            <h3
              style={{
                fontSize: "2rem",
                fontWeight: "800",
                color: "#1e293b",
                margin: "0 0 0.25rem 0",
              }}
            >
              {stats.totalSessions}
            </h3>
            <p style={{ color: "#64748b", margin: 0, fontSize: "0.9rem" }}>
              Study Sessions
            </p>
          </div>

          <div
            style={{
              background: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(20px)",
              borderRadius: "20px",
              padding: "2rem",
              boxShadow: "0 10px 30px rgba(0, 0, 0, 0.1)",
              border: "1px solid rgba(255, 255, 255, 0.8)",
            }}
          >
            <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🎯</div>
            <h3
              style={{
                fontSize: "1.5rem",
                fontWeight: "800",
                color: "#1e293b",
                margin: "0 0 0.25rem 0",
              }}
            >
              {stats.mostActiveSubject}
            </h3>
            <p style={{ color: "#64748b", margin: 0, fontSize: "0.9rem" }}>
              Most Active Subject
            </p>
          </div>

          <div
            style={{
              background: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(20px)",
              borderRadius: "20px",
              padding: "2rem",
              boxShadow: "0 10px 30px rgba(0, 0, 0, 0.1)",
              border: "1px solid rgba(255, 255, 255, 0.8)",
            }}
          >
            <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🤝</div>
            <h3
              style={{
                fontSize: "2rem",
                fontWeight: "800",
                color: "#1e293b",
                margin: "0 0 0.25rem 0",
              }}
            >
              {stats.collaborations}
            </h3>
            <p style={{ color: "#64748b", margin: 0, fontSize: "0.9rem" }}>
              Collaborations
            </p>
          </div>
        </div>

        {/* Charts */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(450px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {/* Line Chart */}
          <div
            style={{
              background: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(20px)",
              borderRadius: "20px",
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
              Study Hours (Last 7 Days)
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={studyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="hours"
                  stroke="#667eea"
                  strokeWidth={3}
                  dot={{ fill: "#667eea", r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart */}
          <div
            style={{
              background: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(20px)",
              borderRadius: "20px",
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
              Subject Distribution
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={subjectData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => entry.name}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {subjectData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
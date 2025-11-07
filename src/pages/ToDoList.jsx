import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
  where,
} from "firebase/firestore";

export default function TodoList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [category, setCategory] = useState("General");
  const [priority, setPriority] = useState("medium");
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "users", user.uid, "tasks"),
      orderBy("createdAt", "desc")
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const taskList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setTasks(taskList);
    });

    return () => unsub();
  }, [user]);

  async function addTask(e) {
    e.preventDefault();
    if (!newTask.trim()) return;

    try {
      await addDoc(collection(db, "users", user.uid, "tasks"), {
        text: newTask,
        category,
        priority,
        completed: false,
        createdAt: serverTimestamp(),
      });
      setNewTask("");
      setCategory("General");
      setPriority("medium");
    } catch (err) {
      console.error("Error adding task:", err);
    }
  }

  async function toggleTask(taskId, completed) {
    try {
      await updateDoc(doc(db, "users", user.uid, "tasks", taskId), {
        completed: !completed,
      });
    } catch (err) {
      console.error("Error updating task:", err);
    }
  }

  async function deleteTask(taskId) {
    try {
      await deleteDoc(doc(db, "users", user.uid, "tasks", taskId));
    } catch (err) {
      console.error("Error deleting task:", err);
    }
  }

  const filteredTasks = tasks.filter((task) => {
    if (filterStatus === "completed") return task.completed;
    if (filterStatus === "pending") return !task.completed;
    return true;
  });

  const completedCount = tasks.filter((t) => t.completed).length;
  const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  const priorityColors = {
    low: "#10b981",
    medium: "#f59e0b",
    high: "#ef4444",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
        padding: "2rem",
      }}
    >
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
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
                background: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.5rem",
                boxShadow: "0 4px 12px rgba(168, 237, 234, 0.3)",
              }}
            >
              ✅
            </div>
            <h2
              style={{
                fontSize: "1.75rem",
                fontWeight: "700",
                color: "#1e293b",
                margin: 0,
              }}
            >
              My Tasks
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
              e.currentTarget.style.borderColor = "#a8edea";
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

        {/* Progress Bar */}
        <div
          style={{
            background: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            borderRadius: "20px",
            padding: "1.5rem",
            marginBottom: "2rem",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.1)",
            border: "1px solid rgba(255, 255, 255, 0.8)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "0.75rem",
            }}
          >
            <span style={{ color: "#475569", fontWeight: "600" }}>
              Progress
            </span>
            <span style={{ color: "#475569", fontWeight: "600" }}>
              {completedCount} / {tasks.length} completed
            </span>
          </div>
          <div
            style={{
              width: "100%",
              height: "12px",
              background: "#e2e8f0",
              borderRadius: "999px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: "100%",
                background: "linear-gradient(90deg, #a8edea 0%, #fed6e3 100%)",
                transition: "width 0.3s ease",
              }}
            />
          </div>
        </div>

        {/* Add Task Form */}
        <div
          style={{
            background: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            borderRadius: "20px",
            padding: "2rem",
            marginBottom: "2rem",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.1)",
            border: "1px solid rgba(255, 255, 255, 0.8)",
          }}
        >
          <h3
            style={{
              fontSize: "1.1rem",
              fontWeight: "700",
              color: "#1e293b",
              marginBottom: "1.25rem",
            }}
          >
            Add New Task
          </h3>
          <form onSubmit={addTask} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="What do you need to do?"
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
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{
                  flex: 1,
                  minWidth: "150px",
                  padding: "0.875rem 1.25rem",
                  borderRadius: "16px",
                  border: "2px solid #e2e8f0",
                  fontSize: "1rem",
                  outline: "none",
                  backgroundColor: "#f8fafc",
                  color: "#1e293b",
                  cursor: "pointer",
                }}
              >
                <option value="General">General</option>
                <option value="Math">Math</option>
                <option value="Physics">Physics</option>
                <option value="CS">Computer Science</option>
                <option value="Biology">Biology</option>
                <option value="Other">Other</option>
              </select>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                style={{
                  flex: 1,
                  minWidth: "150px",
                  padding: "0.875rem 1.25rem",
                  borderRadius: "16px",
                  border: "2px solid #e2e8f0",
                  fontSize: "1rem",
                  outline: "none",
                  backgroundColor: "#f8fafc",
                  color: "#1e293b",
                  cursor: "pointer",
                }}
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
              <button
                type="submit"
                style={{
                  padding: "0.875rem 2rem",
                  borderRadius: "16px",
                  border: "none",
                  background: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
                  color: "#1e293b",
                  fontWeight: "700",
                  cursor: "pointer",
                  boxShadow: "0 4px 12px rgba(168, 237, 234, 0.3)",
                  transition: "all 0.2s ease",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = "0 6px 16px rgba(168, 237, 234, 0.4)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 4px 12px rgba(168, 237, 234, 0.3)";
                }}
              >
                Add Task
              </button>
            </div>
          </form>
        </div>

        {/* Filter Buttons */}
        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            marginBottom: "1.5rem",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          {["all", "pending", "completed"].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              style={{
                padding: "0.75rem 1.5rem",
                borderRadius: "12px",
                border: "2px solid",
                borderColor: filterStatus === status ? "#a8edea" : "#e2e8f0",
                background: filterStatus === status ? "#a8edea" : "white",
                color: filterStatus === status ? "#1e293b" : "#475569",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.2s ease",
                textTransform: "capitalize",
              }}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Tasks List */}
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
          {filteredTasks.length === 0 && (
            <div
              style={{
                textAlign: "center",
                padding: "3rem 1rem",
                color: "#64748b",
              }}
            >
              <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>📝</div>
              <p style={{ fontSize: "1.1rem", margin: 0 }}>
                No tasks found
              </p>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                style={{
                  background: "white",
                  borderRadius: "16px",
                  padding: "1.25rem",
                  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
                  border: "2px solid #f1f5f9",
                  borderLeft: `6px solid ${priorityColors[task.priority]}`,
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  transition: "all 0.2s ease",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = "translateX(4px)";
                  e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.12)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = "translateX(0)";
                  e.currentTarget.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.08)";
                }}
              >
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task.id, task.completed)}
                  style={{
                    width: "24px",
                    height: "24px",
                    cursor: "pointer",
                    accentColor: "#a8edea",
                  }}
                />
                <div style={{ flex: 1 }}>
                  <p
                    style={{
                      margin: "0 0 0.25rem 0",
                      color: task.completed ? "#94a3b8" : "#1e293b",
                      textDecoration: task.completed ? "line-through" : "none",
                      fontWeight: "600",
                      fontSize: "1rem",
                    }}
                  >
                    {task.text}
                  </p>
                  <div style={{ display: "flex", gap: "0.75rem", fontSize: "0.85rem" }}>
                    <span
                      style={{
                        padding: "0.25rem 0.75rem",
                        borderRadius: "8px",
                        background: "#f1f5f9",
                        color: "#475569",
                      }}
                    >
                      {task.category}
                    </span>
                    <span
                      style={{
                        padding: "0.25rem 0.75rem",
                        borderRadius: "8px",
                        background: priorityColors[task.priority] + "20",
                        color: priorityColors[task.priority],
                        fontWeight: "600",
                      }}
                    >
                      {task.priority}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => deleteTask(task.id)}
                  style={{
                    padding: "0.5rem",
                    borderRadius: "8px",
                    border: "none",
                    background: "#fee2e2",
                    color: "#dc2626",
                    cursor: "pointer",
                    fontSize: "1.25rem",
                    transition: "all 0.2s ease",
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.background = "#fca5a5")}
                  onMouseOut={(e) => (e.currentTarget.style.background = "#fee2e2")}
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
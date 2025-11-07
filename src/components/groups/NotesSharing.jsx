import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../../firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { useAuth } from "../../contexts/AuthContext";

export default function NotesSharing() {
  const { groupId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [link, setLink] = useState("");
  const [tags, setTags] = useState("");
  const [type, setType] = useState("text"); // text or link
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!groupId) return;

    const q = query(
      collection(db, "groups", groupId, "notes"),
      orderBy("createdAt", "desc")
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const notesList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setNotes(notesList);
    });

    return () => unsub();
  }, [groupId]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!title || (type === "text" && !content) || (type === "link" && !link)) {
      setMessage("❌ Please fill all fields");
      setTimeout(() => setMessage(""), 3000);
      return;
    }

    try {
      await addDoc(collection(db, "groups", groupId, "notes"), {
        title,
        content: type === "text" ? content : "",
        link: type === "link" ? link : "",
        type,
        tags: tags
          .split(",")
          .map((t) => t.trim())
          .filter((t) => t),
        authorId: user.uid,
        authorName: user.displayName || user.email,
        createdAt: serverTimestamp(),
      });

      setTitle("");
      setContent("");
      setLink("");
      setTags("");
      setMessage("✅ Note added successfully!");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to add note");
      setTimeout(() => setMessage(""), 3000);
    }
  }

  async function deleteNote(noteId) {
    if (!window.confirm("Delete this note?")) return;
    try {
      await deleteDoc(doc(db, "groups", groupId, "notes", noteId));
    } catch (err) {
      console.error(err);
    }
  }

  const filteredNotes = notes.filter((note) => {
    const search = searchQuery.toLowerCase();
    return (
      note.title.toLowerCase().includes(search) ||
      note.content?.toLowerCase().includes(search) ||
      note.tags?.some((tag) => tag.toLowerCase().includes(search))
    );
  });

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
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
                background: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.5rem",
                boxShadow: "0 4px 12px rgba(252, 182, 159, 0.3)",
              }}
            >
              📚
            </div>
            <h2
              style={{
                fontSize: "1.75rem",
                fontWeight: "700",
                color: "#1e293b",
                margin: 0,
              }}
            >
              Study Materials
            </h2>
          </div>
          <button
            onClick={() => navigate(`/groups/${groupId}/calendar`)}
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
              e.currentTarget.style.borderColor = "#fcb69f";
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
              backgroundColor: message.startsWith("❌") ? "#fee2e2" : "#dcfce7",
              border: message.startsWith("❌") ? "1px solid #fca5a5" : "1px solid #86efac",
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

        {/* Add Note Form */}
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
              fontSize: "1.25rem",
              fontWeight: "700",
              color: "#1e293b",
              marginBottom: "1.5rem",
            }}
          >
            Share Study Material
          </h3>

          {/* Type Selector */}
          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              marginBottom: "1.5rem",
            }}
          >
            <button
              onClick={() => setType("text")}
              style={{
                padding: "0.75rem 1.5rem",
                borderRadius: "12px",
                border: "2px solid",
                borderColor: type === "text" ? "#fcb69f" : "#e2e8f0",
                background: type === "text" ? "#fcb69f" : "white",
                color: type === "text" ? "white" : "#475569",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              📝 Text Notes
            </button>
            <button
              onClick={() => setType("link")}
              style={{
                padding: "0.75rem 1.5rem",
                borderRadius: "12px",
                border: "2px solid",
                borderColor: type === "link" ? "#fcb69f" : "#e2e8f0",
                background: type === "link" ? "#fcb69f" : "white",
                color: type === "link" ? "white" : "#475569",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              🔗 External Link
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (e.g., Quantum Mechanics Notes)"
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
                e.target.style.borderColor = "#fcb69f";
                e.target.style.backgroundColor = "#fff";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#e2e8f0";
                e.target.style.backgroundColor = "#f8fafc";
              }}
            />

            {type === "text" && (
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your notes here..."
                rows={8}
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
                  resize: "vertical",
                  fontFamily: "inherit",
                  transition: "all 0.2s ease",
                  boxSizing: "border-box",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#fcb69f";
                  e.target.style.backgroundColor = "#fff";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e2e8f0";
                  e.target.style.backgroundColor = "#f8fafc";
                }}
              />
            )}

            {type === "link" && (
              <input
                type="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="Paste Google Drive/PDF link here"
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
                  e.target.style.borderColor = "#fcb69f";
                  e.target.style.backgroundColor = "#fff";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e2e8f0";
                  e.target.style.backgroundColor = "#f8fafc";
                }}
              />
            )}

            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Tags (comma separated, e.g., Physics, Thermodynamics)"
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
                e.target.style.borderColor = "#fcb69f";
                e.target.style.backgroundColor = "#fff";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#e2e8f0";
                e.target.style.backgroundColor = "#f8fafc";
              }}
            />

            <button
              type="submit"
              style={{
                padding: "0.875rem",
                borderRadius: "16px",
                border: "none",
                background: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
                color: "#1e293b",
                fontWeight: "700",
                cursor: "pointer",
                boxShadow: "0 8px 20px rgba(252, 182, 159, 0.3)",
                transition: "all 0.2s ease",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 10px 25px rgba(252, 182, 159, 0.4)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 8px 20px rgba(252, 182, 159, 0.3)";
              }}
            >
              Share Material
            </button>
          </form>
        </div>

        {/* Search */}
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="🔍 Search notes, tags..."
          style={{
            width: "100%",
            padding: "0.875rem 1.25rem",
            borderRadius: "16px",
            border: "2px solid #e2e8f0",
            fontSize: "1rem",
            outline: "none",
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            color: "#1e293b",
            marginBottom: "1.5rem",
            boxSizing: "border-box",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
          }}
        />

        {/* Notes List */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {filteredNotes.length === 0 && (
            <div
              style={{
                gridColumn: "1 / -1",
                textAlign: "center",
                padding: "3rem 1rem",
                color: "#64748b",
                background: "rgba(255, 255, 255, 0.95)",
                borderRadius: "20px",
              }}
            >
              <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>📚</div>
              <p style={{ fontSize: "1.1rem", margin: 0 }}>
                No materials shared yet
              </p>
            </div>
          )}

          {filteredNotes.map((note) => (
            <div
              key={note.id}
              style={{
                background: "rgba(255, 255, 255, 0.95)",
                backdropFilter: "blur(20px)",
                borderRadius: "20px",
                padding: "1.5rem",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
                border: "2px solid #f1f5f9",
                transition: "all 0.3s ease",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = "0 8px 20px rgba(0, 0, 0, 0.12)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.08)";
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "start",
                  marginBottom: "1rem",
                }}
              >
                <h4
                  style={{
                    fontSize: "1.15rem",
                    fontWeight: "700",
                    color: "#1e293b",
                    margin: 0,
                  }}
                >
                  {note.type === "link" ? "🔗" : "📝"} {note.title}
                </h4>
                {note.authorId === user.uid && (
                  <button
                    onClick={() => deleteNote(note.id)}
                    style={{
                      padding: "0.5rem",
                      borderRadius: "8px",
                      border: "none",
                      background: "#fee2e2",
                      color: "#dc2626",
                      cursor: "pointer",
                      fontSize: "1rem",
                    }}
                  >
                    🗑️
                  </button>
                )}
              </div>

              {note.type === "text" && (
                <p
                  style={{
                    color: "#475569",
                    fontSize: "0.95rem",
                    lineHeight: "1.6",
                    margin: "0 0 1rem 0",
                    maxHeight: "150px",
                    overflow: "auto",
                  }}
                >
                  {note.content}
                </p>
              )}

              {note.type === "link" && (
                <a
                  href={note.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "block",
                    color: "#3b82f6",
                    fontSize: "0.9rem",
                    marginBottom: "1rem",
                    wordBreak: "break-all",
                    textDecoration: "none",
                  }}
                  onMouseOver={(e) => (e.target.style.textDecoration = "underline")}
                  onMouseOut={(e) => (e.target.style.textDecoration = "none")}
                >
                  Open Link →
                </a>
              )}

              {note.tags && note.tags.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
                  {note.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      style={{
                        padding: "0.25rem 0.75rem",
                        borderRadius: "8px",
                        background: "#ffecd2",
                        color: "#92400e",
                        fontSize: "0.8rem",
                        fontWeight: "600",
                      }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <p
                style={{
                  fontSize: "0.8rem",
                  color: "#94a3b8",
                  margin: 0,
                }}
              >
                By {note.authorName}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
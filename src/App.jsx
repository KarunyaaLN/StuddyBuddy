import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";

// Auth Components
import Login from "./components/auth/Login";
import Signup from "./components/auth/Signup";
import Profile from "./components/auth/Profile";

// Main Components
import Dashboard from "./components/Dashboard";
import Notifications from "./components/Notifications";
import PomodoroTimer from "./components/PomodoroTimer";

// Group Components
import CreateGroup from "./components/groups/CreateGroup";
import JoinGroup from "./components/groups/JoinGroup";
import GroupChat from "./components/groups/GroupChat";
import GroupCalendar from "./components/groups/GroupCalendar";
import NotesSharing from "./components/groups/NotesSharing";
import CallPage from "./components/groups/CallPage";

// Pages
import Analytics from "./pages/Analytics";
import ToDoList from "./pages/ToDoList";

export default function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pomodoro"
        element={
          <ProtectedRoute>
            <PomodoroTimer />
          </ProtectedRoute>
        }
      />
      <Route
        path="/analytics"
        element={
          <ProtectedRoute>
            <Analytics />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tasks"
        element={
          <ProtectedRoute>
            <ToDoList />
          </ProtectedRoute>
        }
      />

      {/* Group Routes */}
      <Route
        path="/groups/create"
        element={
          <ProtectedRoute>
            <CreateGroup />
          </ProtectedRoute>
        }
      />
      <Route
        path="/groups/join"
        element={
          <ProtectedRoute>
            <JoinGroup />
          </ProtectedRoute>
        }
      />
      <Route
        path="/groups/:groupId/chat"
        element={
          <ProtectedRoute>
            <GroupChat />
          </ProtectedRoute>
        }
      />
      <Route
        path="/groups/:groupId/calendar"
        element={
          <ProtectedRoute>
            <GroupCalendar />
          </ProtectedRoute>
        }
      />
      <Route
        path="/groups/:groupId/notes"
        element={
          <ProtectedRoute>
            <NotesSharing />
          </ProtectedRoute>
        }
      />
      <Route
        path="/groups/:groupId/sessions/:sessionId/call"
        element={
          <ProtectedRoute>
            <CallPage />
          </ProtectedRoute>
        }
      />

      {/* Default Route */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

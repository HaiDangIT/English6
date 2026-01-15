import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import "./AdminLayout.css";

const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>Admin Panel</h2>
          <p>{user?.fullName}</p>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/admin"
            end
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            📊 Dashboard
          </NavLink>

          <div className="nav-section">
            <p className="nav-section-title">Course Management</p>
            <NavLink
              to="/admin/grades"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              📚 Grades
            </NavLink>
            <NavLink
              to="/admin/books"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              📖 Books
            </NavLink>
            <NavLink
              to="/admin/units"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              📝 Units
            </NavLink>
            <NavLink
              to="/admin/lessons"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              📄 Lessons
            </NavLink>
            <NavLink
              to="/admin/questions"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              ❓ Questions
            </NavLink>
            <NavLink
              to="/admin/categories"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              📂 Categories
            </NavLink>
          </div>

          <div className="nav-section">
            <p className="nav-section-title">Content</p>
            <NavLink
              to="/admin/listening"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              🎧 Listening
            </NavLink>
            <NavLink
              to="/admin/vocabularies"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              📚 Vocabularies
            </NavLink>
            <NavLink
              to="/admin/reading"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              📖 Reading
            </NavLink>
            <NavLink
              to="/admin/grammar"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              📚 Grammar
            </NavLink>
            <NavLink
              to="/admin/speaking"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              🎤 Speaking
            </NavLink>
            <NavLink
              to="/admin/writing"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              ✍️ Writing
            </NavLink>
            <NavLink
              to="/admin/achievements"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              🏆 Achievements
            </NavLink>
          </div>

          <div className="nav-section">
            <p className="nav-section-title">User Management</p>
            <NavLink
              to="/admin/users"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              👥 Users
            </NavLink>
            <NavLink
              to="/admin/roles"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              🔐 Roles
            </NavLink>
            <NavLink
              to="/admin/claims"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              🔑 Claims
            </NavLink>
          </div>
        </nav>

        <button className="logout-button" onClick={handleLogout}>
          🚪 Logout
        </button>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;

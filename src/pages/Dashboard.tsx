import React from "react";
import { useAuth } from "../contexts/AuthContext";
import "./Dashboard.css";

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="dashboard">
      <h1>Welcome to Admin Dashboard</h1>
      <p className="subtitle">Manage your English Learning Platform</p>

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-info">
            <h3>Courses</h3>
            <p>Manage Grades, Books & Units</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📖</div>
          <div className="stat-info">
            <h3>Lessons</h3>
            <p>Create & Edit Lessons</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">❓</div>
          <div className="stat-info">
            <h3>Questions</h3>
            <p>Manage Question Bank</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-info">
            <h3>Users</h3>
            <p>User Management</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🏆</div>
          <div className="stat-info">
            <h3>Achievements</h3>
            <p>Manage Achievements</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🔐</div>
          <div className="stat-info">
            <h3>Roles & Permissions</h3>
            <p>Access Control</p>
          </div>
        </div>
      </div>

      <div className="user-info">
        <h2>Your Profile</h2>
        <div className="profile-card">
          <p>
            <strong>Name:</strong> {user?.fullName}
          </p>
          <p>
            <strong>Email:</strong> {user?.email}
          </p>
          <p>
            <strong>Level:</strong> {user?.level}
          </p>
          <p>
            <strong>XP:</strong> {user?.xp}
          </p>
          <p>
            <strong>Streak:</strong> {user?.streakCount} days 🔥
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;


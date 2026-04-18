import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../services/userService";
import "./AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      setError("All fields are required");
      return;
    }

    try {
      const res = await loginUser(form);

      // ✅ only allow admin
      if (res.data.user.role !== "admin") {
        setError("Access denied. Not an admin.");
        return;
      }

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="admin-login-bg flex items-center justify-center min-h-screen">

      <div className="admin-login-card">

        {/* Header */}
        <div className="admin-header">
          <div className="admin-icon">🔐</div>
          <h2>Admin Login</h2>
          <p>Access control panel</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>

          <input
            type="email"
            placeholder="Admin Email"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
          />

          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
          />

          {error && <p className="error-text">{error}</p>}

          <button type="submit">Login as Admin</button>
        </form>

        {/* Back */}
        <p className="back-link" onClick={() => navigate("/login")}>
          ← Back to User Login
        </p>

      </div>
    </div>
  );
}

export default AdminLogin;
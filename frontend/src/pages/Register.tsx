import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/auth.css";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("USER"); // default USER
  const navigate = useNavigate();

  const handleRegister = async () => {
    if (!name || !email || !password) {
      alert("All fields are required");
      return;
    }

    try {
      await api.post("/auth/register", {
        name,
        email,
        password,
        role
      });

      alert("Registration successful");
      navigate("/");
    } catch (err: any) {
      alert("User already exists or error occurred");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>Create Account</h2>

        <input
          type="text"
          placeholder="Full Name"
          onChange={e => setName(e.target.value)}
        />

        <input
          type="email"
          placeholder="Email Address"
          onChange={e => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          onChange={e => setPassword(e.target.value)}
        />

        {/* ROLE SELECTION */}
        <select onChange={e => setRole(e.target.value)} value={role}>
          <option value="USER">Normal User</option>
          <option value="ADMIN">Admin</option>
        </select>

        <button onClick={handleRegister}>Register</button>

        <p onClick={() => navigate("/")}>
          Already have an account? <span>Login</span>
        </p>
      </div>
    </div>
  );
}

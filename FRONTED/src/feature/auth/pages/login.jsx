import React, { useState } from "react";
import "../../auth/auth.form.scss";
import { useNavigate, Link, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, handleLogin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    try {
      await handleLogin({ email, password });
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (error) {
      console.error("Login failed:", error);
      setErrorMessage(error.response?.data?.message || "Unable to log in. Please check your connection and try again.");
    }
  };

  if (loading) {
    return (
      <main>
        <h1>loading.....</h1>
      </main>
    );
  }
  return (
    <main>
      <div className="form-container">
        <p style={{ fontSize: 25, marginBottom: 10 }}>login</p>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
              type="email"
              name="email"
              id="email"
              autoComplete="email"
              required
            />
          </div>
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter Password"
              type="password"
              name="password"
              id="password"
              autoComplete="current-password"
              required
            />
          </div>
          {errorMessage && <p role="alert">{errorMessage}</p>}
          <button className="button primary-button">Login</button>
        </form>
        <p>
          Don't' have an account?<Link to={"/register"}>Register</Link>
        </p>
      </div>
    </main>
  );
};

export default Login;

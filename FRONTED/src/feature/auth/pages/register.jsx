import React, { useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../hooks/useAuth";

const Register = () => {
  const navigate = useNavigate();
  const [username, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const {loading,handleRegister} = useAuth()


  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("")
    try {
      await handleRegister({username,email,password})
      navigate("/", { replace: true })
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Unable to register. Please try again.")
    }

  };
  if(loading){
    return(
      <h1>Wait..........</h1>
    )
  }
  return (
    <main>
      <div className="form-container">
        <p style={{ fontSize: 25, marginBottom: 10 }}>Register</p>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="username">userName</label>
            <input
              onChange={(e)=>setUserName(e.target.value)}
              placeholder="Enter userName"
              type="text"
              name="username"
              id="username"
              autoComplete="username"
              required
            />
          </div>
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              onChange={(e)=>setEmail(e.target.value)}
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
              
              onChange={(e)=>setPassword(e.target.value)}
              placeholder="Enter Password"
              type="password"
              name="password"
              id="password"
              autoComplete="new-password"
              required
            />
          </div>
          {errorMessage && <p role="alert">{errorMessage}</p>}
          <button className="button primary-button">Register</button>
        </form>

        <p>
          Already have an account?<Link to={"/login"}>login</Link>
        </p>
      </div>
    </main>
  );
};

export default Register;

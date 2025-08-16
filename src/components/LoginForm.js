import React, { useState } from "react";
import { authAPI } from "../services/api";

function LoginForm({ switchToRegister, onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);


  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);


    console.log('Login attempt with:', { email, password });

    try {
      const result = await authAPI.login(email, password);
      console.log('Login result:', result);
      
      if (result.success) {
        // Store user data in localStorage
        if (result.user) {
          localStorage.setItem('currentUser', JSON.stringify(result.user));
        }
        
        console.log('Login successful, calling onLoginSuccess');
        if (onLoginSuccess) onLoginSuccess();
      } else {
        console.log('Login failed:', result.message);
        if (window.showToast) {
          window.showToast(result.message || "Login failed. Please check your credentials.", 'error');
        }
      }
    } catch (error) {
      console.error('Login error in component:', error);
      if (window.showToast) {
        window.showToast("An error occurred. Please try again.", 'error');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin}>

      
      <div className="mb-3">
        <label className="form-label">Email or Phone</label>
        <input
          type="text"
          className="form-control"
          placeholder="Enter email or phone"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={isLoading}
        />
      </div>
      
      <div className="mb-3">
        <label className="form-label">Password</label>
        <input
          type="password"
          className="form-control"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={isLoading}
        />
      </div>
      
      <button 
        className="btn btn-primary w-100" 
        type="submit"
        disabled={isLoading}
      >
        {isLoading ? "Logging in..." : "Login"}
      </button>
      
      <hr className="form-footer-divider" />
      <div className="form-footer">
        <span className="footer-text">Don't have an account?</span>
        <button 
          type="button" 
          className="btn-link" 
          onClick={switchToRegister}
          disabled={isLoading}
        >
          Register
        </button>
      </div>
    </form>
  );
}

export default LoginForm;

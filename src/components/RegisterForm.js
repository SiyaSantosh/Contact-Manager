import React, { useState } from "react";
import { authAPI } from "../services/api";

function RegisterForm({ switchToLogin }) {
  const [name, setName] = useState("");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);


  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);


    try {
      const result = await authAPI.register(name, emailOrPhone, password);
      
      if (result.success) {
        // Registration successful
        if (window.showToast) {
          window.showToast("Registration successful! You can now login.", 'success');
        }
        // Clear form
        setName("");
        setEmailOrPhone("");
        setPassword("");
        // Optionally switch to login after a delay
        setTimeout(() => {
          switchToLogin();
        }, 2000);
      } else {
        // Registration failed
        if (window.showToast) {
          window.showToast(result.message || "Registration failed. Please try again.", 'error');
        }
      }
    } catch (error) {
      if (window.showToast) {
        window.showToast("An error occurred. Please try again.", 'error');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleRegister}>

      
      <div className="mb-3">
        <label className="form-label">Full Name</label>
        <input
          type="text"
          className="form-control"
          placeholder="Enter full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          disabled={isLoading}
        />
      </div>
      
      <div className="mb-3">
        <label className="form-label">Email or Phone</label>
        <input
          type="text"
          className="form-control"
          placeholder="Enter email or phone"
          value={emailOrPhone}
          onChange={(e) => setEmailOrPhone(e.target.value)}
          required
          disabled={isLoading}
        />
      </div>
      
      <div className="mb-3">
        <label className="form-label">Password</label>
        <input
          type="password"
          className="form-control"
          placeholder="Create password"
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
        {isLoading ? "Registering..." : "Register"}
      </button>
      
      <hr className="form-footer-divider" />
      <div className="form-footer">
        <span className="footer-text">Already have an account?</span>
        <button 
          type="button" 
          className="btn-link" 
          onClick={switchToLogin}
          disabled={isLoading}
        >
          Login
        </button>
      </div>
    </form>
  );
}

export default RegisterForm;

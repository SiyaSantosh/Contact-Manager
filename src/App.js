import React, { useState, useEffect } from "react";
import LoginForm from "./components/LoginForm";
import RegisterForm from "./components/RegisterForm";
import ContactManager from "./components/ContactManager";
import Profile from "./components/Profile";
import ToastContainer from "./components/ToastContainer";
import "./App.css";

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentPage, setCurrentPage] = useState('contacts'); // 'contacts' or 'profile'

  // Check if user is already logged in on app start
  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
      setIsAuthenticated(true);
    }
  }, []);

  // Add/remove auth-page class to body
  useEffect(() => {
    if (!isAuthenticated) {
      document.body.classList.add('auth-page');
    } else {
      document.body.classList.remove('auth-page');
    }
  }, [isAuthenticated]);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    setIsAuthenticated(false);
    setCurrentPage('contacts');
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  return (
    <>
      <ToastContainer />
      {isAuthenticated ? (
        currentPage === 'profile' ? (
          <Profile onLogout={handleLogout} onPageChange={handlePageChange} />
        ) : (
          <ContactManager onLogout={handleLogout} onPageChange={handlePageChange} />
        )
      ) : (
        <div className="auth-container">
          <h2 className="text-center mb-4 text-primary">
            {isLogin ? "Login" : "Register"}
          </h2>
          {isLogin ? (
            <LoginForm
              switchToRegister={() => setIsLogin(false)}
              onLoginSuccess={handleLoginSuccess}
            />
          ) : (
            <RegisterForm switchToLogin={() => setIsLogin(true)} />
          )}
        </div>
      )}
    </>
  );
}

export default App;

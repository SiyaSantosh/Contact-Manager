import React, { useState, useEffect } from "react";
import { authAPI } from "../services/api";
import "./Profile.css";

const Profile = ({ onLogout, onPageChange }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  
  // Profile editing states
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    emailOrPhone: ""
  });
  
  // Password change states
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
      fetchProfile(currentUser);
    } else {
      setLoading(false);
    }
  }, []); // Empty dependency array - only run once on mount

  const fetchProfile = async (user) => {
    if (!user) return;
    
    setLoading(true);
    
         try {
       const result = await authAPI.getProfile(user.id);
      
      if (result.success) {
        setUser(result.user);
        setEditForm({
          name: result.user.name,
          emailOrPhone: result.user.emailOrPhone
        });
      } else {
        if (window.showToast) {
          window.showToast(result.message, 'error');
        }
      }
    } catch (error) {
      if (window.showToast) {
        window.showToast("Failed to fetch profile", 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    if (!isEditing) {
      setEditForm({
        name: user.name,
        emailOrPhone: user.emailOrPhone
      });
    }

  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return;
    
    try {
      const result = await authAPI.updateProfile(currentUser.id, editForm);
      
      if (result.success) {
        setUser(result.user);
        setIsEditing(false);
        if (window.showToast) {
          window.showToast(result.message, 'success');
        }
        
        // Update localStorage with new user data
        const updatedUser = { ...currentUser, ...result.user };
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      } else {
        if (window.showToast) {
          window.showToast(result.message, 'error');
        }
      }
    } catch (error) {
      if (window.showToast) {
        window.showToast("Failed to update profile", 'error');
      }
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return;
    
    // Validate passwords
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New passwords don't match");
      return;
    }
    
    if (passwordForm.newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters");
      return;
    }
    
    setPasswordError("");
    setPasswordSuccess("");
    
    try {
      const result = await authAPI.changePassword(
        currentUser.id,
        passwordForm.currentPassword,
        passwordForm.newPassword
      );
      
      if (result.success) {
        setPasswordSuccess(result.message);
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: ""
        });
        setTimeout(() => {
          setShowPasswordModal(false);
          setPasswordSuccess("");
        }, 2000);
      } else {
        setPasswordError(result.message);
      }
    } catch (error) {
      setPasswordError("Failed to change password");
    }
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem('currentUser');
      window.location.reload();
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-loading">
          Loading profile...
        </div>
      </div>
    );
  }

  if (!loading && !user) {
    return (
      <div className="profile-page">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          flexDirection: 'column',
          gap: '1rem'
        }}>
          <h2>Not Authenticated</h2>
          <p>Please log in to access your profile.</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="#1565c0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="9" cy="7" r="4" stroke="#1565c0" strokeWidth="2"/>
              <path d="M23 21V19C23 18.1645 22.7155 17.3541 22.2094 16.7071C21.7033 16.0601 20.9999 15.6123 20.22 15.44" stroke="#1565c0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M16 3.13C16.8622 3.35031 17.6374 3.85071 18.2111 4.55232C18.7848 5.25392 19.125 6.11853 19.18 7.02" stroke="#1565c0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Contact Manager</span>
          </div>
          <nav className="nav">
            <button className="nav-btn" onClick={() => onPageChange && onPageChange('contacts')}>Contacts</button>
            <button className="nav-btn active">Profile</button>
            <button className="nav-btn" onClick={handleLogout}>Logout</button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        <div className="content-wrapper">
          <div className="page-header">
            <h1>User Profile</h1>
            <p>Manage your account information and settings</p>
          </div>
          
          <div className="content-card">
            {/* Error and Success Messages handled via toast */}

            {user && (
              <div className="profile-section">
                <div className="profile-header">
                  <h1>{user.name}</h1>
                  <p>{user.emailOrPhone}</p>
                </div>

                <div className="profile-section">
                  <h2>
                    <svg viewBox="0 0 24 24" fill="none">
                      <path d="M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="currentColor" strokeWidth="2"/>
                      <path d="M12 14C8.13401 14 5 17.134 5 21H19C19 17.134 15.866 14 12 14Z" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                    Personal Information
                  </h2>

                  {isEditing ? (
                    <form onSubmit={handleEditSubmit}>
                      <div className="profile-info">
                        <div className="profile-field">
                          <label htmlFor="name">Full Name</label>
                          <input
                            type="text"
                            id="name"
                            value={editForm.name}
                            onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                            required
                          />
                        </div>
                        
                        <div className="profile-field">
                          <label htmlFor="emailOrPhone">Email/Phone</label>
                          <input
                            type="text"
                            id="emailOrPhone"
                            value={editForm.emailOrPhone}
                            onChange={(e) => setEditForm({...editForm, emailOrPhone: e.target.value})}
                            required
                          />
                        </div>
                      </div>
                      
                      <div className="profile-actions">
                        <button type="submit" className="profile-btn btn-save">
                          <svg viewBox="0 0 24 24" fill="none">
                            <path d="M19 21H5C3.89543 21 3 20.1046 3 19V5C3 3.89543 3.89543 3 5 3H16L21 8V19C21 20.1046 20.1046 21 19 21Z" stroke="currentColor" strokeWidth="2"/>
                            <path d="M17 21V13H7V21" stroke="currentColor" strokeWidth="2"/>
                            <path d="M7 3V8H15" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                          Save Changes
                        </button>
                        <button 
                          type="button" 
                          className="profile-btn btn-cancel"
                          onClick={handleEditToggle}
                        >
                          <svg viewBox="0 0 24 24" fill="none">
                            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="profile-info">
                        <div className="profile-field">
                          <label>Full Name</label>
                          <input value={user.name} disabled />
                        </div>
                        
                        <div className="profile-field">
                          <label>Email/Phone</label>
                          <input value={user.emailOrPhone} disabled />
                        </div>
                      </div>
                      
                      <div className="profile-actions">
                        <button 
                          className="profile-btn btn-edit" 
                          onClick={handleEditToggle}
                        >
                          <svg viewBox="0 0 24 24" fill="none">
                            <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13" stroke="currentColor" strokeWidth="2"/>
                            <path d="M18.5 2.50023C18.8978 2.10297 19.4374 1.87891 20 1.87891C20.5626 1.87891 21.1022 2.10297 21.5 2.50023C21.8978 2.89749 22.1218 3.43705 22.1218 3.99973C22.1218 4.56241 21.8978 5.10197 21.5 5.49923L12 15.0002L8 16.0002L9 12.0002L18.5 2.50023Z" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                          Edit Profile
                        </button>
                        <button 
                          className="profile-btn btn-change-password" 
                          onClick={() => setShowPasswordModal(true)}
                        >
                          <svg viewBox="0 0 24 24" fill="none">
                            <path d="M15 7C15 7.6286 14.4737 8.4 13.5 8.4C12.5263 8.4 12 7.6286 12 7C12 6.3714 12.5263 5.6 13.5 5.6C14.4737 5.6 15 6.3714 15 7Z" stroke="currentColor" strokeWidth="2"/>
                            <path d="M9 7C9 7.6286 8.47368 8.4 7.5 8.4C6.52632 8.4 6 7.6286 6 7C6 6.3714 6.52632 5.6 7.5 5.6C8.47368 5.6 9 6.3714 9 7Z" stroke="currentColor" strokeWidth="2"/>
                            <path d="M15 7C15 7.6286 14.4737 8.4 13.5 8.4C12.5263 8.4 12 7.6286 12 7C12 6.3714 12.5263 5.6 13.5 5.6C14.4737 5.6 15 6.3714 15 7Z" stroke="currentColor" strokeWidth="2"/>
                            <path d="M9 7C9 7.6286 8.47368 8.4 7.5 8.4C6.52632 8.4 6 7.6286 6 7C6 6.3714 6.52632 5.6 7.5 5.6C8.47368 5.6 9 6.3714 9 7Z" stroke="currentColor" strokeWidth="2"/>
                            <path d="M12 14C8.13401 14 5 17.134 5 21H19C19 17.134 15.866 14 12 14Z" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                          Change Password
                        </button>
                        <button 
                          className="profile-btn btn-logout" 
                          onClick={handleLogout}
                        >
                          <svg viewBox="0 0 24 24" fill="none">
                            <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke="currentColor" strokeWidth="2"/>
                            <path d="M16 17L21 12L16 7" stroke="currentColor" strokeWidth="2"/>
                            <path d="M21 12H9" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                          Logout
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Change Password</h3>
              <button 
                className="modal-close" 
                onClick={() => setShowPasswordModal(false)}
              >
                ×
              </button>
            </div>
            
            <form onSubmit={handlePasswordSubmit}>
              <div className="modal-body">
                <div className="modal-field">
                  <label htmlFor="currentPassword">Current Password</label>
                  <input
                    type="password"
                    id="currentPassword"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                    required
                  />
                </div>
                
                <div className="modal-field">
                  <label htmlFor="newPassword">New Password</label>
                  <input
                    type="password"
                    id="newPassword"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                    required
                  />
                </div>
                
                <div className="modal-field">
                  <label htmlFor="confirmPassword">Confirm New Password</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                    required
                  />
                </div>
                
                {passwordError && (
                  <div className="alert alert-error">
                    {passwordError}
                  </div>
                )}
                
                {passwordSuccess && (
                  <div className="alert alert-success">
                    {passwordSuccess}
                  </div>
                )}
              </div>
              
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="modal-btn modal-btn-secondary" 
                  onClick={() => setShowPasswordModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="modal-btn modal-btn-primary">
                  Change Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;

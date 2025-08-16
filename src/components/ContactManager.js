import React, { useState, useEffect } from "react";
import ContactSearch from "./ContactSearch";
import ContactList from "./ContactList";
import ContactForm from "./ContactForm";
import ContactProfileModal from "./ContactProfileModal";
import Pagination from "./Pagination";
import { contactAPI } from "../services/api";

const ContactManager = ({ onLogout, onPageChange }) => {
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [selectedContact, setSelectedContact] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);

  
  // Get user from localStorage (set during login)
  const [currentUser, setCurrentUser] = useState(() => {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  });

  // Fetch contacts from backend
  useEffect(() => {
    if (!currentUser) {
      if (window.showToast) {
        window.showToast("User not authenticated", 'error');
      }
      return;
    }

    const fetchContacts = async () => {
      setLoading(true);
      
      console.log('Fetching contacts for user:', currentUser.id, 'page:', page, 'size:', size, 'search:', search, 'filterType:', filterType, 'fromDate:', fromDate, 'toDate:', toDate);
      
      try {
        const result = await contactAPI.getContacts(page, size, search, currentUser.id, fromDate, toDate, filterType);
        console.log('Contacts API result:', result);
        
        if (result.success) {
          console.log('Setting contacts:', result.contacts);
          setContacts(result.contacts);
          setTotalPages(result.totalPages);
          setTotalElements(result.totalElements);
        } else {
          console.error('Failed to fetch contacts:', result.message);
          if (window.showToast) {
            window.showToast(result.message, 'error');
          }
        }
      } catch (error) {
        console.error("Fetch contacts error:", error);
        if (window.showToast) {
          window.showToast("Failed to fetch contacts", 'error');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchContacts();
  }, [search, filterType, page, size, currentUser, fromDate, toDate]);

  const handleSearch = (value) => {
    setSearch(value);
    setPage(0);
  };

  const handleFilterChange = (value) => {
    setFilterType(value);
    setPage(0);
  };

  const handleDateFilterChange = (from, to) => {
    setFromDate(from);
    setToDate(to);
    setPage(0);
  };

  const handleCreate = () => {
    setEditingContact(null);
    setShowForm(true);
  };

  const handleViewProfile = (contact) => {
    setSelectedContact(contact);
    setShowProfileModal(true);
  };

  const handleEdit = (contact) => {
    setEditingContact(contact);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!currentUser) {
      if (window.showToast) {
        window.showToast("User not authenticated", 'error');
      }
      return;
    }

    if (window.confirm("Are you sure you want to delete this contact?")) {
      try {
        const result = await contactAPI.deleteContact(id, currentUser.id);
        
        if (result.success) {
          if (window.showToast) {
            window.showToast("Contact deleted successfully", 'success');
          }
          // Refresh the contacts list
          const refreshResult = await contactAPI.getContacts(page, size, search, currentUser.id, fromDate, toDate, filterType);
          if (refreshResult.success) {
            setContacts(refreshResult.contacts);
            setTotalPages(refreshResult.totalPages);
            setTotalElements(refreshResult.totalElements);
          }
        } else {
          if (window.showToast) {
            window.showToast(result.message, 'error');
          }
        }
      } catch (error) {
        if (window.showToast) {
          window.showToast("Failed to delete contact", 'error');
        }
        console.error("Delete contact error:", error);
      }
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingContact(null);
  };

  const handleFormSubmit = async (contact) => {
    if (!currentUser) {
      if (window.showToast) {
        window.showToast("User not authenticated", 'error');
      }
      return;
    }

    console.log('Submitting contact:', contact, 'for user:', currentUser.id);

    try {
      let result;
      
      if (editingContact) {
        // Update existing contact
        console.log('Updating contact:', editingContact.id);
        result = await contactAPI.updateContact(editingContact.id, contact, currentUser.id);
      } else {
        // Create new contact
        console.log('Creating new contact');
        result = await contactAPI.createContact(contact, currentUser.id);
      }
      
      console.log('Form submission result:', result);
      
      if (result.success) {
        if (window.showToast) {
          window.showToast(result.message, 'success');
        }
        setShowForm(false);
        setEditingContact(null);
        
        console.log('Refreshing contacts list...');
        // Refresh the contacts list
        const refreshResult = await contactAPI.getContacts(page, size, search, currentUser.id, fromDate, toDate, filterType);
        console.log('Refresh result:', refreshResult);
        if (refreshResult.success) {
          setContacts(refreshResult.contacts);
          setTotalPages(refreshResult.totalPages);
          setTotalElements(refreshResult.totalElements);
        }
      } else {
        if (window.showToast) {
          window.showToast(result.message, 'error');
        }
      }
    } catch (error) {
      console.error("Save contact error:", error);
      if (window.showToast) {
        window.showToast("Failed to save contact", 'error');
      }
    }
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem('currentUser');
      setCurrentUser(null);
      window.location.reload();
    }
  };

  // Show error if user is not authenticated
  if (!currentUser) {
    return (
      <div className="contact-manager-page">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          flexDirection: 'column',
          gap: '1rem'
        }}>
          <h2>Not Authenticated</h2>
          <p>Please log in to access the contact manager.</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="contact-manager-page">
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
            <button className="nav-btn active">Contacts</button>
            <button className="nav-btn" onClick={() => onPageChange && onPageChange('profile')}>Profile</button>
            <button className="nav-btn" onClick={handleLogout}>Logout</button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        <div className="content-wrapper">
          <div className="page-header">
            <h1>Contact Management</h1>
            <p>Welcome, {currentUser.name}! Manage your contacts efficiently</p>
          </div>
          
          <div className="content-card">
            {/* Error and Success Messages */}


            <div className="toolbar">
              <ContactSearch 
                value={search} 
                onSearch={handleSearch}
                onFilterChange={handleFilterChange}
                filterType={filterType}
                onDateFilterChange={handleDateFilterChange}
              />
              <button className="btn btn-primary create-btn" onClick={handleCreate}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M12 5V19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                Create Contact
              </button>
            </div>
            
            <ContactList
              contacts={contacts}
              loading={loading}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onViewProfile={handleViewProfile}
            />
            
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </div>
      </main>

      <ContactForm
        open={showForm}
        contact={editingContact}
        onClose={handleFormClose}
        onSubmit={handleFormSubmit}
      />

      <ContactProfileModal
        contact={selectedContact}
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
      />
    </div>
  );
};

export default ContactManager;

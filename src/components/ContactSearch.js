import React, { useState } from "react";

const ContactSearch = ({ value, onSearch, onFilterChange, filterType = "all", onDateFilterChange }) => {
  const [showFilters, setShowFilters] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  return (
    <div style={{ display: "flex", alignItems: "center", marginBottom: 16, flex: 1, gap: 12, position: "relative" }}>
      <span style={{ marginRight: 2, marginBottom: 10, color: '#1565c0', fontSize: 20 }}>
        <svg width="25" height="25" fill="none" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" stroke="#1565c0" strokeWidth="2"/><path stroke="#1565c0" strokeWidth="2" strokeLinecap="round" d="M20 20l-3.5-3.5"/></svg>
      </span>
      <input
        className="form-control"
        style={{ width: "100%" }}
        type="text"
        placeholder={
          filterType === "name" ? "Search by first or last name..." :
          filterType === "email" ? "Search by email address..." :
          filterType === "phone" ? "Search by phone number..." :
          filterType === "date-added" ? "Search by name (with date filter)..." :
          "Search by first or last name..."
        }
        value={value}
        onChange={e => onSearch(e.target.value)}
      />
      <button 
        onClick={() => setShowFilters(!showFilters)}
        style={{ 
          padding: "1.05rem 1.2rem", 
          border: "1.5px solid #d1d9e6", 
          borderRadius: "16px",
                  background: (fromDate || toDate || filterType !== "all") ? "#e3f0ff" : "#f7faff",
        color: (fromDate || toDate || filterType !== "all") ? "#1976d2" : "#6b7280",
          fontSize: "1.07rem",
          fontWeight: "500",
          height: "calc(1.05rem + 1.2rem + 1.07rem + 0.3rem)",
          alignSelf: "center",
          marginTop: "-18px",
          transition: "all 0.2s ease",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: "6px",
          textDecoration: "none",
          outline: "none",
          boxSizing: "border-box"
        }}
        onMouseEnter={(e) => {
          e.target.style.background = "#e3f0ff";
          e.target.style.borderColor = "#1976d2";
          e.target.style.textDecoration = "none";
        }}
        onMouseLeave={(e) => {
          e.target.style.background = "#f7faff";
          e.target.style.borderColor = "#d1d9e6";
          e.target.style.textDecoration = "none";
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Filter
      </button>
      
      {showFilters && (
        <div style={{
          position: "absolute",
          top: "calc(100% + 12px)",
          right: 0,
          background: "#fff",
          border: "1.5px solid #e3e8ee",
          borderRadius: "18px",
          boxShadow: "0 8px 32px rgba(21,101,192,0.13), 0 2px 8px rgba(0,0,0,0.06)",
          padding: "2rem",
          zIndex: 10,
          minWidth: "320px",
          backdropFilter: "blur(8px)",
          animation: "fadeInUp 0.3s ease-out"
        }}>
          <div style={{ marginBottom: "1.5rem" }}>
            <label style={{ 
              display: "block", 
              marginBottom: "0.5rem", 
              fontWeight: "600", 
              color: "#374151",
              fontSize: "0.95rem"
            }}>
              Filter by:
            </label>
            <select 
              className="form-control" 
              value={filterType} 
              onChange={(e) => onFilterChange(e.target.value)}
              style={{ width: "100%" }}
            >
              <option value="all">All Contacts</option>
              <option value="date-added">Date Added</option>
              <option value="name">Name</option>
              <option value="email">Email</option>
              <option value="phone">Phone</option>
              <option value="recent">Recently Added</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
          
          {filterType === "date-added" && (
            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ 
                display: "block", 
                marginBottom: "0.5rem", 
                fontWeight: "600", 
                color: "#374151",
                fontSize: "0.95rem"
              }}>
                Date Range:
              </label>
              <div style={{ display: "flex", gap: "10px" }}>
                <input 
                  type="date" 
                  className="form-control" 
                  placeholder="From Date"
                  style={{ flex: 1 }}
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                />
                <input 
                  type="date" 
                  className="form-control" 
                  placeholder="To Date"
                  style={{ flex: 1 }}
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </div>
            </div>
          )}
          
          <div style={{ 
            display: "flex", 
            justifyContent: "flex-end", 
            gap: "10px",
            paddingTop: "0.8rem",
            borderTop: "1px solid #f3f4f6"
          }}>
            <button 
              onClick={() => {
                setFromDate("");
                setToDate("");
                if (onDateFilterChange) {
                  onDateFilterChange("", "");
                }
                setShowFilters(false);
              }}
              style={{ 
                padding: "8px 16px",
                fontSize: "0.9rem",
                color: "#6b7280",
                textDecoration: "none",
                background: "none",
                border: "none",
                cursor: "pointer"
              }}
            >
              Clear
            </button>
            <button 
              className="btn btn-primary" 
              style={{ 
                padding: "8px 16px", 
                fontSize: "0.9rem",
                borderRadius: "12px"
              }}
              onClick={() => {
                if (filterType === "date-added" && onDateFilterChange) {
                  onDateFilterChange(fromDate, toDate);
                }
                setShowFilters(false);
              }}
            >
              Apply Filter
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactSearch;

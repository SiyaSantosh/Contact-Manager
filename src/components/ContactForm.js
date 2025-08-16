import React, { useState, useEffect } from "react";

const ContactForm = ({ open, contact, onClose, onSubmit }) => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [title, setTitle] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const [personalEmail, setPersonalEmail] = useState("");
  const [workPhone, setWorkPhone] = useState("");
  const [homePhone, setHomePhone] = useState("");
  const [mobilePhone, setMobilePhone] = useState("");

  useEffect(() => {
    if (contact) {
      setFirstName(contact.firstName || "");
      setLastName(contact.lastName || "");
      setEmail(contact.email || "");
      setPhone(contact.phone || "");
      setTitle(contact.title || "");
      setWorkEmail(contact.workEmail || "");
      setPersonalEmail(contact.personalEmail || "");
      setWorkPhone(contact.workPhone || "");
      setHomePhone(contact.homePhone || "");
      setMobilePhone(contact.mobilePhone || "");
    } else {
      setFirstName("");
      setLastName("");
      setEmail("");
      setPhone("");
      setTitle("");
      setWorkEmail("");
      setPersonalEmail("");
      setWorkPhone("");
      setHomePhone("");
      setMobilePhone("");
    }
  }, [contact, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...contact,
      firstName,
      lastName,
      email,
      phone,
      title,
      workEmail,
      personalEmail,
      workPhone,
      homePhone,
      mobilePhone,
    });
  };

  if (!open) return null;

  return (
    <div style={modalOverlayStyle}>
      <div style={modalStyle}>
        <h3 style={{ marginBottom: 18 }}>{contact ? "Update Contact" : "Create Contact"}</h3>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">First Name *</label>
            <input className="form-control" value={firstName} onChange={e => setFirstName(e.target.value)} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Last Name *</label>
            <input className="form-control" value={lastName} onChange={e => setLastName(e.target.value)} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Title</label>
            <input className="form-control" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., CEO, Manager, Developer" />
          </div>
          <div className="mb-3">
            <label className="form-label">Primary Email *</label>
            <input className="form-control" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Work Email</label>
            <input className="form-control" type="email" value={workEmail} onChange={e => setWorkEmail(e.target.value)} />
          </div>
          <div className="mb-3">
            <label className="form-label">Personal Email</label>
            <input className="form-control" type="email" value={personalEmail} onChange={e => setPersonalEmail(e.target.value)} />
          </div>
          <div className="mb-3">
            <label className="form-label">Primary Phone *</label>
            <input className="form-control" value={phone} onChange={e => setPhone(e.target.value)} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Work Phone</label>
            <input className="form-control" value={workPhone} onChange={e => setWorkPhone(e.target.value)} />
          </div>
          <div className="mb-3">
            <label className="form-label">Home Phone</label>
            <input className="form-control" value={homePhone} onChange={e => setHomePhone(e.target.value)} />
          </div>
          <div className="mb-3">
            <label className="form-label">Mobile Phone</label>
            <input className="form-control" value={mobilePhone} onChange={e => setMobilePhone(e.target.value)} />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
            <button type="button" className="btn-link" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{contact ? "Update" : "Create"}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const modalOverlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100vw",
  height: "100vh",
  background: "rgba(0,0,0,0.18)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1000,
};

const modalStyle = {
  background: "#fff",
  borderRadius: 18,
  boxShadow: "0 8px 32px rgba(21,101,192,0.13)",
  padding: "2rem 2.2rem 1.5rem 2.2rem",
  minWidth: 400,
  maxWidth: 500,
  width: "100%",
  maxHeight: "90vh",
  overflowY: "auto",
};

export default ContactForm;

import React from "react";

const ContactList = ({ contacts, loading, onEdit, onDelete, onViewProfile }) => {
  console.log('ContactList received:', { contacts, loading, contactsLength: contacts?.length });
  
  return (
    <div style={{ overflowX: "auto" }}>
      <table className="table" style={{ width: "100%", marginBottom: 0 }}>
        <thead>
          <tr>
            <th>First Name</th>
            <th>Last Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={5} style={{ textAlign: "center" }}>Loading...</td>
            </tr>
          ) : contacts.length === 0 ? (
            <tr>
              <td colSpan={5} style={{ textAlign: "center" }}>No contacts found.</td>
            </tr>
          ) : (
            contacts.map((contact) => (
              <tr key={contact.id}>
                <td>{contact.firstName}</td>
                <td>{contact.lastName}</td>
                <td>{contact.email}</td>
                <td>{contact.phone}</td>
                <td>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <button className="btn-link" onClick={() => onViewProfile(contact)}>
                      View Profile
                    </button>
                    <button className="btn-link" onClick={() => onEdit(contact)}>
                      Update
                    </button>
                    <button className="btn-link" style={{ color: '#d32f2f' }} onClick={() => onDelete(contact.id)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ContactList;

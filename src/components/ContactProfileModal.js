import React from 'react';
import './ContactProfileModal.css';

const ContactProfileModal = ({ contact, isOpen, onClose }) => {
  if (!isOpen || !contact) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="contact-profile-modal-overlay" onClick={onClose}>
      <div className="contact-profile-modal-content" onClick={(e) => e.stopPropagation()}>
                 <div className="contact-profile-modal-header">
           <div className="contact-profile-avatar">
             <span>{contact.firstName?.charAt(0)}{contact.lastName?.charAt(0)}</span>
           </div>
           <div className="contact-profile-info">
             <h2>{contact.firstName} {contact.lastName}</h2>
           </div>
           <button className="contact-profile-modal-close" onClick={onClose}>
             ×
           </button>
         </div>

                 <div className="contact-profile-modal-body">
           {/* Title Section */}
           {contact.title && (
             <div className="contact-profile-section">
               <h3>
                 <svg viewBox="0 0 24 24" fill="none">
                   <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2"/>
                   <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2"/>
                   <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2"/>
                 </svg>
                 Professional Information
               </h3>
               <div className="contact-profile-fields">
                 <div className="contact-profile-field">
                   <label>Title</label>
                   <span>{contact.title}</span>
                 </div>
               </div>
             </div>
           )}

           {/* Email Addresses */}
           <div className="contact-profile-section">
            <h3>
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" strokeWidth="2"/>
                <path d="M22 6L12 13L2 6" stroke="currentColor" strokeWidth="2"/>
              </svg>
              Email Addresses
            </h3>
            <div className="contact-profile-fields">
              {contact.email && (
                <div className="contact-profile-field">
                  <label>Primary Email</label>
                  <span>{contact.email}</span>
                </div>
              )}
              {contact.workEmail && (
                <div className="contact-profile-field">
                  <label>Work Email</label>
                  <span>{contact.workEmail}</span>
                </div>
              )}
              {contact.personalEmail && (
                <div className="contact-profile-field">
                  <label>Personal Email</label>
                  <span>{contact.personalEmail}</span>
                </div>
              )}
            </div>
          </div>

          {/* Phone Numbers */}
          <div className="contact-profile-section">
            <h3>
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M22 16.92V19.92C22.0011 20.1985 21.9441 20.4742 21.8325 20.7293C21.7209 20.9844 21.5573 21.2136 21.3521 21.4019C21.1469 21.5902 20.9046 21.7335 20.6407 21.8227C20.3769 21.9119 20.0973 21.9454 19.82 21.92C16.7428 21.5856 13.787 20.5341 11.19 18.85C8.77382 17.3146 6.72533 15.2661 5.18999 12.85C3.49997 10.2412 2.44824 7.27099 2.11999 4.18C2.09456 3.90347 2.12787 3.62476 2.21649 3.36162C2.30512 3.09849 2.44756 2.85669 2.63476 2.65181C2.82196 2.44693 3.0498 2.28337 3.30351 2.17153C3.55722 2.05968 3.83149 2.00214 4.10999 2.00001H7.10999C7.59522 1.99522 8.06574 2.16708 8.43376 2.48353C8.80178 2.79999 9.042 3.23945 9.10999 3.72001C9.23662 4.68007 9.47144 5.62273 9.80999 6.53001C9.94454 6.88792 9.97348 7.27675 9.89381 7.65319C9.81415 8.02963 9.62976 8.37471 9.35999 8.65001L8.08999 9.92001C9.51355 12.4136 11.5864 14.4865 14.08 15.91L15.35 14.64C15.6253 14.3702 15.9704 14.1858 16.3468 14.1062C16.7233 14.0265 17.1121 14.0555 17.47 14.19C18.3773 14.5286 19.3199 14.7634 20.28 14.89C20.7658 14.9585 21.2094 15.2032 21.5265 15.5775C21.8437 15.9518 22.0122 16.4296 22 16.92Z" stroke="currentColor" strokeWidth="2"/>
              </svg>
              Phone Numbers
            </h3>
            <div className="contact-profile-fields">
              {contact.phone && (
                <div className="contact-profile-field">
                  <label>Primary Phone</label>
                  <span>{contact.phone}</span>
                </div>
              )}
              {contact.workPhone && (
                <div className="contact-profile-field">
                  <label>Work Phone</label>
                  <span>{contact.workPhone}</span>
                </div>
              )}
              {contact.homePhone && (
                <div className="contact-profile-field">
                  <label>Home Phone</label>
                  <span>{contact.homePhone}</span>
                </div>
              )}
              {contact.mobilePhone && (
                <div className="contact-profile-field">
                  <label>Mobile Phone</label>
                  <span>{contact.mobilePhone}</span>
                </div>
              )}
            </div>
          </div>

          {/* Additional Information */}
          <div className="contact-profile-section">
            <h3>
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20Z" stroke="currentColor" strokeWidth="2"/>
                <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2"/>
              </svg>
              Additional Information
            </h3>
            <div className="contact-profile-fields">
              <div className="contact-profile-field">
                <label>Created</label>
                <span>{formatDate(contact.createdAt)}</span>
              </div>
              {contact.updatedAt && (
                <div className="contact-profile-field">
                  <label>Last Updated</label>
                  <span>{formatDate(contact.updatedAt)}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="contact-profile-modal-footer">
          <button className="contact-profile-modal-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContactProfileModal;

const API_BASE_URL = 'http://localhost:8080/api';

export const authAPI = {
  // Login user
  login: async (emailOrPhone, password) => {
    try {
      console.log('Attempting login with:', { emailOrPhone, password });
      
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          emailOrPhone: emailOrPhone,
          password: password
        })
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      // Check if response is ok first
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Response not ok:', errorText);
        return { success: false, message: `Login failed: ${response.status}` };
      }

      // Try to parse JSON response
      let result;
      try {
        result = await response.json();
        console.log('Parsed response:', result);
      } catch (parseError) {
        console.error('Failed to parse JSON:', parseError);
        const textResponse = await response.text();
        console.log('Text response:', textResponse);
        
        // Handle plain text response (fallback)
        if (textResponse.includes('Login success')) {
          return { success: true, message: 'Login successful' };
        } else {
          return { success: false, message: textResponse || 'Login failed' };
        }
      }
      
      if (result.success) {
        return { success: true, message: result.message, user: result.user };
      } else {
        return { success: false, message: result.message || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  },

  // Register user
  register: async (name, emailOrPhone, password) => {
    try {
      console.log('Attempting registration with:', { name, emailOrPhone, password });
      
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name,
          emailOrPhone: emailOrPhone,
          password: password
        })
      });

      console.log('Registration response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Registration response not ok:', errorText);
        return { success: false, message: `Registration failed: ${response.status}` };
      }

      let result;
      try {
        result = await response.json();
        console.log('Registration parsed response:', result);
      } catch (parseError) {
        console.error('Failed to parse registration JSON:', parseError);
        const textResponse = await response.text();
        console.log('Registration text response:', textResponse);
        
        if (textResponse.includes('Registered successfully')) {
          return { success: true, message: 'Registration successful' };
        } else {
          return { success: false, message: textResponse || 'Registration failed' };
        }
      }
      
      if (result.success) {
        return { success: true, message: result.message };
      } else {
        return { success: false, message: result.message || 'Registration failed' };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  },

  // Get user profile
  getProfile: async (userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile/${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        return { success: true, user: result.user };
      } else {
        return { success: false, message: result.message || 'Failed to fetch profile' };
      }
    } catch (error) {
      console.error('Get profile error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  },

  // Update user profile
  updateProfile: async (userId, userData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData)
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        return { success: true, message: result.message, user: result.user };
      } else {
        return { success: false, message: result.message || 'Failed to update profile' };
      }
    } catch (error) {
      console.error('Update profile error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  },

  // Change password
  changePassword: async (userId, currentPassword, newPassword) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/change-password/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          currentPassword: currentPassword,
          newPassword: newPassword
        })
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        return { success: true, message: result.message };
      } else {
        return { success: false, message: result.message || 'Failed to change password' };
      }
    } catch (error) {
      console.error('Change password error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  }
};

export const contactAPI = {
  // Get all contacts with pagination and search
  getContacts: async (page = 0, size = 10, search = '', userId, fromDate = '', toDate = '', filterType = 'all') => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        size: size.toString(),
        search: search,
        userId: userId.toString(),
        filterType: filterType
      });

      // Add date parameters if provided
      if (fromDate) {
        params.append('fromDate', fromDate);
      }
      if (toDate) {
        params.append('toDate', toDate);
      }

      const response = await fetch(`${API_BASE_URL}/contacts?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        return { 
          success: true, 
          contacts: result.contacts,
          totalPages: result.totalPages,
          totalElements: result.totalElements,
          currentPage: result.currentPage,
          size: result.size
        };
      } else {
        return { success: false, message: result.message || 'Failed to fetch contacts' };
      }
    } catch (error) {
      console.error('Get contacts error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  },

  // Get a single contact
  getContact: async (id, userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/contacts/${id}?userId=${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        return { success: true, contact: result.contact };
      } else {
        return { success: false, message: result.message || 'Failed to fetch contact' };
      }
    } catch (error) {
      console.error('Get contact error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  },

  // Create a new contact
  createContact: async (contact, userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/contacts?userId=${userId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contact)
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        return { success: true, message: result.message, contact: result.contact };
      } else {
        return { success: false, message: result.message || 'Failed to create contact' };
      }
    } catch (error) {
      console.error('Create contact error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  },

  // Update an existing contact
  updateContact: async (id, contact, userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/contacts/${id}?userId=${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contact)
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        return { success: true, message: result.message, contact: result.contact };
      } else {
        return { success: false, message: result.message || 'Failed to update contact' };
      }
    } catch (error) {
      console.error('Update contact error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  },

  // Delete a contact
  deleteContact: async (id, userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/contacts/${id}?userId=${userId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        return { success: true, message: result.message };
      } else {
        return { success: false, message: result.message || 'Failed to delete contact' };
      }
    } catch (error) {
      console.error('Delete contact error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  },

  // Get contact count
  getContactCount: async (userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/contacts/count?userId=${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        return { success: true, count: result.count };
      } else {
        return { success: false, message: result.message || 'Failed to get contact count' };
      }
    } catch (error) {
      console.error('Get contact count error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  }
};

/* State & REST API Database Management for EventHive */

const API_BASE_URL = 'http://localhost:5000/api';

class StateManager {
  constructor() {
    this.state = {
      currentUser: {
        id: 'usr_1',
        name: 'Priya Sharma',
        email: 'priya@eventhive.com',
        role: 'attendee',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
        registrations: [],
        savedEvents: [],
        interests: []
      },
      categories: [],
      events: [],
      venues: [],
      bookingRequests: [],
      communities: []
    };
    this.listeners = [];
    this.initialized = false;
  }

  async fetchInitialData() {
    try {
      const [userRes, catRes, evtRes, venRes, bookRes, comRes] = await Promise.all([
        fetch(`${API_BASE_URL}/users/usr_1`),
        fetch(`${API_BASE_URL}/categories`),
        fetch(`${API_BASE_URL}/events`),
        fetch(`${API_BASE_URL}/venues`),
        fetch(`${API_BASE_URL}/bookings`),
        fetch(`${API_BASE_URL}/communities`)
      ]);

      if (userRes.ok) this.state.currentUser = await userRes.json();
      if (catRes.ok) this.state.categories = await catRes.json();
      if (evtRes.ok) this.state.events = await evtRes.json();
      if (venRes.ok) this.state.venues = await venRes.json();
      if (bookRes.ok) this.state.bookingRequests = await bookRes.json();
      if (comRes.ok) this.state.communities = await comRes.json();

      this.initialized = true;
      this.notifyListeners();
    } catch (error) {
      console.error('❌ Failed to fetch state from REST API:', error);
    }
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notifyListeners() {
    this.listeners.forEach(l => l(this.state));
  }

  // State & API Actions
  async setRole(role) {
    this.state.currentUser.role = role;
    this.notifyListeners();
    try {
      await fetch(`${API_BASE_URL}/users/${this.state.currentUser.id}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role })
      });
    } catch (e) {
      console.error('Failed to update role on server:', e);
    }
  }

  async registerForEvent(eventId) {
    try {
      const res = await fetch(`${API_BASE_URL}/events/${eventId}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: this.state.currentUser.id })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await this.fetchInitialData();
        return data;
      } else {
        return { success: false, message: data.message || 'Registration failed' };
      }
    } catch (e) {
      return { success: false, message: 'Server error while registering' };
    }
  }

  async cancelRegistration(eventId) {
    try {
      const res = await fetch(`${API_BASE_URL}/events/${eventId}/register`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: this.state.currentUser.id })
      });
      const data = await res.json();
      if (res.ok) {
        await this.fetchInitialData();
        return data;
      } else {
        return { success: false, message: data.message || 'Cancel registration failed' };
      }
    } catch (e) {
      return { success: false, message: 'Server error' };
    }
  }

  async createEvent(eventData) {
    try {
      const res = await fetch(`${API_BASE_URL}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...eventData,
          organizerId: this.state.currentUser.id,
          organizer: this.state.currentUser.name
        })
      });
      if (res.ok) {
        const newEvent = await res.json();
        await this.fetchInitialData();
        return { success: true, event: newEvent };
      } else {
        const err = await res.json();
        return { success: false, message: err.message };
      }
    } catch (e) {
      return { success: false, message: 'Failed to create event on server' };
    }
  }

  async createVenue(venueData) {
    try {
      const res = await fetch(`${API_BASE_URL}/venues`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...venueData,
          ownerId: this.state.currentUser.id,
          owner: this.state.currentUser.name
        })
      });
      if (res.ok) {
        const newVenue = await res.json();
        await this.fetchInitialData();
        return { success: true, venue: newVenue };
      } else {
        const err = await res.json();
        return { success: false, message: err.message };
      }
    } catch (e) {
      return { success: false, message: 'Failed to create venue on server' };
    }
  }

  async updateBookingStatus(requestId, newStatus) {
    try {
      const res = await fetch(`${API_BASE_URL}/bookings/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        await this.fetchInitialData();
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  }

  async addReview(eventId, rating, comment) {
    try {
      const res = await fetch(`${API_BASE_URL}/events/${eventId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating,
          comment,
          userId: this.state.currentUser.id,
          userName: this.state.currentUser.name
        })
      });
      if (res.ok) {
        await this.fetchInitialData();
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  }
}

export const store = new StateManager();

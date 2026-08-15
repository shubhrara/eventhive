import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbDir = path.join(__dirname, 'db');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = process.env.DB_FILE ? path.resolve(__dirname, process.env.DB_FILE) : path.join(dbDir, 'eventhive.db');

sqlite3.verbose();

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Could not connect to SQLite database:', err.message);
  } else {
    console.log('✅ Connected to SQLite database at:', dbPath);
  }
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON;');

// Promise wrappers for async/await
export const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

export const getOne = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

export const run = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

export const exec = (sql) => {
  return new Promise((resolve, reject) => {
    db.exec(sql, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

// Auto Table Initialization and Seeding
export async function initDatabase() {
  const schemaSql = `
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'attendee',
      avatar TEXT,
      interests TEXT
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      icon TEXT,
      bg TEXT,
      border TEXT
    );

    CREATE TABLE IF NOT EXISTS venues (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL,
      owner TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      description TEXT,
      location TEXT NOT NULL,
      city TEXT NOT NULL DEFAULT 'Pune',
      hourly_rate REAL NOT NULL,
      capacity INTEGER NOT NULL,
      image TEXT,
      facilities TEXT,
      FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      organizer_id TEXT NOT NULL,
      organizer TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      raw_date TEXT,
      city TEXT NOT NULL DEFAULT 'Pune',
      location TEXT NOT NULL,
      total_spots INTEGER NOT NULL,
      registered_count INTEGER NOT NULL DEFAULT 0,
      price REAL NOT NULL DEFAULT 0,
      is_free INTEGER NOT NULL DEFAULT 1,
      rating REAL DEFAULT 5.0,
      reviews_count INTEGER DEFAULT 0,
      venue_id TEXT,
      image TEXT,
      FOREIGN KEY (organizer_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS booking_requests (
      id TEXT PRIMARY KEY,
      venue_id TEXT NOT NULL,
      organizer_name TEXT NOT NULL,
      event_name TEXT NOT NULL,
      requested_date TEXT NOT NULL,
      hours_needed INTEGER NOT NULL DEFAULT 3,
      total_amount REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS registrations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      event_id TEXT NOT NULL,
      UNIQUE(user_id, event_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      user TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS communities (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      members INTEGER NOT NULL DEFAULT 0,
      image TEXT
    );
  `;

  await exec(schemaSql);

  // Check if users exist. If empty, seed initial data.
  const userCount = await getOne('SELECT COUNT(*) as count FROM users');
  if (userCount.count === 0) {
    console.log('🌱 Database is empty. Seeding initial data...');
    await seedDatabase();
  }
}

async function seedDatabase() {
  // 1. Seed Users
  await run(`
    INSERT INTO users (id, name, email, role, avatar, interests) VALUES
    ('usr_1', 'Priya Sharma', 'priya@eventhive.com', 'attendee', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', '["Coding Meetups", "Art Workshops", "Dance Workshops"]'),
    ('usr_2', 'Ananya Deshmukh', 'ananya@eventhive.com', 'organizer', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', '["Yoga Sessions"]'),
    ('usr_3', 'Rahul Mehta', 'rahul@eventhive.com', 'organizer', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', '["Art Workshops"]'),
    ('usr_4', 'Vikram Kulkarni', 'vikram@eventhive.com', 'organizer', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', '["Networking Events"]');
  `);

  // 2. Seed Categories
  await run(`
    INSERT INTO categories (id, name, icon, bg, border) VALUES
    ('cat_1', 'Art Workshops', '🎨', '#FFF5F5', '#FED7D7'),
    ('cat_2', 'Coding Meetups', '💻', '#EFF6FF', '#BFDBFE'),
    ('cat_3', 'Photography Walks', '📷', '#FEFCE8', '#FEF08A'),
    ('cat_4', 'Book Clubs', '📚', '#ECFDF5', '#A7F3D0'),
    ('cat_5', 'Yoga Sessions', '🧘', '#FDF2F8', '#FBCFE8'),
    ('cat_6', 'Networking Events', '🤝', '#F3E8FF', '#DDD6FE'),
    ('cat_7', 'Open Mic', '🎙️', '#FEFCE8', '#FEF08A'),
    ('cat_8', 'Board Games', '🎲', '#E0F2FE', '#BAE6FD'),
    ('cat_9', 'Dance Workshops', '🎵', '#FAF5FF', '#E9D5FF'),
    ('cat_10', 'Volunteering', '🌱', '#ECFDF5', '#A7F3D0');
  `);

  // 3. Seed Venues
  await run(`
    INSERT INTO venues (id, owner_id, owner, name, type, description, location, city, hourly_rate, capacity, image, facilities) VALUES
    ('vn_1', 'usr_1', 'Rohan Joshi', 'Rhythm Dance Studio', 'Studio', 'Spacious 1200 sq.ft dance studio equipped with premium audio equipment, full-length mirror wall, and resilient sprung floor.', 'Kothrud, Pune', 'Pune', 1200, 40, 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=800', '["Sound System", "Wooden Flooring", "Mirrors", "Air Conditioning", "Changing Room"]'),
    ('vn_2', 'usr_1', 'Kavita Roy', 'Pagdandi Bookstore Cafe', 'Café / Bookstore', 'An cozy indie bookstore cafe with warm lighting, perfect for book readings, acoustic sessions, and intimate workshops.', 'Baner, Pune', 'Pune', 800, 25, 'https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=800', '["Coffee Bar", "Seating", "High-Speed Wi-Fi", "Projector", "Quiet Zone"]'),
    ('vn_3', 'usr_1', 'Neha Agarwal', 'Cowrks Koregaon Park', 'Coworking / Event Hall', 'State-of-the-art modern event arena ideal for tech meetups, hackathons, seminars, and networking mixers.', 'Koregaon Park, Pune', 'Pune', 2500, 80, 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800', '["Stage", "AV Tech & Mics", "High-Speed Wi-Fi", "Catering Support", "Parking"]'),
    ('vn_4', 'usr_1', 'Samir Sheikh', 'The Comedy Cafe & Rooftop', 'Rooftop / Cafe', 'Vibrant rooftop venue with a dedicated stage, professional spotlights, and cozy seating arrangements.', 'Viman Nagar, Pune', 'Pune', 1800, 70, 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800', '["Stage Lighting", "Microphones", "Outdoor Rooftop", "Bar & Snacks", "Valet"]');
  `);

  // 4. Seed Events
  await run(`
    INSERT INTO events (id, organizer_id, organizer, title, description, category, date, raw_date, city, location, total_spots, registered_count, price, is_free, rating, reviews_count, venue_id, image) VALUES
    ('evt_1', 'usr_1', 'Priya Sharma', 'Indie Coding Meetup: Building with AI', 'Join local developers, indie hackers, and AI enthusiasts to demo projects, learn about LLM agents, and build together in a collaborative environment.', 'Coding Meetups', 'Jul 11 · 18:00', '2026-07-11T18:00:00', 'Pune', 'Cowrks Koregaon Park, Pune', 50, 19, 199, 0, 4.6, 1, 'vn_3', 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800'),
    ('evt_2', 'usr_1', 'Priya Sharma', 'Sunrise Photography Walk in Old City', 'Capture the golden hour light in historical alleyways and heritage monuments. Open to mobile photography as well as DSLR users.', 'Photography Walks', 'Jul 8 · 05:30', '2026-07-08T05:30:00', 'Pune', 'Shaniwar Wada Fort, Pune', 25, 14, 0, 1, 4.4, 0, NULL, 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800'),
    ('evt_3', 'usr_1', 'Priya Sharma', 'Bollywood Dance Workshop', 'A high-energy 90-minute routine blending modern Bollywood and Hip-Hop moves! Beginners welcome.', 'Dance Workshops', 'Jul 17 · 18:30', '2026-07-17T18:30:00', 'Pune', 'Rhythm Dance Studio, Pune', 30, 13, 599, 0, 4.3, 0, 'vn_1', 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=800'),
    ('evt_4', 'usr_1', 'Priya Sharma', 'Open Mic Comedy Night', 'Watch up-and-coming standup comedians test out fresh material, or step up to the mic yourself!', 'Open Mic', 'Jul 9 · 20:00', '2026-07-09T20:00:00', 'Pune', 'The Comedy Cafe, Pune', 60, 7, 299, 0, 4.5, 0, 'vn_4', 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=800'),
    ('evt_5', 'usr_1', 'Priya Sharma', 'Monthly Book Club: Sci-Fi Edition', 'Discussing "Project Hail Mary" by Andy Weir with artisanal coffee in a cozy bookstore ambiance.', 'Book Clubs', 'Jul 13 · 17:00', '2026-07-13T17:00:00', 'Pune', 'Pagdandi Bookstore Cafe, Pune', 20, 7, 0, 1, 4.2, 0, 'vn_2', 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800'),
    ('evt_6', 'usr_2', 'Ananya Deshmukh', 'Morning Flow Yoga & Sound Healing', 'Rejuvenate your body and mind with outdoor Vinyasa flow followed by Tibetan singing bowl meditation.', 'Yoga Sessions', 'Jul 15 · 07:00', '2026-07-15T07:00:00', 'Pune', 'Koregaon Park Garden, Pune', 20, 12, 0, 1, 4.9, 0, NULL, 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800'),
    ('evt_7', 'usr_3', 'Rahul Mehta', 'Watercolor Painting Workshop for Beginners', 'Learn color blending, wash techniques, and take home your first framed landscape painting. All materials provided!', 'Art Workshops', 'Jul 20 · 11:00', '2026-07-20T11:00:00', 'Pune', 'Art & Soul Studio, FC Road, Pune', 15, 8, 499, 0, 4.8, 0, NULL, 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=800'),
    ('evt_8', 'usr_4', 'Vikram Kulkarni', 'Founders & Builders Coffee Networking', 'Casual networking morning for startup founders, product managers, designers, and tech creators.', 'Networking Events', 'Jul 22 · 10:00', '2026-07-22T10:00:00', 'Pune', 'Third Wave Coffee, Viman Nagar, Pune', 40, 25, 0, 1, 4.7, 0, NULL, 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800');
  `);

  // 5. Seed Booking Requests
  await run(`
    INSERT INTO booking_requests (id, venue_id, organizer_name, event_name, requested_date, hours_needed, total_amount, status) VALUES
    ('br_1', 'vn_1', 'Priya Sharma', 'Bollywood Dance Workshop', '2026-07-17', 2, 2400, 'Approved');
  `);

  // 6. Seed Registrations
  await run(`
    INSERT INTO registrations (id, user_id, event_id) VALUES
    ('reg_1', 'usr_1', 'evt_1'),
    ('reg_2', 'usr_1', 'evt_3');
  `);

  // 7. Seed Reviews
  await run(`
    INSERT INTO reviews (id, event_id, user_id, user, rating, comment, created_at) VALUES
    ('rev_1', 'evt_1', 'usr_1', 'Aarav Patel', 5, 'Awesome community vibe! Learned a ton about modern frontend stack.', '2 days ago');
  `);

  // 8. Seed Communities
  await run(`
    INSERT INTO communities (id, name, category, members, image) VALUES
    ('com_1', 'Pune Tech & Builders Hub', 'Coding Meetups', 1240, 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=500'),
    ('com_2', 'Art & Soul Collective', 'Art Workshops', 890, 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=500'),
    ('com_3', 'Old City Photographers Guild', 'Photography Walks', 640, 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=500');
  `);

  console.log('✅ SQLite database successfully seeded!');
}

export default db;

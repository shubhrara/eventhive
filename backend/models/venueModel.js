import { query, getOne, run } from '../database.js';

export async function getAllVenues() {
  const venues = await query('SELECT * FROM venues ORDER BY id DESC');
  return venues.map(v => {
    let facilities = [];
    if (v.facilities) {
      try {
        facilities = JSON.parse(v.facilities);
      } catch (e) {
        facilities = v.facilities.split(',').map(f => f.trim());
      }
    }
    return {
      id: v.id,
      name: v.name,
      owner: v.owner,
      ownerId: v.owner_id,
      type: v.type,
      capacity: v.capacity,
      rate: v.hourly_rate,
      location: v.location,
      city: v.city,
      image: v.image,
      facilities,
      description: v.description
    };
  });
}

export async function getVenueById(id) {
  const v = await getOne('SELECT * FROM venues WHERE id = ?', [id]);
  if (!v) return null;

  let facilities = [];
  if (v.facilities) {
    try {
      facilities = JSON.parse(v.facilities);
    } catch (e) {
      facilities = v.facilities.split(',').map(f => f.trim());
    }
  }

  return {
    id: v.id,
    name: v.name,
    owner: v.owner,
    ownerId: v.owner_id,
    type: v.type,
    capacity: v.capacity,
    rate: v.hourly_rate,
    location: v.location,
    city: v.city,
    image: v.image,
    facilities,
    description: v.description
  };
}

export async function createVenue(venueData) {
  const id = 'vn_' + Date.now();
  const {
    ownerId = 'usr_1',
    owner = 'Priya Sharma',
    name,
    type = 'Café',
    capacity = 30,
    rate = 1000,
    location,
    city = 'Pune',
    facilities = [],
    image = 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
    description = ''
  } = venueData;

  const facilitiesJson = JSON.stringify(facilities);

  await run(
    `INSERT INTO venues (id, owner_id, owner, name, type, description, location, city, hourly_rate, capacity, image, facilities)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, ownerId, owner, name, type, description, location, city, rate, capacity, image, facilitiesJson]
  );

  return getVenueById(id);
}

import * as communityModel from '../models/communityModel.js';

export async function getCommunities(req, res) {
  try {
    const communities = await communityModel.getAllCommunities();
    res.json(communities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

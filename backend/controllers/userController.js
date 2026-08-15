import * as userModel from '../models/userModel.js';

export async function getUser(req, res) {
  try {
    const { id } = req.params;
    const user = await userModel.getUserById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function updateRole(req, res) {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const updatedUser = await userModel.updateUserRole(id, role);
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

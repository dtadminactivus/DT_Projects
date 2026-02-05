import fs from 'fs';

const content = fs.readFileSync('src/routes/users.js', 'utf8');

// Replace old PATCH handler with extended version
const oldCode = `router.patch('/:id', requireSuperAdmin, auditMiddleware('update_user', 'user'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, isActive } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (name) user.name = name;
    if (typeof isActive !== 'undefined') user.isActive = isActive;

    await user.save();

    res.json({
      message: 'User updated successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isActive: user.isActive
      }
    });`;

const newCode = `router.patch('/:id', requireSuperAdmin, auditMiddleware('update_user', 'user'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, isActive, phone, designation } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (name) user.name = name;
    if (typeof isActive !== 'undefined') user.isActive = isActive;
    if (phone !== undefined) user.phone = phone;
    if (designation !== undefined) user.designation = designation;

    await user.save();

    res.json({
      message: 'User updated successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        designation: user.designation,
        isActive: user.isActive
      }
    });`;

const fixed = content.replace(oldCode, newCode);

fs.writeFileSync('src/routes/users.js', fixed);
console.log('✅ users.js PATCH endpoint updated to handle phone and designation');

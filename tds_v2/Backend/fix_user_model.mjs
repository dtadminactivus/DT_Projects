import fs from 'fs';

const content = fs.readFileSync('src/models/User.js', 'utf8');

// Find lastLogin and add phone/designation after it
const oldCode = `  lastLogin: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {`;

const newCode = `  lastLogin: {
    type: DataTypes.DATE,
    allowNull: true
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true
  },
  designation: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {`;

const fixed = content.replace(oldCode, newCode);

fs.writeFileSync('src/models/User.js', fixed);
console.log('✅ User.js fixed successfully');

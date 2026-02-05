import fs from 'fs';

const content = fs.readFileSync('src/routes/admin.js', 'utf8');

// Replace the import line
const fixed = content.replace(
  "import { requireSuperAdmin } from '../middleware/auth.js';",
  "import { authenticate, requireSuperAdmin } from '../middleware/auth.js';"
);

// Add router.use(authenticate) after "const router = express.Router();"
const finalFixed = fixed.replace(
  'const router = express.Router();',
  'const router = express.Router();\n\n// All admin routes require authentication\nrouter.use(authenticate);'
);

fs.writeFileSync('src/routes/admin.js', finalFixed);
console.log('✅ admin.js fixed successfully');

import fs from 'fs';

const content = fs.readFileSync('src/routes/projects.js', 'utf8');

// Find the catch block for project creation
const oldCatch = `  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ error: 'Failed to create project' });
  }
});`;

const newCatch = `  } catch (error) {
    console.error('❌ CREATE PROJECT ERROR:', error);
    console.error('❌ ERROR NAME:', error.name);
    console.error('❌ ERROR MESSAGE:', error.message);
    console.error('❌ ERROR STACK:', error.stack);
    res.status(500).json({ error: 'Failed to create project', details: error.message });
  }
});`;

const fixed = content.replace(oldCatch, newCatch);

fs.writeFileSync('src/routes/projects.js', fixed);
console.log('✅ Debug logging added to projects.js');

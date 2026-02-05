import fs from 'fs';

const content = fs.readFileSync('src/routes/projects.js', 'utf8');

// Replace the main try-catch in POST route
const oldCatch = `  } catch (error) {
    console.error('❌ CREATE PROJECT ERROR:', error);
    console.error('❌ ERROR NAME:', error.name);
    console.error('❌ ERROR MESSAGE:', error.message);
    console.error('❌ ERROR STACK:', error.stack);
    res.status(500).json({ error: 'Failed to create project', details: error.message });
  }
});`;

const newCatch = `  } catch (error) {
    console.error('❌❌❌ CREATE PROJECT ERROR ❌❌❌');
    console.error('Error Name:', error.name);
    console.error('Error Message:', error.message);
    console.error('Error Code:', error.code || 'N/A');
    console.error('SQL:', error.sql || 'N/A');
    console.error('Full Stack:', error.stack);
    res.status(500).json({ 
      error: 'Failed to create project', 
      details: error.message,
      code: error.code,
      sql: error.sql 
    });
  }
});`;

const fixed = content.replace(oldCatch, newCatch);
fs.writeFileSync('src/routes/projects.js', fixed);
console.log('✅ Enhanced debug logging added');

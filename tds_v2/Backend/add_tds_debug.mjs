import fs from 'fs';

const content = fs.readFileSync('src/routes/tds.js', 'utf8');

// Find and replace error handling
const patterns = [
  {
    old: `  } catch (error) {
    console.error('Create TDS request error:', error);
    res.status(500).json({ error: 'Failed to create TDS request' });
  }`,
    new: `  } catch (error) {
    console.error('❌ CREATE TDS ERROR:', error.message);
    console.error('❌ STACK:', error.stack);
    res.status(500).json({ error: 'Failed to create TDS request', details: error.message });
  }`
  },
  {
    old: `  } catch (error) {
    console.error('Requirements file upload error:', error);
    res.status(500).json({ error: 'Failed to upload requirements file' });
  }`,
    new: `  } catch (error) {
    console.error('❌ UPLOAD ERROR:', error.message);
    console.error('❌ STACK:', error.stack);
    res.status(500).json({ error: 'Failed to upload requirements file', details: error.message });
  }`
  }
];

let fixed = content;
patterns.forEach(p => {
  if (content.includes(p.old)) {
    fixed = fixed.replace(p.old, p.new);
    console.log('✅ Replaced error handler');
  }
});

fs.writeFileSync('src/routes/tds.js', fixed);
console.log('✅ Debug logging added to tds.js');

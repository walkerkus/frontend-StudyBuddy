const fs = require('fs');
const path = require('path');
const dir = 'src/pages';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx'));

for (const file of files) {
    if (file === 'AdminAIMonitor.jsx' || file === 'AdminUsers.jsx' || file === 'Login.jsx' || file === 'Register.jsx') continue;
    
    let content = fs.readFileSync(path.join(dir, file), 'utf8');
    if (content.includes('bg-warning') && content.includes('bi-clock-fill')) {
        // Add import
        if (!content.includes('TimerBadge')) {
            content = content.replace(/(import .*?;)/, '$1\nimport TimerBadge from \'../components/TimerBadge\';');
        }
        
        // Use a less strict replace to match multiple spaces/newlines
        // Look for <div className="bg-warning text-dark px-2 py-1 rounded-pill fw-bold"... </div>
        const regex1 = /<div\s+className="bg-warning\s+text-dark\s+px-2\s+py-1\s+rounded-pill\s+fw-bold"[\s\S]*?<\/div>/g;
        content = content.replace(regex1, '<TimerBadge />');
        
        fs.writeFileSync(path.join(dir, file), content);
        console.log('Updated ' + file);
    }
}

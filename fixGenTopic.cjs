const fs = require('fs');
let c = fs.readFileSync('src/pages/GenerateTopic.jsx', 'utf8');
if (!c.includes('TimerBadge')) {
    c = c.replace(/(import .*?;)/, '$1\nimport TimerBadge from \'../components/TimerBadge\';');
}
c = c.replace(/<div className="bg-warning text-dark px-3 py-1 rounded-pill fw-bold"[\s\S]*?<\/div>/, '<div className="d-flex align-items-center gap-2 flex-shrink-0">\n                        <TimerBadge />\n                    </div>');
fs.writeFileSync('src/pages/GenerateTopic.jsx', c);

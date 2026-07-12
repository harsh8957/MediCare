const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function checkDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        if (file === 'node_modules') continue;
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            checkDir(fullPath);
        } else if (file.endsWith('.js')) {
            try {
                execSync(`node --check "${fullPath}"`, { stdio: 'pipe' });
            } catch (err) {
                console.error(`Syntax error in ${fullPath}:`);
                console.error(err.stderr.toString());
            }
        }
    }
}

checkDir(__dirname);
console.log("Syntax check complete.");

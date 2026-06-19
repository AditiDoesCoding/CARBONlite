import fs from 'fs';
import path from 'path';

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const p = path.join(dir, file);
    if (fs.statSync(p).isDirectory()) {
      processDir(p);
    } else if (p.endsWith('.tsx') || p.endsWith('.ts')) {
      let content = fs.readFileSync(p, 'utf8');
      
      const before = content;
      content = content.replace(/bg-surface/g, 'bg-[#F8FAF9]');
      content = content.replace(/text-text-secondary/g, 'text-gray-500');
      content = content.replace(/text-text-primary/g, 'text-gray-900');
      
      if (content !== before) {
        fs.writeFileSync(p, content);
      }
    }
  }
}

processDir('./src/pages');
processDir('./src/components');

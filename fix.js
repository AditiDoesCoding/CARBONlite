const fs = require('fs');
const path = require('path');

// Disable verbatimModuleSyntax
const tsconfigPaths = ['./tsconfig.app.json', './tsconfig.node.json'];
for (const p of tsconfigPaths) {
  if (fs.existsSync(p)) {
    let content = fs.readFileSync(p, 'utf8');
    content = content.replace(/"verbatimModuleSyntax": true/g, '"verbatimModuleSyntax": false');
    fs.writeFileSync(p, content);
  }
}

// Revert import type -> import
function revertImportType(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      revertImportType(fullPath);
    } else if (fullPath.endsWith('.ts') || fullPath.endsWith('.tsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      content = content.replace(/import type \{/g, 'import {');
      
      // Add missing React imports if needed
      if (fullPath.endsWith('.tsx') && !content.includes('import React')) {
        content = "import React from 'react';\n" + content;
      }
      
      fs.writeFileSync(fullPath, content);
    }
  }
}
revertImportType('./src');

// Fix implicit any errors
const useUserDataPath = './src/hooks/useUserData.ts';
let ud = fs.readFileSync(useUserDataPath, 'utf8');
ud = ud.replace(/setUserData\(\(prev\) =>/g, 'setUserData((prev: any) =>');
fs.writeFileSync(useUserDataPath, ud);

const aiPath = './src/pages/AIInsights.tsx';
let ai = fs.readFileSync(aiPath, 'utf8');
ai = ai.replace(/l\.activities\.map\(a =>/g, 'l.activities.map((a: any) =>');
fs.writeFileSync(aiPath, ai);

const dtPath = './src/pages/DailyTracker.tsx';
let dt = fs.readFileSync(dtPath, 'utf8');
dt = dt.replace(/todayLog\.activities\.map\(\(act, i\)/g, 'todayLog.activities.map((act: any, i: number)');
fs.writeFileSync(dtPath, dt);

const obPath = './src/pages/OnboardingQuiz.tsx';
let ob = fs.readFileSync(obPath, 'utf8');
ob = ob.replace(/setAnswers\(prev =>/g, 'setAnswers((prev: any) =>');
fs.writeFileSync(obPath, ob);

const progPath = './src/pages/Progress.tsx';
let prog = fs.readFileSync(progPath, 'utf8');
prog = prog.replace(/some\(a =>/g, 'some((a: any) =>');
fs.writeFileSync(progPath, prog);

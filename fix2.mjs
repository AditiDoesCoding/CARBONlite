import fs from 'fs';

const fixes = [
  { file: 'src/components/BadgeCard.tsx', type: 'Badge' },
  { file: 'src/components/TipCard.tsx', type: 'GeminiTip' },
  { file: 'src/hooks/useUserData.ts', type: 'UserProfile, QuizAnswers' },
  { file: 'src/hooks/useUserLogs.ts', type: 'LogEntry, Activity' },
  { file: 'src/pages/AIInsights.tsx', type: 'GeminiTip, ScannedReceipt, Activity' },
  { file: 'src/pages/DailyTracker.tsx', type: 'ActivityType, Activity' },
  { file: 'src/pages/OnboardingQuiz.tsx', type: 'QuizAnswers' },
  { file: 'src/pages/Progress.tsx', type: 'Badge' },
  { file: 'src/tests/carbonCalculations.test.ts', type: 'Activity, QuizAnswers' },
  { file: 'src/utils/carbonCalculations.ts', type: 'Activity, QuizAnswers, ActivityType' },
  { file: 'src/utils/geminiService.ts', type: 'GeminiTip, ScannedReceipt' }
];

fixes.forEach(fix => {
  if (fs.existsSync(fix.file)) {
    let content = fs.readFileSync(fix.file, 'utf8');
    // Replace empty imports
    content = content.replace(/import\s*\{\s*\}\s*from\s*'(\.\.\/types|\.\.\/\.\.\/types|types)';?/g, `import { ${fix.type} } from '$1';`);
    fs.writeFileSync(fix.file, content);
  }
});

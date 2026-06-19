import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { useUserData } from '../hooks/useUserData';
import { QUIZ_QUESTIONS } from '../utils/constants';
import { QuizAnswers } from '../types';

export default function OnboardingQuiz() {
  const { updateBaseline } = useUserData();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const handleSelect = (optionValue: string) => {
    const keys: (keyof QuizAnswers)[] = ['transport', 'diet', 'energy', 'shopping', 'flights'];
    const currentKey = keys[currentStep];
    
    setAnswers((prev: any) => ({ ...prev, [currentKey]: optionValue }));
    
    if (currentStep < QUIZ_QUESTIONS.length - 1) {
      setTimeout(() => setCurrentStep(prev => prev + 1), 300);
    } else {
      finishQuiz({ ...answers, [currentKey]: optionValue } as QuizAnswers);
    }
  };

  const finishQuiz = async (finalAnswers: QuizAnswers) => {
    setIsSubmitting(true);
    try {
      await updateBaseline(finalAnswers);
      setShowResult(true);
      setTimeout(() => {
        navigate('/dashboard');
      }, 3000);
    } catch (error) {
      console.error('Failed to save quiz', error);
      setIsSubmitting(false);
    }
  };

  const question = QUIZ_QUESTIONS[currentStep];

  if (showResult) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="text-6xl mb-6">🌍</div>
          <h2 className="text-3xl font-bold mb-4">Footprint Calculated!</h2>
          <p className="text-lg text-gray-500 ">
            Preparing your personalized dashboard...
          </p>
          <div className="mt-8">
            <div className="w-48 h-2 bg-gray-200 rounded-full mx-auto overflow-hidden">
              <motion.div 
                className="h-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ duration: 2.5, ease: "easeInOut" }}
              />
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm font-medium mb-2 text-gray-500 ">
            <span>Question {currentStep + 1} of {QUIZ_QUESTIONS.length}</span>
            <span>{Math.round(((currentStep) / QUIZ_QUESTIONS.length) * 100)}%</span>
          </div>
          <div className="h-2 bg-gray-200  rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-primary"
              initial={{ width: `${(currentStep / QUIZ_QUESTIONS.length) * 100}%` }}
              animate={{ width: `${((currentStep + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Question Card */}
        <div className="card min-h-[400px] flex flex-col relative overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="flex-1 flex flex-col"
            >
              <h2 className="text-2xl md:text-3xl font-bold mb-8">{question.text}</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
                {question.options.map((option) => {
                  const keys: (keyof QuizAnswers)[] = ['transport', 'diet', 'energy', 'shopping', 'flights'];
                  const isSelected = answers[keys[currentStep]] === option.value;
                  
                  return (
                    <button
                      key={option.value}
                      onClick={() => handleSelect(option.value)}
                      disabled={isSubmitting}
                      className={`
                        p-6 rounded-2xl border-2 text-left transition-all duration-200
                        ${isSelected 
                          ? 'border-primary bg-primary/10 shadow-md ring-2 ring-primary/20' 
                          : 'border-gray-200  hover:border-primary/50 hover:bg-[#F8FAF9] :bg-slate-800'
                        }
                      `}
                    >
                      <span className="text-lg font-medium block">{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

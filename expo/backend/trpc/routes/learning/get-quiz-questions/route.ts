import { publicProcedure } from "../../../create-context";
import { z } from "zod";
import { getMySQL } from "@/backend/db/mysql-client";

const fallbackQuestions = [
  {
    id: '1',
    question: 'What is the primary purpose of the EthicsShield platform?',
    options: [
      'To monitor employee activities',
      'To provide a confidential way to report unethical behavior',
      'To replace HR department',
      'To track attendance',
    ],
    correctAnswer: 1,
    explanation: 'EthicsShield is designed to provide employees with a safe, confidential channel to report ethical concerns.',
  },
  {
    id: '2',
    question: 'Which of the following is considered harassment in the workplace?',
    options: [
      'Constructive feedback from a supervisor',
      'Unwelcome comments or jokes of a sexual nature',
      'Required overtime work',
      'Team building activities',
    ],
    correctAnswer: 1,
    explanation: 'Unwelcome sexual comments or jokes constitute sexual harassment and violate workplace conduct policies.',
  },
  {
    id: '3',
    question: 'What should you do if you witness a safety violation?',
    options: [
      'Ignore it if no one was injured',
      'Wait until the end of your shift to report it',
      'Report it immediately through proper channels',
      'Fix it yourself without reporting',
    ],
    correctAnswer: 2,
    explanation: 'Safety violations must be reported immediately to prevent accidents and ensure a safe work environment.',
  },
  {
    id: '4',
    question: 'What is a conflict of interest?',
    options: [
      'Disagreeing with a colleague',
      'A situation where personal interests could influence professional decisions',
      'Working on multiple projects',
      'Having different opinions in a meeting',
    ],
    correctAnswer: 1,
    explanation: 'A conflict of interest occurs when personal interests might compromise professional judgment or decision-making.',
  },
  {
    id: '5',
    question: 'How should confidential company information be handled?',
    options: [
      'Share only with trusted friends',
      'Post on social media with privacy settings',
      'Protect it and share only on a need-to-know basis',
      'Discuss it freely within the office',
    ],
    correctAnswer: 2,
    explanation: 'Confidential information must be protected and shared only with authorized individuals who need it for work.',
  },
  {
    id: '6',
    question: 'What constitutes bribery?',
    options: [
      'Accepting gifts during company-approved celebrations',
      'Offering something of value to influence a business decision',
      'Receiving a company bonus',
      'Employee recognition awards',
    ],
    correctAnswer: 1,
    explanation: 'Bribery involves offering, giving, receiving, or soliciting something of value to influence business decisions.',
  },
  {
    id: '7',
    question: 'Can reports made through EthicsShield be anonymous?',
    options: [
      'No, all reports must include full contact information',
      'Yes, but only for certain types of complaints',
      'Yes, the platform supports anonymous reporting',
      'Only if approved by management',
    ],
    correctAnswer: 2,
    explanation: 'EthicsShield allows anonymous reporting to protect whistleblowers and encourage reporting of concerns.',
  },
  {
    id: '8',
    question: 'What is retaliation in the workplace?',
    options: [
      'Negative consequences for reporting misconduct',
      'Fair disciplinary action',
      'Performance-based feedback',
      'Job reassignment for business needs',
    ],
    correctAnswer: 0,
    explanation: 'Retaliation is any adverse action taken against someone for reporting misconduct or participating in an investigation.',
  },
  {
    id: '9',
    question: 'How often should you review the company ethics policy?',
    options: [
      'Only when hired',
      'Never, it doesn\'t change',
      'Annually or when updated',
      'Only when reminded by HR',
    ],
    correctAnswer: 2,
    explanation: 'Ethics policies should be reviewed annually and whenever updates are made to stay informed of current standards.',
  },
  {
    id: '10',
    question: 'What should you do if you receive a bribe offer?',
    options: [
      'Accept it but don\'t tell anyone',
      'Refuse it and report the incident',
      'Accept it and share with your team',
      'Negotiate for a better offer',
    ],
    correctAnswer: 1,
    explanation: 'Any bribe offer must be refused and reported immediately to maintain ethical business practices.',
  },
];

export const getQuizQuestionsProcedure = publicProcedure
  .input(
    z.object({
      trainingType: z.string().default("posh"),
      language: z.enum(["en", "hi", "te"]).default("en"),
    })
  )
  .query(async ({ input }) => {
    try {
      const mysql = getMySQL();

      console.log('[getQuizQuestions] Fetching questions for trainingType:', input.trainingType);

      let questions = await mysql.query<{
        id: string;
        question: string;
        options: string;
        correct_answer: number;
        explanation: string;
        difficulty: string;
        language: string;
      }>(
        `SELECT id, question, options, correct_answer, explanation, difficulty, language
         FROM quiz_questions
         WHERE training_type = ? AND language = ? AND is_active = TRUE`,
        [input.trainingType, input.language]
      );

      console.log('[getQuizQuestions] DB returned', questions?.length ?? 0, 'questions');

      if ((!questions || questions.length === 0) && input.language !== 'en') {
        questions = await mysql.query<{
          id: string;
          question: string;
          options: string;
          correct_answer: number;
          explanation: string;
          difficulty: string;
          language: string;
        }>(
          `SELECT id, question, options, correct_answer, explanation, difficulty, language
           FROM quiz_questions
           WHERE training_type = ? AND language = 'en' AND is_active = TRUE`,
          [input.trainingType]
        );
      }

      if (!questions || questions.length === 0) {
        console.log('[getQuizQuestions] No questions in DB, using fallback questions');
        const shuffled = [...fallbackQuestions].sort(() => Math.random() - 0.5);
        return { questions: shuffled, source: 'fallback' as const, language: 'en' as const };
      }

      const parsedQuestions = questions.map((q) => ({
        id: q.id,
        question: q.question,
        options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options,
        correctAnswer: q.correct_answer,
        explanation: q.explanation,
        difficulty: q.difficulty,
      }));

      const shuffled = [...parsedQuestions].sort(() => Math.random() - 0.5);
      return { questions: shuffled, source: 'database' as const, language: questions[0].language as 'en' | 'hi' | 'te' };
    } catch (error: any) {
      console.error('[getQuizQuestions] Error fetching from DB:', error?.message || error);
      console.error('[getQuizQuestions] Falling back to hardcoded questions');
      const shuffled = [...fallbackQuestions].sort(() => Math.random() - 0.5);
      return { questions: shuffled, source: 'fallback' as const, language: 'en' as const };
    }
  });

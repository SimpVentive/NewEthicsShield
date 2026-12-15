import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Alert } from 'react-native';
import * as ScreenCapture from 'expo-screen-capture';
import { useTheme } from '@/contexts/ThemeContext';
import { fontSize, fontWeight, spacing } from '@/theme';
import { ClipboardList, Clock, CheckCircle, XCircle, AlertCircle, ChevronRight, Award } from 'lucide-react-native';
import { trpc } from '@/lib/trpc';
import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks/auth-store';
import { useLanguage } from '@/contexts/LanguageContext';

interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

type QuizState = 'start' | 'in-progress' | 'completed' | 'review';

interface QuizTabProps {
  trainingType: string;
  onNavigateToPolicy?: (policyId: string) => void;
  onRefreshProgress?: () => void;
}

const POLICY_LABELS: Record<string, string> = {
  'posh': 'POSH Policy',
  'safety': 'Safety Policy',
  'code-of-conduct': 'Code of Conduct',
  'gifts-hospitality': 'Gifts & Hospitality',
  'whistle-blower': 'Whistle Blower',
};

export default function QuizTab({ trainingType, onNavigateToPolicy, onRefreshProgress }: QuizTabProps) {
  const { isAuthenticated, user, isLoading } = useAuth();
  const router = useRouter();
  const { theme } = useTheme();
  const { language } = useLanguage();
  const [quizState, setQuizState] = useState<QuizState>('start');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [timeRemaining, setTimeRemaining] = useState<number>(600);
  const [score, setScore] = useState<number>(0);
  const [submissionResult, setSubmissionResult] = useState<{
    policyName?: string;
    nextPolicyId?: string | null;
    nextPolicyLabel?: string | null;
    allPoliciesPassed?: boolean;
    passed?: boolean;
  } | null>(null);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !user || user.role === 'admin') {
      router.replace('/');
    }
  }, [isLoading, isAuthenticated, user, router]);

  const questionsQuery = trpc.learning.getQuizQuestions.useQuery(
    { trainingType, language },
    {
      enabled: true,
      retry: 2,
    }
  );

  useEffect(() => {
    if (questionsQuery.error) {
      console.error('[Quiz] Failed to fetch questions from backend:', questionsQuery.error.message);
    }
    if (questionsQuery.data) {
      console.log('[Quiz] Questions loaded, source:', questionsQuery.data.source ?? 'unknown', ', count:', questionsQuery.data.questions?.length);
    }
  }, [questionsQuery.error, questionsQuery.data]);

  const submitQuizMutation = trpc.learning.submitQuiz.useMutation();

  // Pass % and attempts come from the admin's Quiz settings for this policy
  const ruleQuery = trpc.learning.getMyQuizRule.useQuery(
    { trainingType },
    { enabled: !!trainingType }
  );
  const passThreshold = ruleQuery.data?.passThreshold ?? 80;
  const attemptsLeft = ruleQuery.data?.attemptsLeft;
  const maxAttempts = ruleQuery.data?.maxAttempts;
  const noAttemptsLeft = attemptsLeft !== undefined && attemptsLeft <= 0;

  const safetyQuestions: Question[] = [
    {
      id: '1',
      question: 'At what height must fall protection be used?',
      options: ['Above 4 feet', 'Above 6 feet', 'Above 10 feet', 'Only above 20 feet'],
      correctAnswer: 1,
      explanation: 'OSHA requires fall protection for workers at heights of 6 feet or more in general industry.',
    },
    {
      id: '2',
      question: 'What does LOTO stand for?',
      options: ['Leave On, Tag Out', 'Lockout/Tagout', 'Lock Only, Tag Optional', 'Load Out, Test Out'],
      correctAnswer: 1,
      explanation: 'LOTO stands for Lockout/Tagout, a safety procedure to ensure equipment is properly shut off and cannot be started up before maintenance.',
    },
    {
      id: '3',
      question: 'Which is required PPE in most construction zones?',
      options: ['Only gloves', 'Hard hat, safety glasses, and steel-toed boots', 'Just safety glasses', 'No PPE needed if experienced'],
      correctAnswer: 1,
      explanation: 'Hard hats, safety glasses, and steel-toed boots are standard required PPE on most construction sites.',
    },
    {
      id: '4',
      question: 'At what noise level is hearing protection required?',
      options: ['70 decibels', '75 decibels', '85 decibels', '100 decibels'],
      correctAnswer: 2,
      explanation: 'OSHA requires hearing protection when noise levels exceed 85 decibels for an 8-hour shift.',
    },
    {
      id: '5',
      question: 'What should you do if you find a damaged ladder?',
      options: ['Use it carefully', 'Report it and tag it out of service', 'Fix it yourself', 'Only use it for light work'],
      correctAnswer: 1,
      explanation: 'Damaged equipment should be immediately reported and removed from service to prevent accidents.',
    },
    {
      id: '6',
      question: 'How often should fire extinguishers be inspected?',
      options: ['Weekly', 'Monthly', 'Annually', 'Only when used'],
      correctAnswer: 1,
      explanation: 'Fire extinguishers must be visually inspected monthly and professionally serviced annually.',
    },
    {
      id: '7',
      question: 'What is the "Stop Work Authority"?',
      options: ['Only supervisors can stop work', 'Anyone can stop work if they see unsafe conditions', 'Work can only be stopped by safety officers', 'Work cannot be stopped once started'],
      correctAnswer: 1,
      explanation: 'Stop Work Authority means any employee has the right and responsibility to stop work if they observe unsafe conditions.',
    },
    {
      id: '8',
      question: 'When must a hot work permit be obtained?',
      options: ['Never needed', 'For any welding, cutting, or flame-producing work', 'Only for outdoor work', 'Only in specific zones'],
      correctAnswer: 1,
      explanation: 'Hot work permits are required for any work involving welding, cutting, grinding, or other flame/spark-producing activities.',
    },
    {
      id: '9',
      question: 'What is the minimum weight an anchor point must support for fall protection?',
      options: ['1,000 lbs', '3,000 lbs', '5,000 lbs', '10,000 lbs'],
      correctAnswer: 2,
      explanation: 'Anchor points for fall protection must support at least 5,000 pounds per person attached.',
    },
    {
      id: '10',
      question: 'How should you report a near-miss incident?',
      options: ['Don\'t report if no one was injured', 'Report immediately within 24 hours', 'Wait until the end of the week', 'Only report if supervisor asks'],
      correctAnswer: 1,
      explanation: 'Near-miss incidents should be reported promptly (within 24 hours) as they help identify hazards before actual injuries occur.',
    },
  ];

  const defaultQuestions: Question[] = [
    {
      id: '1',
      question: 'What is the primary purpose of the EthicsShield platform?',
      options: ['To monitor employee activities', 'To provide a confidential way to report unethical behavior', 'To replace HR department', 'To track attendance'],
      correctAnswer: 1,
      explanation: 'EthicsShield is designed to provide employees with a safe, confidential channel to report ethical concerns.',
    },
    {
      id: '2',
      question: 'Which of the following is considered harassment in the workplace?',
      options: ['Constructive feedback from a supervisor', 'Unwelcome comments or jokes of a sexual nature', 'Required overtime work', 'Team building activities'],
      correctAnswer: 1,
      explanation: 'Unwelcome sexual comments or jokes constitute sexual harassment and violate workplace conduct policies.',
    },
    {
      id: '3',
      question: 'What should you do if you witness a safety violation?',
      options: ['Ignore it if no one was injured', 'Wait until the end of your shift to report it', 'Report it immediately through proper channels', 'Fix it yourself without reporting'],
      correctAnswer: 2,
      explanation: 'Safety violations must be reported immediately to prevent accidents and ensure a safe work environment.',
    },
    {
      id: '4',
      question: 'What is a conflict of interest?',
      options: ['Disagreeing with a colleague', 'A situation where personal interests could influence professional decisions', 'Working on multiple projects', 'Having different opinions in a meeting'],
      correctAnswer: 1,
      explanation: 'A conflict of interest occurs when personal interests might compromise professional judgment or decision-making.',
    },
    {
      id: '5',
      question: 'How should confidential company information be handled?',
      options: ['Share only with trusted friends', 'Post on social media with privacy settings', 'Protect it and share only on a need-to-know basis', 'Discuss it freely within the office'],
      correctAnswer: 2,
      explanation: 'Confidential information must be protected and shared only with authorized individuals who need it for work.',
    },
    {
      id: '6',
      question: 'What constitutes bribery?',
      options: ['Accepting gifts during company-approved celebrations', 'Offering something of value to influence a business decision', 'Receiving a company bonus', 'Employee recognition awards'],
      correctAnswer: 1,
      explanation: 'Bribery involves offering, giving, receiving, or soliciting something of value to influence business decisions.',
    },
    {
      id: '7',
      question: 'Can reports made through EthicsShield be anonymous?',
      options: ['No, all reports must include full contact information', 'Yes, but only for certain types of complaints', 'Yes, the platform supports anonymous reporting', 'Only if approved by management'],
      correctAnswer: 2,
      explanation: 'EthicsShield allows anonymous reporting to protect whistleblowers and encourage reporting of concerns.',
    },
    {
      id: '8',
      question: 'What is retaliation in the workplace?',
      options: ['Negative consequences for reporting misconduct', 'Fair disciplinary action', 'Performance-based feedback', 'Job reassignment for business needs'],
      correctAnswer: 0,
      explanation: 'Retaliation is any adverse action taken against someone for reporting misconduct or participating in an investigation.',
    },
    {
      id: '9',
      question: 'How often should you review the company ethics policy?',
      options: ['Only when hired', 'Never, it does not change', 'Annually or when updated', 'Only when reminded by HR'],
      correctAnswer: 2,
      explanation: 'Ethics policies should be reviewed annually and whenever updates are made to stay informed of current standards.',
    },
    {
      id: '10',
      question: 'What should you do if you receive a bribe offer?',
      options: ['Accept it but do not tell anyone', 'Refuse it and report the incident', 'Accept it and share with your team', 'Negotiate for a better offer'],
      correctAnswer: 1,
      explanation: 'Any bribe offer must be refused and reported immediately to maintain ethical business practices.',
    },
  ];

  const questions = questionsQuery.data?.questions || (trainingType === 'safety' ? safetyQuestions : defaultQuestions);

  const handleSubmitQuiz = useCallback(() => {
    let correct = 0;
    questions.forEach((question: Question, index: number) => {
      if (selectedAnswers[index] === question.correctAnswer) {
        correct++;
      }
    });

    const finalScore = Math.round((correct / questions.length) * 100);
    setScore(finalScore);
    setQuizState('completed');

    const answersAsRecord = Object.entries(selectedAnswers).reduce((acc, [key, value]) => {
      acc[key] = value;
      return acc;
    }, {} as Record<string, number>);

    submitQuizMutation.mutate({
      trainingType,
      answers: answersAsRecord,
      score: finalScore,
      timeTaken: 600 - timeRemaining,
      totalQuestions: questions.length,
      correctAnswers: correct,
    }, {
      onSuccess: (data) => {
        console.log('[Quiz] Submission result:', data);
        // Refresh attempts left so the start screen is up to date
        ruleQuery.refetch();
        setSubmissionResult({
          policyName: data.policyName,
          nextPolicyId: data.nextPolicyId,
          nextPolicyLabel: data.nextPolicyLabel,
          allPoliciesPassed: data.allPoliciesPassed,
          passed: data.passed,
        });
        if (onRefreshProgress) {
          onRefreshProgress();
        }
      },
      onError: (err) => {
        console.error('[Quiz] Submission error:', err);
      },
    });
  }, [questions, selectedAnswers, timeRemaining, submitQuizMutation, trainingType, onRefreshProgress]);

  useEffect(() => {
    if (quizState === 'in-progress' && timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            handleSubmitQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
    return undefined;
  }, [quizState, timeRemaining, handleSubmitQuiz]);

  useEffect(() => {
    if (Platform.OS === 'web') return undefined;
    ScreenCapture.preventScreenCaptureAsync();
    const sub = ScreenCapture.addScreenshotListener(() => {
      Alert.alert('Screenshot not allowed', 'Quiz questions and answers cannot be captured.');
    });
    return () => {
      ScreenCapture.allowScreenCaptureAsync();
      sub.remove();
    };
  }, []);

  useEffect(() => {
    setQuizState('start');
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setTimeRemaining(600);
    setScore(0);
    setSubmissionResult(null);
  }, [trainingType, language]);

  const startQuiz = () => {
    setQuizState('in-progress');
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setTimeRemaining(600);
    setScore(0);
    setSubmissionResult(null);
  };

  const handleSelectAnswer = (answerIndex: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: answerIndex,
    }));
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const allAnswered = answeredCount === questions.length;

  const handleNext = () => {
    if (selectedAnswers[currentQuestionIndex] === undefined) return;
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handleExitReview = () => {
    setQuizState('completed');
    setCurrentQuestionIndex(0);
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleReview = () => {
    setQuizState('review');
    setCurrentQuestionIndex(0);
  };

  const handleContinueToNextPolicy = () => {
    if (submissionResult?.nextPolicyId && onNavigateToPolicy) {
      onNavigateToPolicy(submissionResult.nextPolicyId);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const policyLabel = POLICY_LABELS[trainingType] ?? trainingType;

  if (quizState === 'start') {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: theme.colors.background }]}
        contentContainerStyle={styles.content}
      >
        <View style={[styles.startCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <ClipboardList size={64} color={theme.colors.primary} />
          <Text style={[styles.startTitle, { color: theme.colors.foreground }]}>
            {policyLabel} Certification Quiz
          </Text>
          {questionsQuery.data && questionsQuery.data.language !== language && (
            <Text style={[styles.startDescription, { color: theme.colors.mutedForeground }]}>
              This quiz is not available in the selected language yet. Showing English questions.
            </Text>
          )}
          <Text style={[styles.startDescription, { color: theme.colors.mutedForeground }]}>
            Test your understanding of the {policyLabel}. You must score at least {passThreshold}% to pass and proceed to the next policy.
          </Text>

          <View style={styles.quizDetails}>
            <View style={[styles.detailItem, { backgroundColor: theme.colors.muted }]}>
              <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>Questions</Text>
              <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>{questions.length}</Text>
            </View>
            <View style={[styles.detailItem, { backgroundColor: theme.colors.muted }]}>
              <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>Time Limit</Text>
              <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>10 mins</Text>
            </View>
            <View style={[styles.detailItem, { backgroundColor: theme.colors.muted }]}>
              <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>Pass Score</Text>
              <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>{passThreshold}%</Text>
            </View>
            <View style={[styles.detailItem, { backgroundColor: theme.colors.muted }]}>
              <Text style={[styles.detailLabel, { color: theme.colors.mutedForeground }]}>Attempts Left</Text>
              <Text style={[styles.detailValue, { color: theme.colors.foreground }]}>
                {attemptsLeft ?? '-'} of {maxAttempts ?? '-'}
              </Text>
            </View>
          </View>

          <View style={[styles.instructions, { backgroundColor: theme.colors.muted }]}>
            <Text style={[styles.instructionsTitle, { color: theme.colors.foreground }]}>Instructions:</Text>
            <Text style={[styles.instructionsText, { color: theme.colors.mutedForeground }]}>
              {`• Read each question carefully\n• Select the best answer\n• You can navigate between questions\n• Submit when you're ready or when time runs out\n• You need ${passThreshold}% or higher to pass\n• After passing, you will proceed to the next policy`}
            </Text>
          </View>

          {noAttemptsLeft && (
            <Text style={[styles.instructionsText, { color: theme.colors.destructive, textAlign: 'center' }]}>
              You have used all {maxAttempts} attempt(s) for this policy. Please contact your administrator.
            </Text>
          )}

          <TouchableOpacity
            style={[
              styles.startButton,
              { backgroundColor: theme.colors.primary },
              noAttemptsLeft && { opacity: 0.5 },
            ]}
            onPress={startQuiz}
            disabled={noAttemptsLeft}
          >
            <Text style={styles.startButtonText}>Start Quiz</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  if (quizState === 'completed') {
    const passed = score >= passThreshold;
    const resultPolicyName = submissionResult?.policyName ?? policyLabel;
    const nextPolicyLabel = submissionResult?.nextPolicyLabel;
    const nextPolicyId = submissionResult?.nextPolicyId;
    const allDone = submissionResult?.allPoliciesPassed;

    return (
      <ScrollView
        style={[styles.container, { backgroundColor: theme.colors.background }]}
        contentContainerStyle={styles.content}
      >
        <View style={[styles.resultCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          {passed ? (
            <CheckCircle size={64} color={theme.colors.success} />
          ) : (
            <XCircle size={64} color={theme.colors.destructive} />
          )}
          
          <Text style={[styles.resultTitle, { color: theme.colors.foreground }]}>
            {passed ? 'Policy Completed!' : 'Quiz Not Passed'}
          </Text>
          
          <View style={[styles.completionMessage, { backgroundColor: passed ? theme.colors.success + '12' : theme.colors.destructive + '12' }]}>
            <Text style={[styles.completionMessageText, { color: passed ? theme.colors.success : theme.colors.destructive }]}>
              {passed
                ? `Thanks for completion of ${resultPolicyName} policy and your ${score}% scored.`
                : `You scored ${score}% on the ${resultPolicyName} quiz. You need at least ${passThreshold}% to pass. Please review the material and try again.`}
            </Text>
          </View>

          <View style={[styles.scoreCard, { backgroundColor: passed ? theme.colors.success + '20' : theme.colors.destructive + '20' }]}>
            <Text style={[styles.scoreLabel, { color: theme.colors.mutedForeground }]}>Your Score</Text>
            <Text style={[styles.scoreValue, { color: passed ? theme.colors.success : theme.colors.destructive }]}>
              {score}%
            </Text>
            <Text style={[styles.scoreSubtext, { color: theme.colors.mutedForeground }]}>
              {Object.keys(selectedAnswers).length} / {questions.length} questions answered
            </Text>
          </View>

          {passed && nextPolicyId && nextPolicyLabel && !allDone && (
            <View style={[styles.nextPolicyCard, { backgroundColor: theme.colors.primary + '10', borderColor: theme.colors.primary + '30' }]}>
              <View style={styles.nextPolicyInfo}>
                <ChevronRight size={20} color={theme.colors.primary} />
                <View style={styles.nextPolicyText}>
                  <Text style={[styles.nextPolicyTitle, { color: theme.colors.foreground }]}>
                    Continue to Next Policy
                  </Text>
                  <Text style={[styles.nextPolicyName, { color: theme.colors.primary }]}>
                    {nextPolicyLabel}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={[styles.nextPolicyButton, { backgroundColor: theme.colors.primary }]}
                onPress={handleContinueToNextPolicy}
              >
                <Text style={styles.nextPolicyButtonText}>Continue</Text>
                <ChevronRight size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          )}

          {passed && allDone && (
            <View style={[styles.allDoneCard, { backgroundColor: '#10b981' + '15', borderColor: '#10b981' + '40' }]}>
              <Award size={32} color="#10b981" />
              <Text style={[styles.allDoneTitle, { color: '#10b981' }]}>
                All Policies Completed!
              </Text>
              <Text style={[styles.allDoneText, { color: theme.colors.mutedForeground }]}>
                Congratulations! You have completed all policies successfully. Your certificate is now available in the Certification tab.
              </Text>
            </View>
          )}

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.reviewButton, { backgroundColor: theme.colors.secondary, borderColor: theme.colors.border, borderWidth: 1 }]}
              onPress={handleReview}
            >
              <Text style={[styles.reviewButtonText, { color: theme.colors.foreground }]}>Review Answers</Text>
            </TouchableOpacity>

            {!passed && (
              <TouchableOpacity
                style={[styles.retryButton, { backgroundColor: theme.colors.primary }]}
                onPress={startQuiz}
              >
                <Text style={styles.retryButtonText}>Retry Quiz</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const selectedAnswer = selectedAnswers[currentQuestionIndex];
  const isReviewMode = quizState === 'review';

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {questionsQuery.data && questionsQuery.data.language !== language && (
        <Text style={[styles.startDescription, { color: theme.colors.mutedForeground, padding: spacing.md }]}>
          This quiz is not available in the selected language yet. Showing English questions.
        </Text>
      )}
      <View style={[styles.quizHeader, { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border }]}>
        <View style={styles.quizProgress}>
          <Text style={[styles.questionNumber, { color: theme.colors.foreground }]}>
            Question {currentQuestionIndex + 1} of {questions.length}
          </Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: theme.colors.primary,
                  width: `${((currentQuestionIndex + 1) / questions.length) * 100}%`,
                },
              ]}
            />
          </View>
        </View>
        {!isReviewMode && (
          <View style={[styles.timer, { backgroundColor: timeRemaining < 60 ? theme.colors.destructive + '20' : theme.colors.muted }]}>
            <Clock size={16} color={timeRemaining < 60 ? theme.colors.destructive : theme.colors.primary} />
            <Text style={[styles.timerText, { color: timeRemaining < 60 ? theme.colors.destructive : theme.colors.foreground }]}>
              {formatTime(timeRemaining)}
            </Text>
          </View>
        )}
        {isReviewMode && (
          <View style={[styles.reviewBadge, { backgroundColor: theme.colors.primary + '15' }]}>
            <Text style={[styles.reviewBadgeText, { color: theme.colors.primary }]}>
              Reviewing: {policyLabel} — Score: {score}%
            </Text>
          </View>
        )}
      </View>

      <ScrollView style={styles.questionContainer} contentContainerStyle={styles.questionContent}>
        <Text style={[styles.questionText, { color: theme.colors.foreground }]}>
          {currentQuestion.question.replace(/^\s*\d+[.)]\s+/, '')}
        </Text>

        <View style={styles.optionsContainer}>
          {currentQuestion.options.map((option: string, index: number) => {
            const isSelected = selectedAnswer === index;
            const isCorrect = currentQuestion.correctAnswer === index;
            const showCorrect = isReviewMode && isCorrect;
            const showIncorrect = isReviewMode && isSelected && !isCorrect;

            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionButton,
                  { backgroundColor: theme.colors.card, borderColor: theme.colors.border },
                  isSelected && !isReviewMode && { borderColor: theme.colors.primary, backgroundColor: theme.colors.primary + '10' },
                  showCorrect && { borderColor: theme.colors.success, backgroundColor: theme.colors.success + '10' },
                  showIncorrect && { borderColor: theme.colors.destructive, backgroundColor: theme.colors.destructive + '10' },
                ]}
                onPress={() => !isReviewMode && handleSelectAnswer(index)}
                disabled={isReviewMode}
              >
                <View style={[
                  styles.optionCircle,
                  { borderColor: theme.colors.border },
                  isSelected && !isReviewMode && { borderColor: theme.colors.primary, backgroundColor: theme.colors.primary },
                  showCorrect && { borderColor: theme.colors.success, backgroundColor: theme.colors.success },
                  showIncorrect && { borderColor: theme.colors.destructive, backgroundColor: theme.colors.destructive },
                ]}>
                  {(isSelected || showCorrect) && (
                    <View style={styles.optionCircleInner} />
                  )}
                </View>
                <Text style={[styles.optionText, { color: theme.colors.foreground }]}>
                  {option}
                </Text>
                {showCorrect && <CheckCircle size={20} color={theme.colors.success} />}
                {showIncorrect && <XCircle size={20} color={theme.colors.destructive} />}
              </TouchableOpacity>
            );
          })}
        </View>

        {isReviewMode && currentQuestion.explanation && (
          <View style={[styles.explanation, { backgroundColor: theme.colors.muted }]}>
            <View style={styles.explanationHeader}>
              <AlertCircle size={20} color={theme.colors.primary} />
              <Text style={[styles.explanationTitle, { color: theme.colors.foreground }]}>Explanation</Text>
            </View>
            <Text style={[styles.explanationText, { color: theme.colors.mutedForeground }]}>
              {currentQuestion.explanation}
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={[styles.quizFooter, { backgroundColor: theme.colors.card, borderTopColor: theme.colors.border }]}>
        <View style={styles.navigationButtons}>
          <TouchableOpacity
            style={[
              styles.navButton,
              { borderColor: theme.colors.border, borderWidth: 1 },
              currentQuestionIndex === 0 && { opacity: 0.5 },
            ]}
            onPress={handlePrevious}
            disabled={currentQuestionIndex === 0}
          >
            <Text style={[styles.navButtonText, { color: theme.colors.foreground }]}>Previous</Text>
          </TouchableOpacity>

          {currentQuestionIndex === questions.length - 1 ? (
            isReviewMode ? (
              <TouchableOpacity
                style={[styles.submitButton, { backgroundColor: theme.colors.primary }]}
                onPress={handleExitReview}
              >
                <Text style={styles.submitButtonText}>Exit Review</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[
                  styles.submitButton,
                  { backgroundColor: theme.colors.primary },
                  !allAnswered && { opacity: 0.5 },
                ]}
                onPress={handleSubmitQuiz}
                disabled={!allAnswered}
              >
                <Text style={styles.submitButtonText}>Submit Quiz</Text>
              </TouchableOpacity>
            )
          ) : (
            <TouchableOpacity
              style={[
                styles.navButton,
                { backgroundColor: theme.colors.primary },
                !isReviewMode && selectedAnswer === undefined && { opacity: 0.5 },
              ]}
              onPress={isReviewMode ? () => setCurrentQuestionIndex((prev) => prev + 1) : handleNext}
              disabled={!isReviewMode && selectedAnswer === undefined}
            >
              <Text style={[styles.navButtonText, { color: '#FFFFFF' }]}>Next</Text>
            </TouchableOpacity>
          )}
        </View>

        {isReviewMode && (
          <View style={styles.reviewActions}>
            <TouchableOpacity
              style={[styles.navButton, { borderColor: theme.colors.border, borderWidth: 1 }]}
              onPress={handleExitReview}
            >
              <Text style={[styles.navButtonText, { color: theme.colors.foreground }]}>Exit Review</Text>
            </TouchableOpacity>
            {score < passThreshold && !noAttemptsLeft && (
              <TouchableOpacity
                style={[styles.navButton, { backgroundColor: theme.colors.primary }]}
                onPress={startQuiz}
              >
                <Text style={[styles.navButtonText, { color: '#FFFFFF' }]}>Retry Quiz</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {!isReviewMode && !allAnswered && (
          <Text style={[styles.answerHint, { color: theme.colors.mutedForeground }]}>
            Answer all questions to submit ({answeredCount}/{questions.length} answered)
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  startCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  startTitle: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
    textAlign: 'center',
  },
  startDescription: {
    fontSize: fontSize.base,
    textAlign: 'center',
    marginBottom: spacing.md,
    lineHeight: 22,
  },
  quizDetails: {
    flexDirection: 'row',
    gap: spacing.md,
    width: '100%',
    marginBottom: spacing.md,
  },
  detailItem: {
    flex: 1,
    borderRadius: 8,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
  },
  detailLabel: {
    fontSize: fontSize.xs,
  },
  detailValue: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold as any,
  },
  instructions: {
    borderRadius: 8,
    padding: spacing.md,
    width: '100%',
    marginBottom: spacing.md,
  },
  instructionsTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
    marginBottom: spacing.xs,
  },
  instructionsText: {
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  startButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: 8,
    width: '100%',
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
    textAlign: 'center',
  },
  quizHeader: {
    padding: spacing.lg,
    borderBottomWidth: 1,
    gap: spacing.md,
  },
  quizProgress: {
    gap: spacing.xs,
  },
  questionNumber: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium as any,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  timer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  timerText: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
  reviewBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  reviewBadgeText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium as any,
  },
  questionContainer: {
    flex: 1,
  },
  questionContent: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  questionText: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold as any,
    lineHeight: 28,
  },
  optionsContainer: {
    gap: spacing.md,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 2,
    gap: spacing.md,
  },
  optionCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionCircleInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
  },
  optionText: {
    flex: 1,
    fontSize: fontSize.base,
    lineHeight: 22,
  },
  explanation: {
    borderRadius: 8,
    padding: spacing.md,
    gap: spacing.sm,
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  explanationTitle: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
  explanationText: {
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
  quizFooter: {
    padding: spacing.lg,
    borderTopWidth: 1,
    gap: spacing.sm,
  },
  reviewActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  answerHint: {
    fontSize: fontSize.sm,
    textAlign: 'center',
  },
  navigationButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  navButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  navButtonText: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
  submitButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
  resultCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  resultTitle: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold as any,
    textAlign: 'center',
  },
  completionMessage: {
    borderRadius: 10,
    padding: spacing.md,
    width: '100%',
  },
  completionMessageText: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium as any,
    textAlign: 'center',
    lineHeight: 24,
  },
  scoreCard: {
    borderRadius: 12,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    width: '100%',
  },
  scoreLabel: {
    fontSize: fontSize.sm,
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: fontWeight.bold as any,
  },
  scoreSubtext: {
    fontSize: fontSize.sm,
  },
  nextPolicyCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.lg,
    width: '100%',
    gap: spacing.md,
  },
  nextPolicyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  nextPolicyText: {
    flex: 1,
    gap: 2,
  },
  nextPolicyTitle: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium as any,
  },
  nextPolicyName: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold as any,
  },
  nextPolicyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    borderRadius: 8,
  },
  nextPolicyButtonText: {
    color: '#FFFFFF',
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
  allDoneCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: spacing.lg,
    width: '100%',
    alignItems: 'center',
    gap: spacing.sm,
  },
  allDoneTitle: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold as any,
  },
  allDoneText: {
    fontSize: fontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
  actionButtons: {
    width: '100%',
    gap: spacing.md,
  },
  reviewButton: {
    paddingVertical: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  reviewButtonText: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
  retryButton: {
    paddingVertical: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold as any,
  },
});

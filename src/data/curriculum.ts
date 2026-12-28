import type {
  Achievement,
  AssessmentPrompt,
  CefrLevel,
  LearnerProfile,
  RolePlayScenario,
  TopicCard,
} from '../types/tutor.ts';

export const CEFR_ORDER: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const CEFR_DESCRIPTORS: Record<
  CefrLevel,
  { label: string; summary: string; minScore: number }
> = {
  A1: {
    label: 'Breakthrough',
    summary: 'Uses familiar everyday expressions and simple phrases for concrete needs.',
    minScore: 0,
  },
  A2: {
    label: 'Waystage',
    summary: 'Handles routine exchanges, simple background descriptions, and direct questions.',
    minScore: 30,
  },
  B1: {
    label: 'Threshold',
    summary: 'Explains opinions, narrates past experiences, and manages most travel or work situations.',
    minScore: 48,
  },
  B2: {
    label: 'Vantage',
    summary: 'Speaks with natural fluency, defends viewpoints, and handles complex professional dialogue.',
    minScore: 65,
  },
  C1: {
    label: 'Effective Proficiency',
    summary: 'Expresses nuanced ideas effortlessly with rich idioms, precision, and clear structure.',
    minScore: 80,
  },
  C2: {
    label: 'Mastery',
    summary: 'Communicates with near-native subtlety, persuasion, and effortless control.',
    minScore: 92,
  },
};

export const TOPIC_CARDS: TopicCard[] = [
  {
    id: 'morning-routines',
    title: 'Morning Habits & Energy',
    category: 'Daily Life',
    cefrMin: 'A2',
    description: 'Describe your ideal morning, focus habits, and how you start productive days.',
    starterQuestion:
      'Tell me about how you usually start your morning. What is one habit that makes your day go better?',
    keyVocabulary: ['unwind', 'momentum', 'consistent', 'recharge', 'prioritize'],
    followUpAngles: [
      'How do your weekday mornings compare with your weekends?',
      'If you could add one new habit without losing sleep, what would it be?',
      'What usually breaks your focus early in the day?',
    ],
  },
  {
    id: 'memorable-journey',
    title: 'A Journey That Surprised You',
    category: 'Travel',
    cefrMin: 'B1',
    description: 'Practice storytelling in past tenses with vivid details and unexpected turns.',
    starterQuestion:
      'Think of a trip or short journey where something unexpected happened. Where were you, and how did it turn out?',
    keyVocabulary: ['itinerary', 'detour', 'hospitality', 'unforgettable', 'adapt'],
    followUpAngles: [
      'What was the hardest part to handle in that moment?',
      'Looking back, what did that experience teach you about traveling?',
      'Would you recommend that place to a close friend? Why or why not?',
    ],
  },
  {
    id: 'career-growth',
    title: 'Storytelling Your Career Wins',
    category: 'Career',
    cefrMin: 'B1',
    description: 'Explain a challenge you solved at work or school clearly using the STAR structure.',
    starterQuestion:
      'Tell me about a project or challenge you are proud of solving. What was your exact role?',
    keyVocabulary: ['initiative', 'bottleneck', 'collaborate', 'measurable', 'outcome'],
    followUpAngles: [
      'How did you decide between your options when things got tricky?',
      'If you led that effort again today, what would you do differently?',
      'How did the rest of your team react to the result?',
    ],
  },
  {
    id: 'ai-and-creativity',
    title: 'Technology & Human Craft',
    category: 'Tech & Future',
    cefrMin: 'B2',
    description: 'Debate how modern tools change creative work, trust, and everyday communication.',
    starterQuestion:
      'As smart tools take over routine tasks, which human skills do you think become even more valuable?',
    keyVocabulary: ['automation', 'authenticity', 'indispensable', 'trade-off', 'nuance'],
    followUpAngles: [
      'Can you share an example where technology saved time but lost a personal touch?',
      'How should schools adapt what they teach over the next five years?',
      'Where do you personally draw the line between convenience and craft?',
    ],
  },
  {
    id: 'persuasive-city-design',
    title: 'Designing Better Neighborhoods',
    category: 'Culture & Ideas',
    cefrMin: 'C1',
    description: 'Articulate nuanced arguments about urban spaces, community belonging, and policy.',
    starterQuestion:
      'If you were redesigning your neighborhood to improve daily wellbeing, what single change would have the greatest ripple effect?',
    keyVocabulary: ['walkability', 'civic', 'serendipity', 'infrastructure', 'trade-off'],
    followUpAngles: [
      'Which group of residents might push back against that proposal, and how would you address their concern?',
      'How do public spaces shape trust between strangers?',
      'What city or neighborhood does this remarkably well already?',
    ],
  },
  {
    id: 'food-and-memories',
    title: 'Comfort Food & Family Stories',
    category: 'Culture & Ideas',
    cefrMin: 'A1',
    description: 'Warm, approachable speaking practice around favorite dishes, flavors, and traditions.',
    starterQuestion:
      'What is a meal that immediately reminds you of home? How is it prepared?',
    keyVocabulary: ['savory', 'crispy', 'tradition', 'homemade', 'nostalgic'],
    followUpAngles: [
      'Who cooks this dish best in your family or circle of friends?',
      'Have you ever tried making it yourself?',
      'How would you describe its flavor to someone tasting it for the first time?',
    ],
  },
  {
    id: 'presenting-under-pressure',
    title: 'Pitching an Idea Clearly',
    category: 'Career',
    cefrMin: 'B2',
    description: 'Practice summarizing a proposal concisely and handling tough stakeholder questions.',
    starterQuestion:
      'Imagine you have two minutes to pitch a new idea to a busy team lead. What is the idea, and why does it matter right now?',
    keyVocabulary: ['concise', 'compelling', 'priority', 'roadmap', 'trade-off'],
    followUpAngles: [
      'How would you answer someone who says there is not enough budget this quarter?',
      'What single metric would prove your idea succeeded after 30 days?',
      'How do you keep listeners engaged without rushing your delivery?',
    ],
  },
  {
    id: 'weekend-recharge',
    title: 'Weekend Hobbies & Recharge',
    category: 'Daily Life',
    cefrMin: 'A2',
    description: 'Chat effortlessly about hobbies, music, sports, and how you spend free time.',
    starterQuestion:
      'What is an activity or hobby that helps you completely lose track of time on weekends?',
    keyVocabulary: ['refreshing', 'creative', 'outdoors', 'balance', 'passion'],
    followUpAngles: [
      'How did you first get interested in that activity?',
      'Do you prefer doing it solo or with friends?',
      'What is one new hobby you would love to try next year?',
    ],
  },
];

export const ROLEPLAY_SCENARIOS: RolePlayScenario[] = [
  {
    id: 'cafe-custom-order',
    title: 'Specialty Coffee Shop Mix-Up',
    setting: 'A busy neighborhood café on a rainy morning.',
    tutorPersona: 'Friendly barista who accidentally mixed up your order.',
    learnerGoal: 'Order politely, explain the mistake naturally, and ask for a replacement.',
    cefrMin: 'A2',
    openingLine:
      'Good morning! Welcome to Harbor Roast. Here is your iced caramel latte—wait, did you ask for oat milk or regular milk?',
    stagePrompts: [
      'Oh, my apologies! Let me remake that right away. Would you like it extra hot or with light foam?',
      'While I brew a fresh shot, would you care for a warm pastry on the house?',
      'Here is your fresh drink! Have a wonderful morning—anything else I can grab for you?',
    ],
    usefulExpressions: [
      'Actually, I ordered...',
      'Would it be possible to swap this for...',
      'No rush at all, thank you!',
    ],
  },
  {
    id: 'behavioral-interview',
    title: 'Productive Conflict at Work (Interview)',
    setting: 'A final-round video interview with a hiring manager.',
    tutorPersona: 'Warm but perceptive hiring lead asking follow-up probes.',
    learnerGoal: 'Answer clearly, stay concise, and highlight collaboration and results.',
    cefrMin: 'B2',
    openingLine:
      'Thanks for joining today! I would love to hear about a time you disagreed with a teammate on an important decision. How did you handle it?',
    stagePrompts: [
      'That gives me good context. What made their perspective compelling, and how did you find common ground?',
      'Interesting approach. What concrete result came out of that compromise?',
      'Last follow-up on this: how did that experience shape how you communicate in meetings now?',
    ],
    usefulExpressions: [
      'We were aligned on the goal, though we differed on...',
      'To bridge the gap, I proposed...',
      'The measurable takeaway was...',
    ],
  },
  {
    id: 'hotel-upgrade',
    title: 'Late-Night Hotel Check-In',
    setting: 'A boutique hotel front desk after a delayed flight.',
    tutorPersona: 'Attentive front-desk concierge checking your reservation.',
    learnerGoal: 'Confirm booking details, mention noise sensitivity, and negotiate a quiet room.',
    cefrMin: 'B1',
    openingLine:
      'Good evening and welcome to the Indigo Grand! You look like you have had a long journey. May I confirm the name on your reservation and what kind of room you are hoping for?',
    stagePrompts: [
      'I see your booking for three nights. Our street-facing rooms are ready now, or I have a quiet courtyard suite on a higher floor. What matters most to you tonight?',
      'I can move you to the courtyard room for a small difference, or include complimentary breakfast tomorrow. Which sounds better?',
      'All set! Here is your keycard for room 714. Breakfast runs from seven to ten—let me know if you need a wake-up call.',
    ],
    usefulExpressions: [
      'My flight was delayed, so I would really appreciate...',
      'Is there any chance of a quieter room away from the street?',
      'That works wonderfully, thank you for accommodating me.',
    ],
  },
  {
    id: 'clinic-consultation',
    title: 'Doctor Appointment & Symptoms',
    setting: 'A calm neighborhood health clinic.',
    tutorPersona: 'Patient, attentive general practitioner.',
    learnerGoal: 'Describe symptoms clearly, state duration, and ask clarifying questions about next steps.',
    cefrMin: 'B1',
    openingLine:
      'Hello! Please have a seat. What brings you in today, and how long have you been noticing these symptoms?',
    stagePrompts: [
      'Thank you for explaining that. Does anything seem to make it better or worse during the day?',
      'Got it. I recommend rest, hydration, and a mild anti-inflammatory for three days. Do you have any allergies or questions about that plan?',
      'Great—if it does not improve by Friday, give us a call. Take good care of yourself!',
    ],
    usefulExpressions: [
      'It started about three days ago...',
      'It feels more like a dull ache than a sharp pain.',
      'Should I avoid anything specific while taking this?',
    ],
  },
  {
    id: 'apartment-maintenance',
    title: 'Apartment Repair Request',
    setting: 'Calling your building manager about a leaking kitchen sink.',
    tutorPersona: 'Busy but helpful property coordinator scheduling technicians.',
    learnerGoal: 'Explain the issue clearly, state urgency politely, and agree on a repair window.',
    cefrMin: 'B1',
    openingLine:
      'Hello, Oakridge Property Management speaking. Which apartment are you calling from, and what seems to be the issue today?',
    stagePrompts: [
      'Thanks for letting us know right away. Is the leak steady or only happening when you run the faucet?',
      'Our plumber has an opening tomorrow between nine and eleven, or Thursday afternoon. Which window works best for you?',
      'Great, I have booked the technician and noted your entry preference. Anything else I can help with today?',
    ],
    usefulExpressions: [
      'There is a slow leak underneath the kitchen sink...',
      'Could someone take a look before the weekend?',
      'Morning works better for me, and you have permission to enter.',
    ],
  },
];

export const ASSESSMENT_PROMPTS: AssessmentPrompt[] = [
  {
    id: 'assess-1',
    stepTitle: 'Warmup Introduction',
    cefrTarget: 'A2',
    prompt:
      'Introduce yourself in two or three sentences: what you do, where you are tuning in from, and why you want to sharpen your English.',
    hint: 'Speak naturally for 15–25 seconds.',
  },
  {
    id: 'assess-2',
    stepTitle: 'Past Narrative',
    cefrTarget: 'B1',
    prompt:
      'Tell me about something memorable you did last week or on a recent trip. What happened, and how did you feel about it?',
    hint: 'Focus on clear past-tense verbs and time connectors.',
  },
  {
    id: 'assess-3',
    stepTitle: 'Reasoned Opinion',
    cefrTarget: 'B2',
    prompt:
      'Do you think working or studying remotely makes people more productive or less connected? Give one reason and an example.',
    hint: 'Try phrases like "On the one hand..." or "For instance..."',
  },
  {
    id: 'assess-4',
    stepTitle: 'Hypothetical Nuance',
    cefrTarget: 'C1',
    prompt:
      'If you could redesign one everyday habit or public system so everyone communicated more thoughtfully, what would you change and why?',
    hint: 'Use conditionals ("If we were to...", "It would likely...") and precise vocabulary.',
  },
];

export const ACHIEVEMENT_DEFINITIONS: Achievement[] = [
  {
    id: 'first-voice',
    title: 'First Voice Spark',
    description: 'Complete your very first spoken practice session.',
    iconKey: 'mic',
  },
  {
    id: 'assessment-done',
    title: 'Calibrated Speaker',
    description: 'Complete the voice-first CEFR Level Assessment.',
    iconKey: 'target',
  },
  {
    id: 'clean-retry',
    title: 'Precision Fixer',
    description: 'Successfully nail a Grammar Coach Retry Correction.',
    iconKey: 'sparkles',
  },
  {
    id: 'streak-3',
    title: 'Three-Day Momentum',
    description: 'Practice English speaking 3 days in a row.',
    iconKey: 'flame',
  },
  {
    id: 'streak-7',
    title: 'Seven-Day Dedication',
    description: 'Maintain an active speaking streak for 7 consecutive days.',
    iconKey: 'flame',
  },
  {
    id: 'roleplay-pro',
    title: 'Scenario Navigator',
    description: 'Complete at least 3 role-play or conversation sessions.',
    iconKey: 'award',
  },
  {
    id: 'vocab-collector',
    title: 'Lexical Explorer',
    description: 'Collect 10 upgraded vocabulary expressions across sessions.',
    iconKey: 'book',
  },
];

export const DEFAULT_LEARNER_PROFILE: LearnerProfile = {
  name: 'Alex',
  learningFocus: 'Everyday Fluency',
  cefrLevel: 'B1',
  skillScores: {
    grammar: 58,
    vocabulary: 56,
    fluency: 60,
    pronunciation: 62,
  },
  assessmentCompleted: false,
  preferredLocale: 'en-US',
  preferredVoiceUri: '',
  playbackSpeed: 1.0,
  tutorVoiceEnabled: true,
  difficulty: 'adaptive',
  goals: {
    dailyMinutesTarget: 10,
    weeklySessionsTarget: 5,
    maxFillersPerTurnTarget: 1,
  },
  currentStreakDays: 0,
  longestStreakDays: 0,
  todayMinutes: 0,
  xp: 0,
};

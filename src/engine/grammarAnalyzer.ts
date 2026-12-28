import type {
  CefrLevel,
  CoachAnalysis,
  FillerDetection,
  FluencyMetrics,
  GrammarIssue,
  PronunciationTip,
  RetryEvaluation,
  VocabularyUpgrade,
} from '../types/tutor.ts';

interface GrammarRule {
  id: string;
  category: GrammarIssue['category'];
  pattern: RegExp;
  replace: (match: string, ...groups: string[]) => string;
  explanation: string;
  ruleTip: string;
  severity: GrammarIssue['severity'];
}

const GRAMMAR_RULES: GrammarRule[] = [
  {
    id: 'aux-did-past',
    category: 'Verb Tense',
    pattern: /\b(did|didn't|did not)\s+(went|saw|ate|took|came|made|had|got|bought|thought|wrote|spoke|told|gave|found|knew|felt|left|met|ran)\b/gi,
    replace: (_m, aux, verb) => {
      const baseMap: Record<string, string> = {
        went: 'go',
        saw: 'see',
        ate: 'eat',
        took: 'take',
        came: 'come',
        made: 'make',
        had: 'have',
        got: 'get',
        bought: 'buy',
        thought: 'think',
        wrote: 'write',
        spoke: 'speak',
        told: 'tell',
        gave: 'give',
        found: 'find',
        knew: 'know',
        felt: 'feel',
        left: 'leave',
        met: 'meet',
        ran: 'run',
      };
      return `${aux} ${baseMap[verb.toLowerCase()] ?? verb}`;
    },
    explanation: 'After "did" or "didn\'t", English uses the base form of the main verb rather than the past form.',
    ruleTip: 'Think: "did" already carries the past tense, so the second verb stays in base form.',
    severity: 'important',
  },
  {
    id: 'sva-he-she-dont',
    category: 'Subject-Verb Agreement',
    pattern: /\b(he|she|it)\s+(don't|do not)\b/gi,
    replace: (_m, subj, neg) => `${subj} ${neg.toLowerCase() === "don't" ? "doesn't" : 'does not'}`,
    explanation: 'Third-person singular subjects (he, she, it) pair with "doesn\'t" or "does not".',
    ruleTip: 'Use "doesn\'t" for he/she/it and "don\'t" for I/you/we/they.',
    severity: 'important',
  },
  {
    id: 'sva-he-she-have',
    category: 'Subject-Verb Agreement',
    pattern: /\b(he|she|it)\s+have\b/gi,
    replace: (_m, subj) => `${subj} has`,
    explanation: 'Use "has" instead of "have" with singular third-person subjects (he, she, it).',
    ruleTip: 'He/she/it -> has; I/you/we/they -> have.',
    severity: 'important',
  },
  {
    id: 'sva-we-they-was',
    category: 'Subject-Verb Agreement',
    pattern: /\b(we|they|you)\s+(is|was)\b/gi,
    replace: (_m, subj, verb) => `${subj} ${verb.toLowerCase() === 'is' ? 'are' : 'were'}`,
    explanation: 'Plural subjects and "you" take "are" in the present and "were" in the past.',
    ruleTip: 'Pair you/we/they with are / were.',
    severity: 'important',
  },
  {
    id: 'sva-there-is-plural',
    category: 'Subject-Verb Agreement',
    pattern: /\bthere\s+is\s+(many|several|two|three|four|five|a lot of\s+people|some\s+people|lots of\s+people|different\s+\w+s)\b/gi,
    replace: (_m, rest) => `there are ${rest}`,
    explanation: 'When the noun phrase after "there" is plural, use "there are" instead of "there is".',
    ruleTip: 'Match "there is/are" to the noun that follows it.',
    severity: 'important',
  },
  {
    id: 'sva-everyone-plural',
    category: 'Subject-Verb Agreement',
    pattern: /\b(everyone|everybody|someone|somebody|nobody|anyone)\s+(are|were|have)\b/gi,
    replace: (_m, subj, verb) => {
      const map: Record<string, string> = { are: 'is', were: 'was', have: 'has' };
      return `${subj} ${map[verb.toLowerCase()] ?? verb}`;
    },
    explanation: 'Indefinite pronouns like "everyone" and "someone" are grammatically singular.',
    ruleTip: 'Treat everyone/someone/nobody as "he/she": is, was, has.',
    severity: 'gentle',
  },
  {
    id: 'be-agree',
    category: 'Verb Tense',
    pattern: /\b(i\s+am|i'm|we\s+are|they\s+are|he\s+is|she\s+is)\s+(agree|disagree)\b/gi,
    replace: (_m, subjBe, verb) => {
      const subj = subjBe.split(/\s+|'/)[0];
      const normalized = verb.toLowerCase();
      if (/^(he|she)$/i.test(subj)) {
        return `${subj} ${normalized}s`;
      }
      return `${subj} ${normalized}`;
    },
    explanation: '"Agree" and "disagree" are action/state verbs in English, not adjectives, so drop "am/is/are".',
    ruleTip: 'Say "I agree" rather than "I am agree".',
    severity: 'important',
  },
  {
    id: 'modal-to',
    category: 'Modal & Conditional',
    pattern: /\b(can|could|should|would|must|might|may|will)\s+to\s+([a-z]+)\b/gi,
    replace: (_m, modal, verb) => `${modal} ${verb}`,
    explanation: 'Modal verbs are followed directly by the base verb without "to".',
    ruleTip: 'Drop "to" after can, could, should, must, might, and will.',
    severity: 'important',
  },
  {
    id: 'prep-discuss-about',
    category: 'Prepositions',
    pattern: /\b(discuss|discussed|discussing)\s+about\b/gi,
    replace: (_m, verb) => verb,
    explanation: '"Discuss" already means "talk about", so it takes a direct object without "about".',
    ruleTip: 'Say "discuss the plan" (not "discuss about the plan").',
    severity: 'gentle',
  },
  {
    id: 'prep-explain-me',
    category: 'Prepositions',
    pattern: /\b(explain|explained|explaining)\s+(me|him|her|us|them)\b/gi,
    replace: (_m, verb, obj) => `${verb} to ${obj}`,
    explanation: '"Explain" requires "to" before the person listening ("explain to me").',
    ruleTip: 'Explain [something] to [someone].',
    severity: 'important',
  },
  {
    id: 'prep-married-with',
    category: 'Prepositions',
    pattern: /\bmarried\s+with\b/gi,
    replace: () => 'married to',
    explanation: 'In English we say "married to someone", not "married with someone".',
    ruleTip: 'Married to + person.',
    severity: 'gentle',
  },
  {
    id: 'prep-depends-of',
    category: 'Prepositions',
    pattern: /\b(depend|depends|depended|depending)\s+of\b/gi,
    replace: (_m, verb) => `${verb} on`,
    explanation: 'The verb "depend" always pairs with the preposition "on" (or "upon").',
    ruleTip: 'Always pair "depend" with "on".',
    severity: 'important',
  },
  {
    id: 'prep-go-home',
    category: 'Prepositions',
    pattern: /\b(go|went|going|come|came|coming|get|got)\s+to\s+home\b/gi,
    replace: (_m, verb) => `${verb} home`,
    explanation: 'When "home" indicates destination after go/come/get, no preposition "to" is needed.',
    ruleTip: 'Say "go home" directly.',
    severity: 'gentle',
  },
  {
    id: 'prep-look-forward-gerund',
    category: 'Verb Tense',
    pattern: /\blook(?:ing)?\s+forward\s+to\s+(see|meet|hear|work|visit|talk|speak|learn)\b/gi,
    replace: (m, verb) => {
      const gerundMap: Record<string, string> = {
        see: 'seeing',
        meet: 'meeting',
        hear: 'hearing',
        work: 'working',
        visit: 'visiting',
        talk: 'talking',
        speak: 'speaking',
        learn: 'learning',
      };
      const prefix = m.slice(0, m.toLowerCase().lastIndexOf(verb.toLowerCase()));
      return `${prefix}${gerundMap[verb.toLowerCase()] ?? `${verb}ing`}`;
    },
    explanation: 'In "look forward to", "to" is a preposition, so the next verb takes the -ing form.',
    ruleTip: 'Use -ing after "look forward to": "looking forward to meeting you".',
    severity: 'gentle',
  },
  {
    id: 'double-comparative',
    category: 'Word Order & Structure',
    pattern: /\bmore\s+(better|worse|easier|faster|harder|bigger|smaller|nicer|simpler|cheaper|clearer)\b/gi,
    replace: (_m, comp) => comp,
    explanation: 'Words ending in "-er" (or irregular "better/worse") are already comparative—avoid adding "more".',
    ruleTip: 'Use either "-er" or "more", never both together.',
    severity: 'important',
  },
  {
    id: 'uncountable-plurals',
    category: 'Plural & Countability',
    pattern: /\b(informations|advices|furnitures|equipments|homeworks|knowledges|researches|softwares)\b/gi,
    replace: (_m, noun) => noun.slice(0, -1),
    explanation: 'Words like "information", "advice", "equipment", and "homework" are uncountable in English.',
    ruleTip: 'Keep uncountable nouns singular; say "a piece of advice" or "some information".',
    severity: 'important',
  },
  {
    id: 'many-uncountable',
    category: 'Plural & Countability',
    pattern: /\bmany\s+(information|advice|time|money|work|traffic|experience|homework|equipment)\b/gi,
    replace: (_m, noun) => `a lot of ${noun}`,
    explanation: '"Many" is for countable plural nouns; use "a lot of" or "much" with uncountable nouns.',
    ruleTip: 'Countable -> many; uncountable -> much / a lot of.',
    severity: 'important',
  },
  {
    id: 'article-a-vowel',
    category: 'Articles',
    pattern: /\ba\s+(hour|honest|apple|idea|example|office|umbrella|airport|email|issue|interview|opportunity|interesting|important|amazing|easy|open)\b/gi,
    replace: (_m, nextWord) => `an ${nextWord}`,
    explanation: 'Use "an" before words that begin with a vowel sound (including silent-h words like "hour").',
    ruleTip: 'Listen for the starting sound: vowel sound -> "an".',
    severity: 'gentle',
  },
  {
    id: 'participial-feeling',
    category: 'Word Order & Structure',
    pattern: /\b(i\s+am|i'm|i\s+was|i\s+feel|we\s+are|they\s+are)\s+(so\s+|very\s+|really\s+)?(boring|interesting|exciting|tiring|confusing)\b/gi,
    replace: (_m, subj, intensifier = '', adj) => {
      const edMap: Record<string, string> = {
        boring: 'bored',
        interesting: 'interested',
        exciting: 'excited',
        tiring: 'tired',
        confusing: 'confused',
      };
      return `${subj} ${intensifier}${edMap[adj.toLowerCase()] ?? adj}`;
    },
    explanation: 'Use "-ed" adjectives (bored, interested, excited) to describe how a person feels; "-ing" describes the cause.',
    ruleTip: 'The movie is boring -> I feel bored.',
    severity: 'important',
  },
  {
    id: 'one-of-the-singular',
    category: 'Plural & Countability',
    pattern: /\bone\s+of\s+(?:the|my|our)\s+(?:best|favorite|biggest|most\s+\w+\s+)?(friend|movie|book|city|place|thing|reason|problem|way|idea|project)\b/gi,
    replace: (m, noun) => {
      const pluralMap: Record<string, string> = { city: 'cities' };
      const plural = pluralMap[noun.toLowerCase()] ?? `${noun}s`;
      return m.slice(0, m.length - noun.length) + plural;
    },
    explanation: '"One of the..." selects one item from a plural group, so the noun must be plural.',
    ruleTip: 'One of my friends / one of the best movies.',
    severity: 'gentle',
  },
  {
    id: 'since-present-simple',
    category: 'Verb Tense',
    pattern: /\bi\s+(live|work|study|stay)\s+here\s+since\b/gi,
    replace: (_m, verb) => {
      const ingMap: Record<string, string> = {
        live: 'living',
        work: 'working',
        study: 'studying',
        stay: 'staying',
      };
      return `I have been ${ingMap[verb.toLowerCase()] ?? `${verb}ing`} here since`;
    },
    explanation: 'For actions that started in the past and continue now ("since..."), use present perfect continuous ("have been -ing").',
    ruleTip: 'Started in the past + still true now = have been + -ing + since/for.',
    severity: 'important',
  },
  {
    id: 'prep-despite-of',
    category: 'Prepositions',
    pattern: /\bdespite\s+of\b/gi,
    replace: () => 'despite',
    explanation: '"Despite" never takes "of" (unlike "in spite of").',
    ruleTip: 'Use either "despite [noun]" or "in spite of [noun]".',
    severity: 'gentle',
  },
  {
    id: 'redundant-back-again',
    category: 'Word Order & Structure',
    pattern: /\b(return|returned|returning)\s+back\b|\b(repeat|repeated|repeating)\s+again\b/gi,
    replace: (_m, retVerb, repVerb) => retVerb || repVerb,
    explanation: '"Return" already means "go/come back", and "repeat" already means "say/do again".',
    ruleTip: 'Drop the extra "back" or "again" for crisp English.',
    severity: 'gentle',
  },
  {
    id: 'recommend-person-to',
    category: 'Verb Tense',
    pattern: /\b(recommend|suggest)\s+(me|him|her|us|them)\s+to\s+([a-z]+)\b/gi,
    replace: (_m, verb, obj, action) => {
      const subjMap: Record<string, string> = {
        me: 'I',
        him: 'he',
        her: 'she',
        us: 'we',
        them: 'they',
      };
      return `${verb} that ${subjMap[obj.toLowerCase()] ?? obj} ${action}`;
    },
    explanation: '"Recommend" and "suggest" take a "that + subject + verb" clause (or "-ing"), not "[person] to [verb]".',
    ruleTip: 'Say "recommend that I try" or "recommend trying".',
    severity: 'important',
  },
  {
    id: 'prep-listen-to',
    category: 'Prepositions',
    pattern: /\b(listen|listened|listening)\s+(me|music|podcasts|radio|him|her|them|the\s+teacher)\b/gi,
    replace: (_m, verb, obj) => `${verb} to ${obj}`,
    explanation: '"Listen" requires the preposition "to" before the person or sound you are listening to.',
    ruleTip: 'Always pair "listen" with "to": "listen to music" or "listen to me".',
    severity: 'important',
  },
  {
    id: 'irregular-plurals-childs',
    category: 'Plural & Countability',
    pattern: /\b(childs|persons)\b/gi,
    replace: (_m, word) => (word.toLowerCase() === 'childs' ? 'children' : 'people'),
    explanation: 'Use irregular plural forms ("children" instead of "childs", and "people" in everyday speech instead of "persons").',
    ruleTip: 'Child -> children; person -> people.',
    severity: 'gentle',
  },
];

const VOCAB_UPGRADES: Array<{
  pattern: RegExp;
  original: string;
  suggestions: string[];
  contextTip: string;
  cefrTarget: CefrLevel;
}> = [
  {
    pattern: /\bvery\s+good\b/i,
    original: 'very good',
    suggestions: ['outstanding', 'compelling', 'remarkably effective'],
    contextTip: 'Replaces "very + adjective" with a vivid single-word upgrade.',
    cefrTarget: 'B2',
  },
  {
    pattern: /\bvery\s+bad\b/i,
    original: 'very bad',
    suggestions: ['frustrating', 'counterproductive', 'subpar'],
    contextTip: 'More precise in professional or storytelling contexts.',
    cefrTarget: 'B2',
  },
  {
    pattern: /\bvery\s+tired\b/i,
    original: 'very tired',
    suggestions: ['exhausted', 'drained', 'worn out'],
    contextTip: '"Drained" and "exhausted" convey natural spoken nuance.',
    cefrTarget: 'B1',
  },
  {
    pattern: /\bvery\s+happy\b/i,
    original: 'very happy',
    suggestions: ['thrilled', 'delighted', 'overjoyed'],
    contextTip: 'Stronger emotional color without relying on "very".',
    cefrTarget: 'B2',
  },
  {
    pattern: /\bvery\s+big\b/i,
    original: 'very big',
    suggestions: ['substantial', 'massive', 'significant'],
    contextTip: 'Ideal for describing impact, projects, or challenges.',
    cefrTarget: 'B2',
  },
  {
    pattern: /\bvery\s+important\b/i,
    original: 'very important',
    suggestions: ['crucial', 'pivotal', 'essential'],
    contextTip: 'Sounds decisive in interviews and opinions.',
    cefrTarget: 'B2',
  },
  {
    pattern: /\ba\s+lot\s+of\s+things\b/i,
    original: 'a lot of things',
    suggestions: ['several priorities', 'numerous details', 'a wide range of factors'],
    contextTip: 'Swap vague "things" for concrete nouns when explaining ideas.',
    cefrTarget: 'B2',
  },
  {
    pattern: /\bdo\s+a\s+decision\b/i,
    original: 'do a decision',
    suggestions: ['make a decision', 'reach a consensus', 'commit to a choice'],
    contextTip: 'English collocates "make" (not "do") with "decision".',
    cefrTarget: 'B1',
  },
  {
    pattern: /\bmake\s+a\s+research\b/i,
    original: 'make a research',
    suggestions: ['conduct research', 'look into', 'investigate'],
    contextTip: 'Natural collocation: "do research" or "conduct research".',
    cefrTarget: 'B2',
  },
  {
    pattern: /\bsay\s+me\b/i,
    original: 'say me',
    suggestions: ['tell me', 'let me know', 'mention to me'],
    contextTip: 'Use "tell" when a person immediately follows the verb.',
    cefrTarget: 'A2',
  },
  {
    pattern: /\bvery\s+hard\b/i,
    original: 'very hard',
    suggestions: ['challenging', 'demanding', 'arduous'],
    contextTip: '"Challenging" or "demanding" sounds natural in career and study stories.',
    cefrTarget: 'B2',
  },
  {
    pattern: /\bvery\s+fast\b/i,
    original: 'very fast',
    suggestions: ['rapidly', 'swiftly', 'briskly'],
    contextTip: 'Using an adverb like "rapidly" adds crisp precision.',
    cefrTarget: 'B2',
  },
  {
    pattern: /\ba\s+lot\s+of\s+people\b/i,
    original: 'a lot of people',
    suggestions: ['many residents', 'a wide audience', 'numerous colleagues'],
    contextTip: 'Naming who the people are makes your speaking more persuasive.',
    cefrTarget: 'B2',
  },
  {
    pattern: /\bdo\s+a\s+mistake\b/i,
    original: 'do a mistake',
    suggestions: ['make a mistake', 'overlook a detail', 'misstep'],
    contextTip: 'English pairs "make" (not "do") with "mistake".',
    cefrTarget: 'B1',
  },
];

const PRONUNCIATION_BANK: Array<{
  regex: RegExp;
  tip: PronunciationTip;
}> = [
  {
    regex: /\b(think|thought|through|three|thousand|though|this|that|they|together|weather|something)\b/i,
    tip: {
      word: 'think / this',
      ipa: '/θɪŋk/ · /ðɪs/',
      focusSound: 'Voiceless & voiced TH (/θ/ and /ð/)',
      coachingTip: 'Lightly touch the tip of your tongue between your upper and lower front teeth and let air flow smoothly—avoid turning "th" into "t", "d", or "s".',
      practicePhrase: 'I think that this path is worth three tries.',
    },
  },
  {
    regex: /\b(very|value|voice|visit|travel|every|work|world|water|week|would)\b/i,
    tip: {
      word: 'very / work',
      ipa: '/ˈvɛri/ · /wɜːrk/',
      focusSound: 'V (/v/) vs. W (/w/) contrast',
      coachingTip: 'For /v/, gently rest your top teeth on your bottom lip and vibrate. For /w/, round both lips into a small circle without touching your teeth.',
      practicePhrase: 'We value every weekly voice review.',
    },
  },
  {
    regex: /\b(worked|decided|wanted|needed|watched|helped|planned|started|finished)\b/i,
    tip: {
      word: '-ed past endings',
      ipa: '/t/ · /d/ · /ɪd/',
      focusSound: 'Three "-ed" ending sounds',
      coachingTip: 'Only add an extra syllable /ɪd/ after T or D (wanted, decided). After voiceless sounds like K or CH (worked, watched), crisp /t/ is enough.',
      practicePhrase: 'She worked hard, planned carefully, and decided early.',
    },
  },
  {
    regex: /\b(comfortable|vegetable|often|schedule|colleague|honest|environment|opportunity|probably|literally|actually)\b/i,
    tip: {
      word: 'comfortable / opportunity',
      ipa: '/ˈkʌmftərbəl/ · /ˌɒpərˈtjuːnəti/',
      focusSound: 'Reduced syllables & primary word stress',
      coachingTip: 'English is stress-timed: lean clearly into the stressed syllable and keep unstressed vowels light (e.g., COMF-ter-ble, op-por-TU-ni-ty).',
      practicePhrase: 'It is a comfortable opportunity to adjust our schedule.',
    },
  },
  {
    regex: /\b(really|world|girl|regular|problem|library|travel|clear)\b/i,
    tip: {
      word: 'really / world',
      ipa: '/ˈrɪəli/ · /wɜːrld/',
      focusSound: 'Smooth American/English R & dark L',
      coachingTip: 'For /r/, curl the tongue slightly back without touching the roof of your mouth; for final /l/, raise the tongue tip gently to the ridge behind top teeth.',
      practicePhrase: 'A clear, regular routine really helps.',
    },
  },
  {
    regex: /\b(live|leave|sit|seat|feel|fill|sleep|slip|ship|sheep|read|week)\b/i,
    tip: {
      word: 'live / leave · sit / seat',
      ipa: '/ɪ/ · /iː/',
      focusSound: 'Short /ɪ/ vs. tense long /iː/',
      coachingTip: 'For /iː/ ("leave", "seat"), smile slightly and hold the vowel cleanly. For /ɪ/ ("live", "sit"), keep your tongue relaxed and release quickly.',
      practicePhrase: 'We still feel ready to leave this week.',
    },
  },
];

const SIMPLE_FILLER_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'um', regex: /\bumm+\b|\bum\b/gi },
  { label: 'uh', regex: /\buhh+\b|\buh\b/gi },
  { label: 'erm', regex: /\berm+\b/gi },
  { label: 'you know', regex: /\byou know\b/gi },
  { label: 'I mean', regex: /\bi mean\b/gi },
  { label: 'sort of', regex: /\bsort of\b/gi },
  { label: 'kind of', regex: /\bkind of\b/gi },
  { label: 'basically', regex: /\bbasically\b/gi },
  { label: 'actually', regex: /\bactually\b/gi },
  { label: 'literally', regex: /\bliterally\b/gi },
  // Only flag "like" as filler when repeated, comma-framed, or after "was/is/were/am" + pause
  { label: 'like (filler)', regex: /(?:,\s*like\s*,|\blike\s+like\b|\b(?:was|is|were)\s+like\b)/gi },
];

export function detectFillers(text: string): FillerDetection[] {
  const results: FillerDetection[] = [];
  for (const entry of SIMPLE_FILLER_PATTERNS) {
    const matches = text.match(entry.regex);
    if (matches && matches.length > 0) {
      results.push({ word: entry.label, count: matches.length });
    }
  }
  return results.sort((a, b) => b.count - a.count);
}

export function cleanSentenceFormatting(text: string): string {
  const collapsed = text
    .replace(/\b(um|uh|erm)\b[,\s]*/gi, ' ')
    .replace(/\s+([,.!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (!collapsed) return '';
  const capitalized = collapsed.charAt(0).toUpperCase() + collapsed.slice(1);
  return /[.!?]$/.test(capitalized) ? capitalized : `${capitalized}.`;
}

export function analyzeSpokenEnglish(
  transcript: string,
  options?: { durationSeconds?: number; targetCefr?: CefrLevel },
): CoachAnalysis {
  const raw = transcript.trim();
  const fillers = detectFillers(raw);
  const fillerCount = fillers.reduce((sum, f) => sum + f.count, 0);

  let workingText = raw;
  const grammarIssues: GrammarIssue[] = [];

  for (const rule of GRAMMAR_RULES) {
    const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
    let match: RegExpExecArray | null;
    while ((match = regex.exec(workingText)) !== null) {
      const originalSnippet = match[0];
      const args = match.slice(1);
      const suggestedSnippet = rule.replace(originalSnippet, ...args);
      if (suggestedSnippet.toLowerCase() !== originalSnippet.toLowerCase()) {
        grammarIssues.push({
          id: `${rule.id}-${grammarIssues.length + 1}`,
          category: rule.category,
          originalSnippet,
          suggestedSnippet,
          explanation: rule.explanation,
          ruleTip: rule.ruleTip,
          severity: rule.severity,
        });
      }
      if (!regex.global) break;
    }
    workingText = workingText.replace(
      new RegExp(rule.pattern.source, rule.pattern.flags),
      (m, ...rest) => rule.replace(m, ...rest.map(String)),
    );
  }

  const correctedTranscript = cleanSentenceFormatting(workingText);

  const vocabularyUpgrades: VocabularyUpgrade[] = [];
  for (const item of VOCAB_UPGRADES) {
    if (item.pattern.test(raw)) {
      vocabularyUpgrades.push({
        original: item.original,
        suggestions: item.suggestions,
        contextTip: item.contextTip,
        cefrTarget: item.cefrTarget,
      });
    }
  }

  const pronunciationTips: PronunciationTip[] = [];
  for (const entry of PRONUNCIATION_BANK) {
    if (entry.regex.test(raw) && pronunciationTips.length < 3) {
      pronunciationTips.push(entry.tip);
    }
  }
  if (pronunciationTips.length === 0 && raw.length > 0) {
    pronunciationTips.push({
      word: 'Sentence rhythm & stress',
      ipa: 'Content words stressed',
      focusSound: 'Natural English cadence',
      coachingTip: 'Give slightly more length and clarity to nouns, main verbs, and adjectives while keeping small function words (to, the, and) light.',
      practicePhrase: correctedTranscript || raw,
    });
  }

  const words = raw
    .toLowerCase()
    .replace(/[^a-z'\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const wordCount = words.length;
  const uniqueWords = new Set(words);
  const lexicalDiversity = wordCount > 0 ? Number((uniqueWords.size / wordCount).toFixed(2)) : 0;
  const sentenceCount = Math.max(1, raw.split(/[.!?]+/).filter((s) => s.trim().length > 0).length);

  const durationSec = Math.max(3, options?.durationSeconds ?? Math.max(4, Math.round(wordCount / 2.1)));
  const estimatedWpm = wordCount > 0 ? Math.round((wordCount / durationSec) * 60) : 0;
  const fillerRatePercent = wordCount > 0 ? Math.round((fillerCount / wordCount) * 100) : 0;

  let pacingLabel: FluencyMetrics['pacingLabel'] = 'Natural';
  if (wordCount < 6) pacingLabel = 'Too Brief';
  else if (estimatedWpm < 95) pacingLabel = 'Deliberate';
  else if (estimatedWpm > 165) pacingLabel = 'Brisk';

  const lengthBonus = Math.min(20, wordCount * 1.1);
  const diversityBonus = Math.min(18, lexicalDiversity * 22);
  const fillerPenalty = Math.min(25, fillerCount * 6);
  const fluencyScore = Math.max(
    25,
    Math.min(98, Math.round(58 + lengthBonus + diversityBonus - fillerPenalty)),
  );

  const grammarPenalty = grammarIssues.reduce(
    (acc, issue) => acc + (issue.severity === 'important' ? 12 : 7),
    0,
  );
  const grammarScore = Math.max(30, Math.min(98, 94 - grammarPenalty));
  const vocabBonus = Math.min(15, words.filter((w) => w.length >= 7).length * 4);
  const overallScore = Math.max(
    28,
    Math.min(98, Math.round(grammarScore * 0.45 + fluencyScore * 0.4 + (70 + vocabBonus) * 0.15)),
  );

  const estimatedCefr = mapScoreToCefr(overallScore, wordCount, lexicalDiversity);

  const praiseNote = buildPraiseNote(wordCount, grammarIssues.length, fillerCount, lexicalDiversity);
  const spokenFeedback = buildSpokenCoachFeedback({
    praiseNote,
    grammarIssues,
    fillers,
    vocabularyUpgrades,
    correctedTranscript,
    wordCount,
  });

  return {
    id: `coach-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    originalTranscript: raw,
    correctedTranscript,
    praiseNote,
    spokenFeedback,
    grammarIssues,
    vocabularyUpgrades,
    fillers,
    pronunciationTips,
    fluency: {
      wordCount,
      estimatedWpm,
      fillerCount,
      fillerRatePercent,
      sentenceCount,
      lexicalDiversity,
      fluencyScore,
      pacingLabel,
    },
    overallScore,
    estimatedCefr,
    retryTargetSentence: correctedTranscript,
    sourceEngine: 'offline',
  };
}

function mapScoreToCefr(score: number, wordCount: number, lexicalDiversity: number): CefrLevel {
  if (wordCount < 6) return 'A2';
  if (score >= 92 && wordCount >= 24 && lexicalDiversity >= 0.68) return 'C2';
  if (score >= 84 && wordCount >= 18) return 'C1';
  if (score >= 72) return 'B2';
  if (score >= 56) return 'B1';
  if (score >= 40) return 'A2';
  return 'A1';
}

function buildPraiseNote(
  wordCount: number,
  issueCount: number,
  fillerCount: number,
  lexicalDiversity: number,
): string {
  if (issueCount === 0 && fillerCount === 0 && wordCount >= 12) {
    return 'Clean, confident delivery with zero filler words and solid grammar control.';
  }
  if (issueCount === 0) {
    return 'Your sentence structure is grammatically solid—your message comes across clearly.';
  }
  if (lexicalDiversity >= 0.72 && wordCount >= 10) {
    return 'Great variety of vocabulary and clear ideas; just one or two grammar tweaks will make this shine.';
  }
  return 'Good clarity and willingness to express a complete thought—let us polish a couple of details.';
}

function buildSpokenCoachFeedback(params: {
  praiseNote: string;
  grammarIssues: GrammarIssue[];
  fillers: FillerDetection[];
  vocabularyUpgrades: VocabularyUpgrade[];
  correctedTranscript: string;
  wordCount: number;
}): string {
  const { praiseNote, grammarIssues, fillers, vocabularyUpgrades, correctedTranscript, wordCount } =
    params;

  if (wordCount < 4) {
    return `Nice start! Try giving me a full sentence or two next time so I can coach your grammar and flow. You can say: "${correctedTranscript}"`;
  }

  const parts: string[] = [praiseNote];

  if (grammarIssues.length > 0) {
    const primary = grammarIssues[0];
    parts.push(
      `Here is the main fix: instead of "${primary.originalSnippet}", say "${primary.suggestedSnippet}". ${primary.ruleTip}`,
    );
  }

  if (fillers.length > 0) {
    const topFiller = fillers[0];
    parts.push(
      `I also noticed "${topFiller.word}" ${topFiller.count === 1 ? 'once' : `${topFiller.count} times`}—try pausing silently for half a second instead.`,
    );
  } else if (vocabularyUpgrades.length > 0) {
    const upgrade = vocabularyUpgrades[0];
    parts.push(
      `To elevate your vocabulary, you could swap "${upgrade.original}" for "${upgrade.suggestions[0]}".`,
    );
  }

  if (grammarIssues.length > 0 || fillers.length > 0) {
    parts.push(`Listen and try repeating this natural version: "${correctedTranscript}"`);
  }

  return parts.join(' ');
}

function normalizeForComparison(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function evaluateRetryAttempt(
  attemptTranscript: string,
  previousAnalysis: CoachAnalysis,
): RetryEvaluation {
  const targetTokens = normalizeForComparison(previousAnalysis.retryTargetSentence);
  const attemptTokens = normalizeForComparison(attemptTranscript);

  if (attemptTokens.length === 0) {
    return {
      attemptTranscript,
      targetSentence: previousAnalysis.retryTargetSentence,
      similarityScore: 0,
      resolvedPreviousIssues: false,
      fillerFree: true,
      passed: false,
      spokenFeedback:
        'I did not catch your retry clearly. Tap Speak Retry and say the corrected sentence aloud.',
      remainingNotes: ['No speech detected in retry attempt.'],
    };
  }

  // Bag-of-words + order-aware LCS ratio
  const m = targetTokens.length;
  const n = attemptTokens.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (targetTokens[i - 1] === attemptTokens[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }
  const lcs = dp[m][n];
  const similarityScore = Math.round((lcs / Math.max(m, n)) * 100);

  const recheck = analyzeSpokenEnglish(attemptTranscript);
  const resolvedPreviousIssues = recheck.grammarIssues.length === 0;
  const fillerFree = recheck.fluency.fillerCount === 0;
  const passed = similarityScore >= 75 && resolvedPreviousIssues && fillerFree;

  const remainingNotes: string[] = [];
  if (!resolvedPreviousIssues) {
    remainingNotes.push(
      ...recheck.grammarIssues.map(
        (g) => `Still spotted "${g.originalSnippet}" — aim for "${g.suggestedSnippet}".`,
      ),
    );
  }
  if (!fillerFree) {
    remainingNotes.push(
      `Detected ${recheck.fluency.fillerCount} filler word(s); pause silently instead.`,
    );
  }
  if (similarityScore < 75) {
    remainingNotes.push(`Match score was ${similarityScore}%. Try matching the target phrasing closely.`);
  }

  let spokenFeedback: string;
  if (passed) {
    spokenFeedback = `Spot on! ${similarityScore}% match, clean grammar, and smooth delivery. Let us lock that phrasing in!`;
  } else if (resolvedPreviousIssues && similarityScore >= 60) {
    spokenFeedback = `Much better—you fixed the grammar! Try one more smooth pass for ${previousAnalysis.retryTargetSentence}.`;
  } else {
    spokenFeedback = `Good effort (${similarityScore}% match). ${remainingNotes[0] ?? ''} Try repeating: "${previousAnalysis.retryTargetSentence}"`;
  }

  return {
    attemptTranscript,
    targetSentence: previousAnalysis.retryTargetSentence,
    similarityScore,
    resolvedPreviousIssues,
    fillerFree,
    passed,
    spokenFeedback,
    remainingNotes,
  };
}

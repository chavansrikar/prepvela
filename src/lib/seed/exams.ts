import type { ExamConfig, MarkingRule, Question, QuestionType } from "../types";

const rule: MarkingRule = { correct: 4, wrong: -1, unattempted: 0, dropped: 4 };
const markingScheme = Object.fromEntries(
  ["mcq", "numerical", "assertion_reason", "statement", "match_following", "fill_blank"].map(
    (t) => [t as QuestionType, { ...rule }],
  ),
) as Record<QuestionType, MarkingRule>;

/**
 * Every live claim about the NEET pattern is represented as its own version.
 * Only the owner may set status to "active". Nothing here is inferred.
 */
export const EXAM_CONFIGS: ExamConfig[] = [
  {
    examId: "exam_neet_ug",
    versionId: "neet_ug_2026_notified",
    examCode: "NEET_UG",
    versionLabel: "2026 — formally notified",
    name: "NEET UG",
    category: "medical_entrance",
    country: "India",
    status: "active",
    mode: "omr",
    durationMinutes: 180,
    totalQuestions: 180,
    sections: [
      { key: "physics", name: "Physics", questionCount: 45 },
      { key: "chemistry", name: "Chemistry", questionCount: 45 },
      { key: "biology", name: "Biology (Botany & Zoology)", questionCount: 90 },
    ],
    languages: ["English", "Hindi", "Assamese", "Bengali", "Gujarati", "Kannada", "Malayalam", "Marathi", "Odia", "Punjabi", "Tamil", "Telugu", "Urdu"],
    markingScheme,
    patternSource: "NEET (UG)-2026 Information Bulletin, Chapter 4 (last formally notified pattern)",
    patternSourceUrl: "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602231394640855.pdf",
    notes: "180 compulsory MCQs, 720 marks, 3 hours, +4/-1/0. This is the active default until the 2027 bulletin is published.",
    approvedBy: "owner",
    approvedAt: "2026-12-10",
  },
  {
    examId: "exam_neet_ug",
    versionId: "neet_ug_2027_website",
    examCode: "NEET_UG",
    versionLabel: "2027 — NTA website statement (not yet notified)",
    name: "NEET UG",
    category: "medical_entrance",
    country: "India",
    status: "pending_approval",
    mode: "omr",
    durationMinutes: 200,
    totalQuestions: 200,
    questionsToAttempt: 180,
    sections: [
      { key: "physics", name: "Physics", questionCount: 60 },
      { key: "chemistry", name: "Chemistry", questionCount: 60 },
      { key: "biology", name: "Biology (Botany & Zoology)", questionCount: 80 },
    ],
    languages: ["English", "Hindi", "Assamese", "Bengali", "Gujarati", "Kannada", "Malayalam", "Marathi", "Odia", "Punjabi", "Tamil", "Telugu", "Urdu"],
    markingScheme,
    patternSource: "NTA NEET exam page, reviewed 16 Sep 2026",
    patternSourceUrl: "https://www.nta.gov.in/exams/neet/",
    notes: "NTA states 200 questions, 3h20m, 'candidate answers 180', 720 marks, paper-based. Section split and meaning of 'answers 180' are NOT stated; section counts above are illustrative and must not be presented as official. Awaiting Feb 2027 bulletin.",
  },
  {
    examId: "exam_neet_ug",
    versionId: "neet_ug_2027_cbt_claim",
    examCode: "NEET_UG",
    versionLabel: "2027 — CBT announcement (unconfirmed)",
    name: "NEET UG",
    category: "medical_entrance",
    country: "India",
    status: "draft",
    mode: "cbt",
    durationMinutes: 200,
    totalQuestions: 200,
    questionsToAttempt: 180,
    sections: [
      { key: "physics", name: "Physics", questionCount: 45 },
      { key: "chemistry", name: "Chemistry", questionCount: 45 },
      { key: "biology", name: "Biology (Botany & Zoology)", questionCount: 90 },
    ],
    languages: ["English", "Hindi"],
    markingScheme,
    patternSource: "Ministerial announcement reported 15 May 2026",
    patternSourceUrl: "https://www.thehindu.com/education/neet-ug-paper-leak-row-exam-to-go-fully-computer-based-from-next-year-says-education-minister-pradhan/article70981929.ece",
    notes: "Reported shift to fully computer-based testing from 2027. Conflicts with NTA website's OMR statement. Do not activate without the official bulletin.",
  },
];

export const ACTIVE_EXAM_CONFIG = EXAM_CONFIGS.find((c) => c.status === "active")!;

export interface SyllabusUnitSeed {
  id: string;
  subjectId: string;
  subjectName: string;
  name: string;
  order: number;
}

const units = (subjectId: string, subjectName: string, names: string[]): SyllabusUnitSeed[] =>
  names.map((name, i) => ({
    id: `${subjectId}_u${i + 1}`,
    subjectId,
    subjectName,
    name,
    order: i + 1,
  }));

/** Unit-level structure of the NMC/NTA-notified 2026 syllabus (Physics 20, Chemistry 20, Biology 10). */
export const SYLLABUS_UNITS: SyllabusUnitSeed[] = [
  ...units("phy", "Physics", [
    "Physics and Measurement", "Kinematics", "Laws of Motion", "Work, Energy and Power",
    "Rotational Motion", "Gravitation", "Properties of Solids and Liquids", "Thermodynamics",
    "Kinetic Theory of Gases", "Oscillations and Waves", "Electrostatics", "Current Electricity",
    "Magnetic Effects of Current and Magnetism", "Electromagnetic Induction and Alternating Currents",
    "Electromagnetic Waves", "Optics", "Dual Nature of Matter and Radiation", "Atoms and Nuclei",
    "Electronic Devices", "Experimental Skills",
  ]),
  ...units("chem", "Chemistry", [
    "Some Basic Concepts in Chemistry", "Atomic Structure", "Chemical Bonding and Molecular Structure",
    "Chemical Thermodynamics", "Solutions", "Equilibrium", "Redox Reactions and Electrochemistry",
    "Chemical Kinetics", "Classification of Elements and Periodicity", "p-Block Elements",
    "d- and f-Block Elements", "Co-ordination Compounds", "Purification and Characterisation",
    "Basic Principles of Organic Chemistry", "Hydrocarbons", "Organic Compounds Containing Halogens",
    "Organic Compounds Containing Oxygen", "Organic Compounds Containing Nitrogen", "Biomolecules",
    "Principles Related to Practical Chemistry",
  ]),
  ...units("bio", "Biology", [
    "Diversity in Living World", "Structural Organisation in Animals and Plants",
    "Cell Structure and Function", "Plant Physiology", "Human Physiology", "Reproduction",
    "Genetics and Evolution", "Biology and Human Welfare", "Biotechnology and Its Applications",
    "Ecology and Environment",
  ]),
];

/**
 * Expert-authored SAMPLE questions for local development and smoke tests.
 * These are NOT previous-year questions and are not labelled as such.
 * Full verified PYQ content is added in Phase 4 through the owner approval workflow.
 */
export const SAMPLE_QUESTIONS: Question[] = [
  {
    id: "q_sample_phy_001", examId: "exam_neet_ug", examVersionId: "neet_ug_2026_notified",
    subjectId: "phy", subjectName: "Physics", chapterId: "phy_u3", chapterName: "Laws of Motion",
    topicId: "phy_u3_friction", topicName: "Friction", type: "mcq", difficulty: "medium",
    stem: "A block of mass 2 kg is pulled along a rough horizontal surface with a constant horizontal force of 10 N. If the coefficient of kinetic friction is 0.2 and g = 10 m/s², what is the acceleration of the block?",
    options: [
      { id: "a", label: "A", text: "1 m/s²" }, { id: "b", label: "B", text: "2 m/s²" },
      { id: "c", label: "C", text: "3 m/s²" }, { id: "d", label: "D", text: "5 m/s²" },
    ],
    correctOptionIds: ["c"], explanation: "Kinetic friction = μmg = 0.2 × 2 × 10 = 4 N. Net force = 10 − 4 = 6 N, so acceleration = 6/2 = 3 m/s². Always draw the free-body diagram before substituting values.",
    sourceType: "expert_authored", verificationStatus: "source_linked", sourceLabel: "PrepVela sample (not a PYQ)",
  },
  {
    id: "q_sample_phy_002", examId: "exam_neet_ug", examVersionId: "neet_ug_2026_notified",
    subjectId: "phy", subjectName: "Physics", chapterId: "phy_u2", chapterName: "Kinematics",
    topicId: "phy_u2_projectile", topicName: "Projectile motion", type: "mcq", difficulty: "easy",
    stem: "A projectile is launched with velocity u at an angle θ to the horizontal. Which expression gives its maximum height?",
    options: [
      { id: "a", label: "A", text: "u² sin²θ / 2g" }, { id: "b", label: "B", text: "u² sin2θ / g" },
      { id: "c", label: "C", text: "u² / 2g" }, { id: "d", label: "D", text: "u² cos²θ / 2g" },
    ],
    correctOptionIds: ["a"], explanation: "Only the vertical component u sinθ contributes to height. Using v² = u² − 2gh with final vertical velocity zero gives H = (u sinθ)²/(2g).",
    sourceType: "expert_authored", verificationStatus: "source_linked", sourceLabel: "PrepVela sample (not a PYQ)",
  },
  {
    id: "q_sample_chem_001", examId: "exam_neet_ug", examVersionId: "neet_ug_2026_notified",
    subjectId: "chem", subjectName: "Chemistry", chapterId: "chem_u3", chapterName: "Chemical Bonding and Molecular Structure",
    topicId: "chem_u3_hybrid", topicName: "Hybridisation", type: "mcq", difficulty: "medium",
    stem: "What is the hybridisation of the carbon atom in methane and what is the approximate H–C–H bond angle?",
    options: [
      { id: "a", label: "A", text: "sp², 120°" }, { id: "b", label: "B", text: "sp³, 109.5°" },
      { id: "c", label: "C", text: "sp, 180°" }, { id: "d", label: "D", text: "sp³d, 90°" },
    ],
    correctOptionIds: ["b"], explanation: "Carbon has four sigma bonds and no lone pairs in methane, giving sp³ hybridisation and a tetrahedral geometry with bond angles of about 109.5°.",
    sourceType: "expert_authored", verificationStatus: "source_linked", sourceLabel: "PrepVela sample (not a PYQ)",
  },
  {
    id: "q_sample_bot_001", examId: "exam_neet_ug", examVersionId: "neet_ug_2026_notified",
    subjectId: "bot", subjectName: "Botany", chapterId: "bio_u3", chapterName: "Cell Structure and Function",
    topicId: "bio_u3_organelles", topicName: "Cell organelles", type: "mcq", difficulty: "easy",
    stem: "Which organelle is primarily responsible for ATP synthesis in eukaryotic cells?",
    options: [
      { id: "a", label: "A", text: "Ribosome" }, { id: "b", label: "B", text: "Golgi apparatus" },
      { id: "c", label: "C", text: "Mitochondrion" }, { id: "d", label: "D", text: "Lysosome" },
    ],
    correctOptionIds: ["c"], explanation: "Mitochondria carry out oxidative phosphorylation on the inner mitochondrial membrane, producing most of the cell's ATP. Ribosomes synthesise proteins and the Golgi modifies and packages them.",
    sourceType: "expert_authored", verificationStatus: "source_linked", sourceLabel: "PrepVela sample (not a PYQ)",
  },
  {
    id: "q_sample_zoo_001", examId: "exam_neet_ug", examVersionId: "neet_ug_2026_notified",
    subjectId: "zoo", subjectName: "Zoology", chapterId: "bio_u5", chapterName: "Human Physiology",
    topicId: "bio_u5_digestion", topicName: "Digestion and absorption", type: "mcq", difficulty: "medium",
    stem: "Which enzyme begins the digestion of proteins in the stomach?",
    options: [
      { id: "a", label: "A", text: "Trypsin" }, { id: "b", label: "B", text: "Pepsin" },
      { id: "c", label: "C", text: "Amylase" }, { id: "d", label: "D", text: "Lipase" },
    ],
    correctOptionIds: ["b"], explanation: "Pepsinogen, secreted by gastric glands, is converted to pepsin by hydrochloric acid. Pepsin begins protein digestion in the acidic stomach; trypsin acts later in the small intestine.",
    sourceType: "expert_authored", verificationStatus: "source_linked", sourceLabel: "PrepVela sample (not a PYQ)",
  },
  {
    id: "q_sample_phy_003", examId: "exam_neet_ug", examVersionId: "neet_ug_2026_notified",
    subjectId: "phy", subjectName: "Physics", chapterId: "phy_u12", chapterName: "Current Electricity",
    topicId: "phy_u12_ohm", topicName: "Ohm's law", type: "numerical", difficulty: "easy",
    stem: "A resistor of 5 Ω carries a current of 2 A. Calculate the potential difference across it (in volts).",
    options: [], correctOptionIds: [], answerText: "10",
    explanation: "Applying Ohm's law, V = IR = 2 A × 5 Ω = 10 V. Check that the current is steady before applying the relationship.",
    sourceType: "expert_authored", verificationStatus: "source_linked", sourceLabel: "PrepVela sample (not a PYQ)",
  },
];

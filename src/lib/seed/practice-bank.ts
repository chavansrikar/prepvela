import type { Difficulty, Question, QuestionOption } from "../types";

/** Expert-authored practice questions. Explicitly NOT previous-year papers. */
const label = "PrepVela practice (not a PYQ)";

function q(
  id: string, subjectId: string, subjectName: string, unit: number, chapter: string,
  topic: string, difficulty: Difficulty, stem: string,
  options: [string, string, string, string], answer: number, explanation: string,
  type: Question["type"] = "mcq",
): Question {
  const letters = ["a", "b", "c", "d"];
  const questionOptions: QuestionOption[] = options.map((text, i) => ({ id: letters[i], label: letters[i].toUpperCase(), text }));
  return {
    id, examId: "exam_neet_ug", examVersionId: "neet_ug_2026_notified",
    subjectId, subjectName,
    chapterId: `${subjectId === "bot" || subjectId === "zoo" ? "bio" : subjectId}_u${unit}`,
    chapterName: chapter,
    topicId: `${subjectId === "bot" || subjectId === "zoo" ? "bio" : subjectId}_u${unit}_${topic.toLowerCase().replace(/\s+/g, "_")}`,
    topicName: topic,
    type, difficulty, stem, options: questionOptions,
    correctOptionIds: [letters[answer]], explanation,
    sourceType: "expert_authored", verificationStatus: "source_linked", sourceLabel: label,
  };
}

export const PRACTICE_BANK: Question[] = [
  // ---------- PHYSICS ----------
  q("pb_phy_001", "phy", "Physics", 1, "Physics and Measurement", "Dimensions", "easy",
    "Which combination has the same dimensions as work?", ["Force × distance", "Force / distance", "Mass × acceleration", "Power × time"], 0,
    "Work is force times displacement, giving dimensions M L² T⁻². Power × time has the same dimensions, but force × distance is the direct definition; mass × acceleration is force."),
  q("pb_phy_002", "phy", "Physics", 1, "Physics and Measurement", "Significant figures", "medium",
    "How many significant figures are in the number 0.00450?", ["2", "3", "4", "5"], 1,
    "Leading zeros are not significant. The digits 4, 5 and the trailing zero after the decimal point are significant, so the number has three significant figures."),
  q("pb_phy_003", "phy", "Physics", 3, "Laws of Motion", "Newton's laws", "easy",
    "A book rests on a table. Which force is the reaction to the weight of the book?", ["Normal force from table on book", "Force of book on table", "Friction from table on book", "Weight of the table"], 1,
    "The weight is the Earth pulling the book down, so its reaction is the book pulling the Earth up. The normal force and weight act on the same body and are not an action-reaction pair."),
  q("pb_phy_004", "phy", "Physics", 4, "Work, Energy and Power", "Energy conservation", "medium",
    "A body is dropped from a height h. Neglecting air resistance, its speed at the ground is proportional to:", ["h", "√h", "h²", "1/h"], 1,
    "Conserving mechanical energy gives mgh = ½mv², so v = √(2gh). Speed therefore scales with the square root of the height."),
  q("pb_phy_005", "phy", "Physics", 6, "Gravitation", "Orbital velocity", "hard",
    "For a satellite in a circular orbit close to Earth's surface, the orbital speed is approximately:", ["7.9 km/s", "11.2 km/s", "3.0 km/s", "9.8 km/s"], 0,
    "Equating gravitational force to centripetal force gives v = √(gR). With g ≈ 9.8 m/s² and R ≈ 6.4 × 10⁶ m, v ≈ 7.9 km/s."),
  q("pb_phy_006", "phy", "Physics", 9, "Kinetic Theory of Gases", "RMS speed", "medium",
    "If the absolute temperature of an ideal gas is quadrupled, its rms speed:", ["doubles", "quadruples", "halves", "unchanged"], 0,
    "RMS speed is √(3RT/M), proportional to the square root of absolute temperature. Quadrupling temperature doubles the rms speed."),
  q("pb_phy_007", "phy", "Physics", 11, "Electrostatics", "Coulomb's law", "easy",
    "Two point charges are moved so their separation doubles. The electrostatic force becomes:", ["four times", "half", "one quarter", "twice"], 2,
    "Coulomb's law gives F ∝ 1/r². Doubling the separation divides the force by four, provided the charges remain unchanged."),
  q("pb_phy_008", "phy", "Physics", 16, "Optics", "Refraction", "medium",
    "A ray of light passes from air into glass. Which statement is correct?", ["It bends away from the normal", "It bends towards the normal", "Its frequency increases", "Its speed increases"], 1,
    "Glass has a higher refractive index than air, so the ray bends towards the normal and its speed decreases. Frequency is set by the source and does not change at the boundary."),

  // ---------- CHEMISTRY ----------
  q("pb_chem_001", "chem", "Chemistry", 1, "Some Basic Concepts in Chemistry", "Mole concept", "easy",
    "How many moles are present in 18 g of water?", ["0.5", "1", "2", "18"], 1,
    "The molar mass of water is 18 g/mol, so 18 g corresponds to exactly one mole of water molecules."),
  q("pb_chem_002", "chem", "Chemistry", 2, "Atomic Structure", "Quantum numbers", "medium",
    "Which quantum number determines the shape of an orbital?", ["Principal", "Azimuthal", "Magnetic", "Spin"], 1,
    "The azimuthal quantum number l defines the subshell and orbital shape (s, p, d, f). The principal quantum number determines the shell and energy."),
  q("pb_chem_003", "chem", "Chemistry", 4, "Chemical Thermodynamics", "Enthalpy", "medium",
    "A reaction releases heat to the surroundings. Its enthalpy change is:", ["positive", "negative", "zero", "undefined"], 1,
    "Exothermic reactions release heat, so the enthalpy of the system decreases and ΔH is negative under constant pressure."),
  q("pb_chem_004", "chem", "Chemistry", 6, "Equilibrium", "Le Chatelier", "hard",
    "For N₂ + 3H₂ ⇌ 2NH₃, increasing the pressure shifts the equilibrium:", ["towards reactants", "towards products", "no change", "depends on catalyst"], 1,
    "The product side has fewer moles of gas (2 versus 4). Higher pressure favours the side with fewer gas molecules, so more ammonia forms."),
  q("pb_chem_005", "chem", "Chemistry", 8, "Chemical Kinetics", "Rate law", "medium",
    "For a first-order reaction, the half-life:", ["depends on initial concentration", "is constant", "doubles each cycle", "is zero"], 1,
    "For first-order kinetics t½ = 0.693/k, independent of the starting concentration. Each successive half-life is the same duration."),
  q("pb_chem_006", "chem", "Chemistry", 10, "p-Block Elements", "Group 17", "easy",
    "Which halogen is the most reactive?", ["Fluorine", "Chlorine", "Bromine", "Iodine"], 0,
    "Fluorine is the most reactive halogen due to its small size, high electronegativity and weak F–F bond, despite chlorine having a higher electron affinity."),
  q("pb_chem_007", "chem", "Chemistry", 15, "Hydrocarbons", "Alkanes", "medium",
    "The product of complete combustion of a hydrocarbon in excess oxygen is:", ["CO and water", "CO₂ and water", "carbon soot", "CO₂ only"], 1,
    "Complete combustion in excess oxygen yields carbon dioxide and water. Carbon monoxide or soot indicates incomplete combustion."),
  q("pb_chem_008", "chem", "Chemistry", 19, "Biomolecules", "Amino acids", "easy",
    "Amino acids are primarily the building blocks of:", ["carbohydrates", "proteins", "lipids", "nucleic acids"], 1,
    "Amino acids polymerise through peptide bonds to form polypeptides and proteins. Nucleic acids are built from nucleotides."),

  // ---------- BOTANY ----------
  q("pb_bot_001", "bot", "Botany", 1, "Diversity in Living World", "Taxonomy", "easy",
    "The basic unit of biological classification is:", ["Kingdom", "Phylum", "Species", "Genus"], 2,
    "Species is the basic unit of classification, defined as a group of similar organisms capable of interbreeding and producing fertile offspring."),
  q("pb_bot_002", "bot", "Botany", 3, "Cell Structure and Function", "Plastids", "medium",
    "Which plastid is responsible for photosynthesis?", ["Chromoplast", "Leucoplast", "Chloroplast", "Amyloplast"], 2,
    "Chloroplasts contain chlorophyll and carry out photosynthesis. Chromoplasts store pigments, while leucoplasts and amyloplasts are colourless storage plastids."),
  q("pb_bot_003", "bot", "Botany", 4, "Plant Physiology", "Transpiration", "medium",
    "Transpiration pull mainly moves:", ["water through xylem", "sugar through phloem", "oxygen through stomata", "minerals through phloem"], 0,
    "Evaporation from leaves creates tension that pulls water upward through the xylem. Sugars move through phloem by pressure flow."),
  q("pb_bot_004", "bot", "Botany", 7, "Genetics and Evolution", "Mendelism", "hard",
    "In a monohybrid cross between two heterozygotes, the expected phenotypic ratio is:", ["1:1", "3:1", "9:3:3:1", "1:2:1"], 1,
    "With complete dominance, a heterozygote cross gives a 3:1 phenotypic ratio; the genotypic ratio is 1:2:1."),

  // ---------- ZOOLOGY ----------
  q("pb_zoo_001", "zoo", "Zoology", 3, "Cell Structure and Function", "Membrane transport", "medium",
    "Movement of water across a semipermeable membrane is called:", ["diffusion", "osmosis", "active transport", "endocytosis"], 1,
    "Osmosis is the movement of water across a selectively permeable membrane from a region of lower solute concentration to higher solute concentration."),
  q("pb_zoo_002", "zoo", "Zoology", 5, "Human Physiology", "Circulation", "easy",
    "Which chamber of the human heart pumps oxygenated blood to the whole body?", ["Right atrium", "Right ventricle", "Left atrium", "Left ventricle"], 3,
    "The left ventricle has the thickest wall and pumps oxygenated blood through the aorta into systemic circulation."),
  q("pb_zoo_003", "zoo", "Zoology", 5, "Human Physiology", "Respiration", "medium",
    "Gas exchange in the alveoli occurs mainly by:", ["active transport", "diffusion", "osmosis", "facilitated transport"], 1,
    "Oxygen and carbon dioxide move across the alveolar membrane down their partial-pressure gradients by simple diffusion."),
  q("pb_zoo_004", "zoo", "Zoology", 6, "Reproduction", "Menstrual cycle", "easy",
    "Ovulation in humans is triggered by a surge of:", ["FSH", "LH", "progesterone", "estrogen only"], 1,
    "A mid-cycle luteinising hormone surge triggers release of the mature ovum from the Graafian follicle."),
];

/* =========================================================
   AccessLearn — makes lecture-note text speakable
   ---------------------------------------------------------
   Turns what is WRITTEN into what a coursemate would SAY:
     I′ + I″ ……(4.1)   -> "I prime plus I double prime, equation 4.1"
     5 kΩ, 20 mA        -> "5 kilo-ohms, 20 milliamperes"
     H₂SO₄(aq)          -> "H 2 S O 4 aqueous"
     dy/dx, sin²θ       -> "d y by d x", "sine squared theta"
     Dr. Okafor, CGPA   -> "Doctor Okafor", "C G P A"
   The text on screen never changes — only what the voice says.

   HOW TO ADD THINGS: find the right list below (ACRONYMS,
   ABBREVIATIONS, SYMBOLS, UNITS...) and add a line.
   Test your change: node tests/readable.test.js
   ========================================================= */
(function () {
  'use strict';

  /* =======================================================
     1. LISTS (edit these)
     ======================================================= */

  // Acronyms and how to say them. Letters with spaces are spelled out ("C G P A");
  // others are said like a word ("Wayek"). Left side must match the capitals exactly.
  const ACRONYMS = {
    // --- Exams, admission and student life
    JAMB: 'Jamb', UTME: 'U T M E', PUTME: 'Post U T M E', DE: 'Direct Entry', WAEC: 'Wayek',
    WASSCE: 'W A S S C E', SSCE: 'S S C E', NECO: 'Neeko', GCE: 'G C E', NABTEB: 'Nab-teb',
    BECE: 'B E C E', JSCE: 'J S C E', CAPS: 'Caps', CBT: 'C B T', CA: 'C A', TMA: 'T M A',
    LMS: 'L M S', GST: 'G S T', SIWES: 'See-wez', ITF: 'I T F', NYSC: 'N Y S C', SAED: 'Sa-ed',
    CDS: 'C D S', PPA: 'P P A', SUG: 'S U G', SRC: 'S R C', NANS: 'Nans', CGPA: 'C G P A',
    GPA: 'G P A', TCP: 'T C P', TNU: 'T N U', HOD: 'H O D', VC: 'V C', DVC: 'D V C',
    DSA: 'D S A', PG: 'P G', PGD: 'P G D', PGDE: 'P G D E', ND: 'N D', HND: 'H N D',
    OND: 'O N D', NCE: 'N C E', MBBS: 'M B B S', LLB: 'L L B', PhD: 'P H D', BSc: 'B S C',
    MSc: 'M S C', BEng: 'B Eng', MEng: 'M Eng', BEd: 'B Ed', MEd: 'M Ed', MBA: 'M B A',
    MPhil: 'M Phil', BTech: 'B Tech', BA: 'B A', MA: 'M A', CV: 'C V', ID: 'I D',
    // --- Regulators, unions and education bodies
    NUC: 'N U C', NBTE: 'N B T E', NCCE: 'N C C E', TRCN: 'T R C N', TETFUND: 'Tet-fund',
    TETFund: 'Tet-fund', NELFUND: 'Nel-fund', ASUU: 'A-suu', ASUP: 'A-sup', SSANU: 'Sa-nu',
    NASU: 'Na-su', NAAT: 'N A A T', COEASU: 'Co-ea-su', NUT: 'N U T', UBEC: 'U-bec',
    SUBEB: 'Su-beb', NERDC: 'N E R D C', NTI: 'N T I', NOUN: 'Noun',
    // --- Universities
    UNILAG: 'Unilag', UI: 'U I', OAU: 'O A U', UNN: 'U N N', ABU: 'A B U', BUK: 'B U K',
    UNIBEN: 'Uniben', UNIPORT: 'Uniport', UNICAL: 'Unical', UNIJOS: 'Unijos',
    UNIMAID: 'Unimaid', UNILORIN: 'Unilorin', UNIUYO: 'Uniuyo', UNIZIK: 'Unizik',
    NAU: 'N A U', UNIABUJA: 'Uni Abuja', UDUS: 'U D U S', ATBU: 'A T B U', FUTA: 'Futa',
    FUTO: 'Futo', FUTMINNA: 'Fut Minna', FUNAAB: 'Fu-naab', FUOYE: 'Fu-oye',
    FULAFIA: 'Fu Lafia', FUNAI: 'Fu-nai', FUDMA: 'Fud-ma', FUWUKARI: 'Fu Wukari',
    FUPRE: 'Fu-pre', FUGUS: 'Fu-gus', FUBK: 'F U B K', FUL: 'F U L', FUK: 'F U K',
    FUD: 'F U D', MOUAU: 'M O U A U', MAU: 'M A U', JOSTUM: 'Jos-tum', UNIOSUN: 'Uniosun',
    UNIMED: 'Unimed', UNIDEL: 'Uni-del', NDA: 'N D A', AFIT: 'A-fit', LASU: 'Lasu',
    LAUTECH: 'Lau tech', EKSU: 'E K S U', OOU: 'O O U', AAUA: 'A A U A', DELSU: 'Del-su',
    RSU: 'R S U', IMSU: 'Im-su', ESUT: 'E-sut', ABSU: 'Ab-su', KSU: 'K S U', KASU: 'Ka-su',
    BSU: 'B S U', NSUK: 'N S U K', EBSU: 'E B S U', COOU: 'C O O U', KWASU: 'Kwa-su',
    UMYU: 'U M Y U', ADSU: 'A D S U', TASUED: 'Ta-sued', LASUSTECH: 'Lasus tech',
    LASUED: 'La-sued', BASUG: 'Ba-sug', SSU: 'S S U', GSU: 'G S U', AKSU: 'A K S U',
    NDU: 'N D U', ABUAD: 'A-bu-ad', LMU: 'L M U', PAU: 'P A U', AUN: 'A U N',
    // --- Polytechnics and colleges
    YABATECH: 'Yaba tech', LASPOTECH: 'Laspo tech', FEDPOLY: 'Fed poly', IMT: 'I M T',
    KADPOLY: 'Kad poly', MAPOLY: 'Ma-poly', COE: 'C O E', FCE: 'F C E',
    // --- Government and organisations
    FG: 'F G', FGN: 'F G N', INEC: 'Eye-nek', EFCC: 'E F C C', ICPC: 'I C P C',
    NDLEA: 'N D L E A', NAFDAC: 'Naf-dak', NCDC: 'N C D C', NHIS: 'N H I S', NHIA: 'N H I A',
    NCC: 'N C C', NITDA: 'Nit-da', NBS: 'N B S', CBN: 'C B N', FIRS: 'F I R S',
    NNPC: 'N N P C', NNPCL: 'N N P C L', PHCN: 'P H C N', NEPA: 'Neppa', TCN: 'T C N',
    NIMC: 'N I M C', NIN: 'N I N', BVN: 'B V N', FRSC: 'F R S C', NPF: 'N P F', DSS: 'D S S',
    ECOWAS: 'Ee-ko-was', AU: 'A U', UN: 'U N', UNESCO: 'You-nesko', UNICEF: 'You-nisef',
    WHO: 'W H O', IMF: 'I M F', WTO: 'W T O', OPEC: 'Opec', NATO: 'Nato', EU: 'E U',
    USA: 'U S A', UK: 'U K', UAE: 'U A E', NGO: 'N G O', NGN: 'naira', USD: 'U S dollars',
    // --- Science, health and engineering
    DNA: 'D N A', RNA: 'R N A', mRNA: 'M R N A', tRNA: 'T R N A', rRNA: 'R R N A',
    ATP: 'A T P', ADP: 'A D P', NADH: 'N A D H', NADPH: 'N A D P H', PCR: 'P C R',
    HIV: 'H I V', AIDS: 'Aids', STI: 'S T I', TB: 'T B', BMI: 'B M I', BP: 'B P',
    ECG: 'E C G', MRI: 'M R I', CT: 'C T', ICU: 'I C U', WBC: 'W B C', RBC: 'R B C',
    COVID: 'Covid', pH: 'P H', pKa: 'P K A', SI: 'S I', STP: 'S T P', RTP: 'R T P',
    EMF: 'E M F', emf: 'E M F', KVL: 'K V L', KCL: 'K C L', RMS: 'R M S', rms: 'R M S',
    AC: 'A C', DC: 'D C', LED: 'L E D', LCD: 'L C D', IC: 'I C', PCB: 'P C B',
    // --- Computing
    CPU: 'C P U', GPU: 'G P U', RAM: 'Ram', ROM: 'Rom', SSD: 'S S D', HDD: 'H D D',
    USB: 'U S B', LAN: 'Lan', WAN: 'Wan', WiFi: 'Wi-Fi', ICT: 'I C T', IT: 'I T', AI: 'A I',
    ML: 'M L', IoT: 'I O T', OS: 'O S', SQL: 'Sequel', HTML: 'H T M L', CSS: 'C S S',
    JS: 'J S', PHP: 'P H P', API: 'A P I', URL: 'U R L', PDF: 'P D F', GUI: 'G U I',
    // --- Maths, statistics and business
    LHS: 'left hand side', RHS: 'right hand side', QED: 'Q E D', LCM: 'L C M', HCF: 'H C F',
    GCD: 'G C D', SD: 'S D', ANOVA: 'Ah-no-va', SPSS: 'S P S S', GDP: 'G D P',
    GNP: 'G N P', VAT: 'Vat', CEO: 'C E O', MD: 'M D', ROI: 'R O I', SME: 'S M E',
    // --- Everyday
    GPS: 'G P S', SMS: 'S M S', FAQ: 'F A Q', ASAP: 'A sap', NB: 'note well', PS: 'P S',
    PIN: 'Pin', ATM: 'A T M', POS: 'P O S', OK: 'okay', TV: 'T V',
  };

  // Short words often written in capitals that must NOT be spelled out letter by letter
  const CAPS_WORDS = new Set((
    'A I AN AND ARE AS AT BE BUT BY DO FOR FROM HAS HE HIS HOW IF IN IS IT ITS ME MY NO NOT ' +
    'OF ON OR OUR OUT SHE SO THE TO UP US WAS WE WHO WHY YES YOU ALL ANY CAN DAY GET NEW NOW ' +
    'ONE TWO SEE USE WAY END TOP KEY AIM ACT ART NOTE ALSO THIS THAT WITH WHAT WHEN THEN ' +
    'THAN ONLY EACH BOTH SOME MOST MORE LESS MUST WILL HAVE BEEN WERE INTO UPON OVER UNIT ' +
    'PART TEST EXAM WEEK YEAR TIME DATE NAME MARK PASS FAIL TRUE GOOD BAD BIG LOW HIGH ' +
    'FREE FULL HALF LAST NEXT PLAN STEP TASK TYPE CASE ROLE RULE AREA BODY CELL FORM LIFE ' +
    'WORK LAW MAN MEN OIL GAS SUN AIR SEA LAND FOOD WATER HOME BOOK PAGE READ TAKE MAKE ' +
    'GIVE FIND KEEP LOOK SHOW TELL CALL WHY TRY FLY DRY SKY GYM CRY SPY SHY FRY'
  ).split(' '));

  // Titles and degrees (handled before sentence splitting matters)
  const TITLES = [
    [/\bDr\.\s*/g, 'Doctor '], [/\bProf\.\s*/g, 'Professor '], [/\bEngr\.\s*/g, 'Engineer '],
    [/\bMrs\.\s*/g, 'Missis '], [/\bMr\.\s*/g, 'Mister '], [/\bMs\.\s*/g, 'Miz '],
    [/\bBarr\.\s*/g, 'Barrister '], [/\bArc\.\s*/g, 'Architect '], [/\bPharm\.\s*/g, 'Pharmacist '],
    [/\bRev\.\s*/g, 'Reverend '], [/\bHon\.\s*/g, 'Honourable '], [/\bAsst\.\s*/g, 'Assistant '],
    [/\bAssoc\.\s*/g, 'Associate '], [/\bLect\.\s*/g, 'Lecturer '], [/\bSnr\.\s*/g, 'Senior '],
    [/\bJnr\.\s*/g, 'Junior '], [/\bCapt\.\s*/g, 'Captain '], [/\bGen\.\s*/g, 'General '],
    [/\bB\.\s?Sc\.?/g, 'B S C'], [/\bM\.\s?Sc\.?/g, 'M S C'], [/\bPh\.\s?D\.?/g, 'P H D'],
    [/\bB\.\s?Eng\.?/g, 'B Eng'], [/\bM\.\s?Eng\.?/g, 'M Eng'], [/\bB\.\s?Ed\.?/g, 'B Ed'],
    [/\bM\.\s?Ed\.?/g, 'M Ed'], [/\bB\.\s?Tech\.?/g, 'B Tech'], [/\bLL\.\s?B\.?/g, 'L L B'],
    [/\bLL\.\s?M\.?/g, 'L L M'], [/\bM\.\s?Phil\.?/g, 'M Phil'], [/\bB\.\s?Pharm\.?/g, 'B Pharm'],
  ];

  // Short forms used in notes and references
  const ABBREVIATIONS = [
    [/\be\.\s?g\.?,?/gi, 'for example'], [/\bi\.\s?e\.?,?/gi, 'that is'],
    [/\betc\./gi, 'et cetera'], [/\bet al\.?/g, 'and others'], [/\bibid\.?/gi, 'ibid'],
    [/\bop\.\s?cit\.?/gi, 'op cit'], [/\bn\.d\./g, 'no date'], [/\bcf\.(?=\s|$)/g, 'compare'],
    [/\bviz\.?(?=\s|$)/g, 'namely'], [/\bw\.r\.t\.?|\bwrt\b/gi, 'with respect to'],
    [/\bw\.e\.f\.?/gi, 'with effect from'], [/\ba\.k\.a\.?/gi, 'also known as'],
    [/\bc\/o\b/gi, 'care of'], [/\bw\/o\b/gi, 'without'], [/\bb\/w\b/gi, 'between'],
    [/\bw\/(?=\s)/gi, 'with'], [/\bs\.t\.(?=\s)/g, 'such that'], [/\biff\b/g, 'if and only if'],
    [/\bN\.\s?B\.?(?=\s|:|$)/g, 'note well'], [/\bP\.\s?S\.?(?=\s|:|$)/g, 'P S'],
    [/\bvs\.?(?=\s)/gi, 'versus'], [/\bapprox\.?(?=\s|$)/gi, 'approximately'],
    [/\besp\.(?=\s)/gi, 'especially'], [/\bincl\.(?=\s)/gi, 'including'],
    [/\bexcl\.(?=\s)/gi, 'excluding'], [/\bavg\.?(?=\s)/gi, 'average'],
    [/\bmin\.(?=\s|$)/g, 'minimum'], [/\bmax\.(?=\s|$)/g, 'maximum'],
    [/\btemp\.(?=\s)/gi, 'temperature'], [/\bconc\.(?=\s)/gi, 'concentration'],
    [/\bdia\.(?=\s)/gi, 'diameter'], [/\bwt\.(?=\s)/gi, 'weight'],
    [/\bDept\.?(?=\s|$)/g, 'Department'], [/\bUniv\.(?=\s|$)/g, 'University'],
    [/\bGovt\.?(?=\s|$)/g, 'Government'], [/\bInt'?l\.?(?=\s)/g, 'International'],
    [/\bFig(?:s)?\.\s*(?=\d)/g, 'Figure '], [/\bTab\.\s*(?=\d)/g, 'Table '],
    [/\bEqn?s?\.?\s*(?=\(?\d)/g, 'Equation '], [/\bEqn\b/g, 'Equation'],
    [/\bThm\.?\s*(?=\d)/g, 'Theorem '], [/\bDef\.\s*(?=\d)/g, 'Definition '],
    [/\bEx\.\s*(?=\d)/g, 'Example '], [/\bQ\.\s*(?=\d)/g, 'Question '],
    [/\bAns\.?(?=\s|:)/g, 'Answer'], [/\bSoln?\.?(?=\s|:)/g, 'Solution'],
    [/\bCh\.\s*(?=\d)/g, 'Chapter '], [/\bSec\.\s*(?=\d)/g, 'Section '],
    [/\bVol\.\s*(?=\d)/g, 'Volume '], [/\bNo\.\s*(?=\d)/g, 'number '],
    [/\bNos\.\s*(?=\d)/g, 'numbers '], [/\bpp\.\s*(?=\d)/g, 'pages '], [/\bp\.\s*(?=\d)/g, 'page '],
    [/(\d)(?:st|nd|rd|th)\s+ed\.?(?=\s|$|,)/g, '$1 edition'], [/\beds?\.(?=\s|,)/g, 'editors'],
    [/\bp\.a\.(?=\s|$)/g, 'per annum'], [/\+ve\b/g, ' positive'], [/-ve\b/g, ' negative'],
    [/\bhrs?\.?(?=\s|$|,)/g, 'hours'], [/\bmins?\.?(?=\s|$|,)/g, 'minutes'],
    [/\bsecs?\.?(?=\s|$|,)/g, 'seconds'], [/\bwks?\.?(?=\s|$|,)/g, 'weeks'],
    [/\bpls\b/gi, 'please'], [/\bthru\b/gi, 'through'],
  ];

  // Greek letters (both cases)
  const GREEK = {
    α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta', ε: 'epsilon', ϵ: 'epsilon', ζ: 'zeta',
    η: 'eta', θ: 'theta', ϑ: 'theta', ι: 'iota', κ: 'kappa', λ: 'lambda', μ: 'mu', ν: 'nu',
    ξ: 'xi', ο: 'omicron', π: 'pi', ρ: 'rho', σ: 'sigma', ς: 'sigma', τ: 'tau', υ: 'upsilon',
    φ: 'phi', ϕ: 'phi', χ: 'chi', ψ: 'psi', ω: 'omega',
    Γ: 'capital gamma', Δ: 'change in', Θ: 'capital theta', Λ: 'capital lambda', Ξ: 'capital xi',
    Π: 'capital pi', Σ: 'sigma', Φ: 'capital phi', Ψ: 'capital psi', Ω: 'ohms',
  };

  // Every other symbol, said in words
  const SYMBOLS = {
    // comparison and equality
    '≥': ' is greater than or equal to ', '≤': ' is less than or equal to ', '⩾': ' is greater than or equal to ',
    '⩽': ' is less than or equal to ', '≠': ' is not equal to ', '≈': ' is approximately equal to ',
    '≃': ' is approximately equal to ', '≅': ' is congruent to ', '≡': ' is identical to ',
    '≪': ' is much less than ', '≫': ' is much greater than ', '∼': ' is similar to ',
    '∝': ' is proportional to ', '≔': ' is defined as ',
    // operations
    '±': ' plus or minus ', '∓': ' minus or plus ', '×': ' times ', '÷': ' divided by ',
    '·': ' times ', '⋅': ' times ', '∗': ' times ', '−': ' minus ', '–': ' to ',
    '√': ' the square root of ', '∛': ' the cube root of ', '∜': ' the fourth root of ',
    '∞': ' infinity ', '∑': ' the sum of ', '∏': ' the product of ', '∫': ' the integral of ',
    '∬': ' the double integral of ', '∭': ' the triple integral of ', '∮': ' the contour integral of ',
    '∂': ' partial ', '∆': ' change in ', '∇': ' del ', '∘': ' composed with ', '⊕': ' X or ',
    // arrows
    '→': ' gives ', '⟶': ' gives ', '⇒': ' implies ', '⟹': ' implies ', '⇐': ' is implied by ',
    '⇔': ' if and only if ', '⟺': ' if and only if ', '⇌': ' is in equilibrium with ',
    '⇄': ' is in equilibrium with ', '↔': ' is related to ', '←': ' comes from ', '↦': ' maps to ',
    '↑': ' up ', '↓': ' down ',
    // logic and sets
    '∴': ' therefore ', '∵': ' because ', '∈': ' is an element of ', '∉': ' is not an element of ',
    '∋': ' contains ', '⊂': ' is a subset of ', '⊆': ' is a subset of or equal to ',
    '⊃': ' is a superset of ', '⊇': ' is a superset of or equal to ', '∪': ' union ',
    '∩': ' intersection ', '∅': ' the empty set ', '∖': ' minus ', '∀': ' for all ',
    '∃': ' there exists ', '∄': ' there does not exist ', '¬': ' not ', '∧': ' and ', '∨': ' or ',
    'ℝ': ' the real numbers ', 'ℕ': ' the natural numbers ', 'ℤ': ' the integers ',
    'ℚ': ' the rational numbers ', 'ℂ': ' the complex numbers ',
    // geometry
    '∠': ' angle ', '∡': ' angle ', '△': ' triangle ', '⊥': ' is perpendicular to ',
    '∥': ' is parallel to ', '‖': ' is parallel to ', '⊙': ' circle ', '□': ' square ',
    // fractions
    '½': ' one half ', '⅓': ' one third ', '⅔': ' two thirds ', '¼': ' one quarter ',
    '¾': ' three quarters ', '⅕': ' one fifth ', '⅛': ' one eighth ',
    // text marks
    '&': ' and ', '@': ' at ', '#': ' number ', '§': ' section ', '¶': ' ', '†': ' ', '‡': ' ',
    '©': ' copyright ', '®': ' ', '™': ' ', '№': ' number ', '‰': ' per thousand ',
    '•': ', ', '▪': ', ', '◦': ', ', '●': ', ', '■': ', ', '➢': ', ', '➤': ', ', '►': ', ',
    '❖': ', ', '✓': ' tick ', '✔': ' tick ', '✗': ' cross ', '✘': ' cross ', '…': ', ',
    '—': ', ', '|': ' ', '~': ' approximately ',
  };

  const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '-', '⁼': '=', '⁽': '(', '⁾': ')', 'ⁿ': 'n', 'ⁱ': 'i', 'ˣ': 'x', 'ʸ': 'y', 'ᵃ': 'a', 'ᵇ': 'b', 'ᶜ': 'c', 'ᵈ': 'd', 'ᵉ': 'e', 'ᵏ': 'k', 'ᵐ': 'm', 'ᵗ': 't', 'ᵀ': 'T' };
  const SUB = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', '₊': '+', '₋': '-', '₌': '=', '₍': '(', '₎': ')', 'ₐ': 'a', 'ₑ': 'e', 'ₒ': 'o', 'ₓ': 'x', 'ₕ': 'h', 'ₖ': 'k', 'ₗ': 'l', 'ₘ': 'm', 'ₙ': 'n', 'ₚ': 'p', 'ₛ': 's', 'ₜ': 't', 'ᵢ': 'i', 'ⱼ': 'j', 'ᵣ': 'r', 'ᵤ': 'u', 'ᵥ': 'v' };
  const SUP_CHARS = Object.keys(SUP).join('');
  const SUB_CHARS = Object.keys(SUB).join('');

  // Maths functions
  const FUNCTIONS = {
    sin: 'sine', cos: 'cos', tan: 'tan', sec: 'sec', cosec: 'cosec', csc: 'cosec', cot: 'cot',
    arcsin: 'arc sine', arccos: 'arc cos', arctan: 'arc tan', sinh: 'shine', cosh: 'cosh',
    tanh: 'than', log: 'log', ln: 'natural log', exp: 'exponential', det: 'determinant',
  };

  // Units
  const PREFIXES = { G: 'giga', M: 'mega', k: 'kilo', c: 'centi', m: 'milli', 'µ': 'micro', 'μ': 'micro', u: 'micro', n: 'nano', p: 'pico' };
  const UNIT_NAMES = {
    V: ['volt', 'volts'], A: ['ampere', 'amperes'], 'Ω': ['ohm', 'ohms'], W: ['watt', 'watts'],
    Hz: ['hertz', 'hertz'], F: ['farad', 'farads'], J: ['joule', 'joules'], N: ['newton', 'newtons'],
    Pa: ['pascal', 'pascals'], Wb: ['weber', 'webers'], T: ['tesla', 'tesla'], C: ['coulomb', 'coulombs'],
    H: ['henry', 'henries'], S: ['siemens', 'siemens'], eV: ['electron volt', 'electron volts'],
    Wh: ['watt hour', 'watt hours'], Ah: ['ampere hour', 'ampere hours'],
    g: ['gram', 'grams'], L: ['litre', 'litres'], l: ['litre', 'litres'], mol: ['mole', 'moles'],
  };
  const LENGTHS = { km: 'kilometre', m: 'metre', cm: 'centimetre', mm: 'millimetre', dm: 'decimetre', 'µm': 'micrometre', 'μm': 'micrometre', nm: 'nanometre' };
  const SINGULAR = {
    ...LENGTHS, s: 'second', ms: 'millisecond', min: 'minute', h: 'hour', hr: 'hour', mol: 'mole',
    K: 'kelvin', kg: 'kilogram', g: 'gram', mg: 'milligram', L: 'litre', l: 'litre', mL: 'millilitre',
    ml: 'millilitre', J: 'joule', kJ: 'kilojoule', N: 'newton', W: 'watt', V: 'volt', A: 'ampere',
    C: 'coulomb', Pa: 'pascal',
  };
  const plural = (w) => (/(hertz|siemens|kelvin)$/.test(w) ? w : /y$/.test(w) ? w.replace(/y$/, 'ies') : w + 's');
  const SIMPLE_UNITS = {
    rad: 'radians', rpm: 'revolutions per minute', atm: 'atmospheres', ppm: 'parts per million',
    psi: 'P S I', mmHg: 'millimetres of mercury', dB: 'decibels', kWh: 'kilowatt hours',
    mAh: 'milliamp hours', cal: 'calories', kcal: 'kilocalories', s: 'seconds', ms: 'milliseconds',
    'µs': 'microseconds', ns: 'nanoseconds', K: 'kelvin', bar: 'bar', ha: 'hectares',
    yr: 'years', yrs: 'years', mo: 'months', wk: 'weeks', Å: 'angstroms',
  };

  // Chemical element symbols (so NaCl is a formula but NGOs is not)
  const ELEMENTS = new Set(('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn ' +
    'Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb ' +
    'Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm ' +
    'Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og').split(' '));

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const ORDINAL_NAMES = /\b(Elizabeth|George|Henry|Charles|Edward|William|James|John|Paul|Louis|Pope \w+|Benedict|Pius|Leo)\s+([IVX]{1,5})\b/g;
  const ROMAN_AFTER = /\b(Chapter|Part|Section|Unit|Module|Book|Volume|Phase|Stage|Level|Type|Class|Grade|Year|Paper|Appendix|Article|Schedule|Lecture|Topic|Week|Term|World War)\s+([IVXL]{1,6})\b/g;
  const ORDINALS = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth'];

  /* =======================================================
     2. HELPERS
     ======================================================= */
  function romanToNumber(r) {
    const v = { I: 1, V: 5, X: 10, L: 50, C: 100 };
    const s = r.toUpperCase();
    if (!/^(?:L?X{0,3})(?:IX|IV|V?I{0,3})$/.test(s) || !s) return null;
    let total = 0;
    for (let i = 0; i < s.length; i++) {
      const cur = v[s[i]], next = v[s[i + 1]] || 0;
      total += cur < next ? -cur : cur;
    }
    return total || null;
  }

  function signWords(exp) {
    return String(exp).trim()
      .replace(/^\+/, 'plus ').replace(/^[-−]/, 'minus ')
      .replace(/\s*\+\s*/g, ' plus ').replace(/\s*[-−]\s*/g, ' minus ')
      .replace(/\s*\/\s*/g, ' over ').replace(/[()]/g, ' ');
  }

  // "²" -> "squared", "⁻³" -> "to the power minus 3"; base 10 always uses "to the power"
  function powerWords(exp, base) {
    const e = String(exp).trim();
    if (base !== '10') {
      if (e === '2') return ' squared ';
      if (e === '3') return ' cubed ';
    }
    return ' to the power ' + signWords(e) + ' ';
  }

  function spellLetters(token) {
    return token.replace(/[()]/g, ' ').replace(/([A-Za-z])/g, (c) => ' ' + c.toUpperCase() + ' ')
      .replace(/(\d+)/g, ' $1 ').replace(/\s+/g, ' ').trim();
  }

  function sayUnit(num, prefix, unit) {
    if (prefix === 'c' && !['g', 'L', 'l'].includes(unit)) return null;
    if (['C', 'H', 'S', 'T'].includes(unit) && !prefix) return null; // too ambiguous without a prefix
    const names = UNIT_NAMES[unit];
    if (!names) return null;
    const one = num.replace(/,/g, '') === '1';
    const pre = prefix ? PREFIXES[prefix] + (unit === 'Ω' ? '-' : '') : '';
    return `${num} ${pre}${one ? names[0] : names[1]}`;
  }

  function amountWords(num, mult) {
    const m = (mult || '').toLowerCase();
    const word = m === 'k' ? ' thousand' : (m === 'm' || m === 'million') ? ' million'
      : (m === 'b' || m === 'bn' || m === 'billion') ? ' billion' : (m === 'trillion' || m === 'tn') ? ' trillion' : '';
    return num + word;
  }

  /* =======================================================
     3. THE MAIN FUNCTION — runs the steps in order
     ======================================================= */
  function makeSpeakable(input) {
    let t = ' ' + String(input) + ' ';

    /* --- Clean up characters PDFs often produce --- */
    t = t.replace(/[\u00A0\u2007\u202F\u2009\u200A]/g, ' ')         // odd spaces
      .replace(/[\u00AD\u200B\u200C\u200D\uFEFF]/g, '')             // invisible characters
      .replace(/ﬁ/g, 'fi').replace(/ﬂ/g, 'fl').replace(/ﬀ/g, 'ff').replace(/ﬃ/g, 'ffi').replace(/ﬄ/g, 'ffl')
      .replace(/[\u2010\u2011]/g, '-')                               // hyphens
      .replace(/[µ]/g, 'µ');

    /* --- LaTeX that sometimes appears in notes --- */
    t = t.replace(/\\frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, ' $1 over $2 ')
      .replace(/\\sqrt\s*\{([^{}]+)\}/g, ' the square root of $1 ')
      .replace(/\\(alpha|beta|gamma|delta|epsilon|theta|lambda|mu|pi|sigma|phi|omega|rho|tau|eta|psi|chi)\b/g, ' $1 ')
      .replace(/\\(times|cdot)\b/g, ' times ').replace(/\\(leq|le)\b/g, ' is less than or equal to ')
      .replace(/\\(geq|ge)\b/g, ' is greater than or equal to ').replace(/\\(neq|ne)\b/g, ' is not equal to ')
      .replace(/\\pm\b/g, ' plus or minus ').replace(/\\infty\b/g, ' infinity ')
      .replace(/\\(sum|int|lim|sin|cos|tan|log|ln)\b/g, ' $1 ').replace(/\\[a-zA-Z]+/g, ' ');

    /* --- Web links and emails: say them briefly --- */
    t = t.replace(/\bhttps?:\/\/(?:www\.)?([^\s/)]+)[^\s)]*/g, (m, host) => ' a web link to ' + host.replace(/\./g, ' dot ') + ' ')
      .replace(/\bwww\.([^\s/)]+)[^\s)]*/g, (m, host) => ' w w w dot ' + host.replace(/\./g, ' dot ') + ' ')
      .replace(/\b([\w.+-]+)@([\w-]+(?:\.[\w-]+)+)\b/g, (m, u, d) => ` ${u} at ${d.replace(/\./g, ' dot ')} `);

    /* --- Equation numbers and dotted leaders: "……(4.1)" -> "equation 4.1" --- */
    t = t.replace(/\s*(?:\.{3,}|…+|·{3,})\s*\((\d+(?:\.\d+)*[a-z]?)\)/g, ', equation $1. ')
      .replace(/\b[Ee]quation\s*\((\d+(?:\.\d+)*[a-z]?)\)/g, 'equation $1')
      .replace(/\.{4,}|…{2,}|·{4,}/g, ', ');
    if (/[=≈≤≥<>]/.test(t)) t = t.replace(/\s\((\d+\.\d+[a-z]?)\)\s*([.,;]?)\s*$/, ', equation $1$2 ');

    /* --- Dates and academic sessions --- */
    t = t.replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4}|\d{2})\b/g, (m, d, mo, y) =>
      (+mo >= 1 && +mo <= 12 && +d >= 1 && +d <= 31) ? ` ${+d} ${MONTHS[+mo - 1]} ${y.length === 2 ? '20' + y : y} ` : m)
      .replace(/\b((?:19|20)\d{2})\s?\/\s?((?:19|20)\d{2}|\d{2})\b/g, ' $1, $2 ')
      .replace(/\b(on|by|from|to|till|until|before|after|dated?|deadline|of)\s+(\d{1,2})\/(0?[1-9]|1[0-2])\b(?!\/)/gi, (m, w, d, mo) =>
        (+d >= 1 && +d <= 31) ? `${w} ${+d} ${MONTHS[+mo - 1]}` : m)
      .replace(/\b(\d{1,2}(?::\d{2})?)\s?([ap])\.?\s?m\.?(?=\s|$|[,;!?])/gi, (m, time, ap) => ` ${time}\u2060 ${ap.toUpperCase()}\u2060 M `);

    /* --- Titles, degrees and abbreviations --- */
    TITLES.forEach(([re, rep]) => { t = t.replace(re, rep); });
    ABBREVIATIONS.forEach(([re, rep]) => { t = t.replace(re, rep); });
    t = t.replace(/\b([Ee]quation)\s*\((\d+(?:\.\d+)*[a-z]?)\)/g, '$1 $2');

    /* --- Course codes: CSC 201, MTH101 -> "C S C 201" --- */
    t = t.replace(/\b([A-Z]{3,4})\s?(\d{3}[A-Z]?)\b/g, (m, code, num) => code.split('').join(' ') + ' ' + num);

    /* --- Dotted acronyms: U.S.A. -> U S A --- */
    t = t.replace(/\b(?:[A-Z]\.){2,}/g, (m) => ' ' + m.replace(/\./g, ' ') + ' ');

    /* --- Money: ₦5,000  N250,000  #5,000  ₦5m  $20k --- */
    t = t.replace(/(?:₦|#(?=\s?\d)|\bN(?=\d{1,3}(?:,\d{3})+\b|\d{4,}\b))\s?(\d[\d,]*(?:\.\d+)?)\s?(k|m|bn|b|tn|million|billion|trillion)?\b/gi,
      (m, n, mult) => ' ' + amountWords(n, mult) + ' naira ')
      .replace(/\$\s?(\d[\d,]*(?:\.\d+)?)\s?(k|m|bn|b|million|billion)?\b/gi, (m, n, mult) => ' ' + amountWords(n, mult) + ' dollars ')
      .replace(/£\s?(\d[\d,]*(?:\.\d+)?)\s?(k|m|bn|million|billion)?\b/gi, (m, n, mult) => ' ' + amountWords(n, mult) + ' pounds ')
      .replace(/€\s?(\d[\d,]*(?:\.\d+)?)\s?(k|m|bn|million|billion)?\b/gi, (m, n, mult) => ' ' + amountWords(n, mult) + ' euros ');

    /* --- Primes: I′, f'(x), y″, I''' --- */
    t = t.replace(/(\d)\s?°\s?(\d+)\s?[′']\s?(?:(\d+)\s?[″"])?/g, (m, d, mi, se) => `${d} degrees ${mi} minutes${se ? ' ' + se + ' seconds' : ''} `)
      .replace(/(?<![A-Za-z'‘’])([A-Za-z])\s?(?:‴|'''|′′′|’’’)(?![A-Za-z])/g, ' $1 triple prime ')
      .replace(/(?<![A-Za-z'‘’])([A-Za-z])\s?(?:″|''|′′|’’)(?![A-Za-z])/g, ' $1 double prime ')
      .replace(/(?<![A-Za-z'‘’])([A-Za-z])\s?′(?![A-Za-z])/g, ' $1 prime ')
      .replace(/(?<![A-Za-z'‘’])([A-Za-z])['’](?=\s*[+\-−=,;:.)\]×*/]|\s*\(|\s*$|\s+(?:and|is|are|or|of|in)\b)/g, ' $1 prime ')
      .replace(/(\d)\s?′/g, '$1 feet ').replace(/(\d)\s?″/g, '$1 inches ');

    /* --- Calculus --- */
    t = t.replace(/\bd([²2])\s?([a-zA-Z])\s?\/\s?d\s?([a-zA-Z])\s?(?:²|\^2)/g, ' d squared $2 by d $3 squared ')
      .replace(/\bd\s?([a-zA-Z])\s?\/\s?d\s?([a-zA-Z])\b/g, ' d $1 by d $2 ')
      .replace(/\bd\s?\/\s?d\s?([a-zA-Z])\b/g, ' d by d $1 ')
      .replace(/∂\s?([a-zA-Z])\s?\/\s?∂\s?([a-zA-Z])/g, ' partial $1 by partial $2 ')
      .replace(/\blim\s*_?\s*\{?\(?\s*([a-zA-Z])\s*(?:→|->|⟶)\s*([+-−]?\s?(?:∞|\w+))\s*\)?\}?/g, ' the limit as $1 tends to $2, of ')
      .replace(/\b([a-z])\s*(?:→|->|⟶)\s*([+-−]?\s?(?:∞|\d+))/g, ' $1 tends to $2 ')
      .replace(/([∑∏∫])\s*_\s*\{?\s*([^{}^\s]+?)\s*\}?\s*\^\s*\{?\s*([^{}\s]+?)\s*\}?(?=\s|\()/g, (m, op, lo, hi) =>
        ` ${op === '∑' ? 'the sum' : op === '∏' ? 'the product' : 'the integral'} from ${lo.replace(/=/, ' equals ')} to ${hi} of `);
    if (/∫|integral/.test(t)) t = t.replace(/\bd([a-zθ])\b/g, ' d $1 ');

    /* --- Functions: sin, log, f(x) --- */
    t = t.replace(/\b(sin|cos|tan|sec|cosec|csc|cot)\s?(?:⁻¹|\^\s?\(?-1\)?)/g, (m, f) => ` ${FUNCTIONS[f]} inverse `)
      .replace(/\blog\s?([₀-₉]+)/g, (m, b) => ' log base ' + [...b].map((c) => SUB[c]).join('') + ' of ')
      .replace(/\blog_\{?(\w+)\}?/g, ' log base $1 of ')
      .replace(/\b(arcsin|arccos|arctan|sinh|cosh|tanh|cosec|sin|cos|tan|sec|csc|cot|log|ln|exp|det)(?=[xyzt](?![a-z])|(?![a-z]))(?=\s*[\(\dA-Za-zα-ωΑ-Ω²³⁻]|\s*$)/g,
        (m, f, off, str) => {
          const next = str.slice(off + m.length).trimStart();
          if (/^[a-z]{2,}/.test(next) && !/^(?:x|y|z|t|θ)\b/.test(next)) return m; // ordinary word after it
          return ' ' + FUNCTIONS[f] + ' ';
        })
      .replace(/\b([fghFGHpqyuv])((?:\s(?:prime|double prime|triple prime))?)\s*\(\s*([^()]{1,15}?)\s*\)/g, (m, f, pr, arg) =>
        (/^[a-z]{3,}/i.test(arg) ? m : ` ${f}${pr} of ${arg} `))
      .replace(/\|\s*([^|]{1,20}?)\s*\|/g, ' the absolute value of $1 ')
      .replace(/(?<![A-Za-z])([a-zA-Z]|\d+|\))!(?![=])/g, '$1 factorial ');

    /* --- Chemistry: states, charges, formulas --- */
    t = t.replace(/([A-Za-z0-9₀-₉)\]])\s?\((aq|s|l|g)\)/g, (m, p, s) => p + ' ' + { aq: 'aqueous', s: 'solid', l: 'liquid', g: 'gas' }[s] + ' ')
      .replace(new RegExp(`([A-Z][a-z]?[${SUB_CHARS}]*|\\))([¹²³⁴]?)([⁺⁻])(?![${SUP_CHARS}])`, 'g'), (m, el, n, sign) =>
        ' ' + (el === ')' ? '' : spellLetters(el.replace(new RegExp(`[${SUB_CHARS}]`, 'g'), (c) => SUB[c]))) + (n ? ' ' + SUP[n] : '') + (sign === '⁺' ? ' plus ' : ' minus '))
      .replace(/\b([A-Z][a-z]?)(\d?)([+-])(?=\s|$|[,.;)])/g, (m, el, n, sign) => ' ' + spellLetters(el) + (n ? ' ' + n : '') + (sign === '+' ? ' plus ' : ' minus '))
      .replace(/(\d)\s+M\s+(?=[A-Z][a-z]?)/g, '$1 molar ');

    // Formulas such as NaCl, H2SO4, KMnO4, Ca(OH)2 -> spelled out
    t = t.replace(/(?<![A-Za-z])((?:[A-Z][a-z]?\d*|\((?:[A-Z][a-z]?\d*)+\)\d*){2,})(?![A-Za-z])/g, (m) => {
      if (ACRONYMS[m] || m.length > 16) return m;
      if (!/[a-z\d]/.test(m)) return m;            // all capitals: leave for the acronym rules
      if (/^[A-Z][a-z]{2,}/.test(m)) return m;     // an ordinary capitalised word
      const parts = m.replace(/[()]/g, '').match(/[A-Z][a-z]?/g) || [];
      if (!parts.every((p) => ELEMENTS.has(p))) return m; // not real elements (e.g. NGOs, PDFs)
      return ' ' + spellLetters(m) + ' ';
    });

    /* --- Science units --- */
    // Speeds and other "per" units: 20 m/s, 9.8 m/s², 72 km/h, 1.2 g/cm³
    t = t.replace(/(?<=\d\s?)(km|cm|mm|m|kg|g|mg|mol|J|kJ|N|W|L|mL|ml|C|V|A)\s?\/\s?(km|cm|mm|dm|m|kg|g|mol|L|mL|s|h|hr|min|K)(²|³|\^2|\^3)?(?![A-Za-z0-9])/g,
      (m, a, b, pow) => {
        const top = SINGULAR[a] ? plural(SINGULAR[a]) : a;
        const p = pow ? pow.replace('^', '') : '';
        const isLen = !!LENGTHS[b];
        const bottom = p && isLen ? `${p === '2' || p === '²' ? 'square' : 'cubic'} ${SINGULAR[b]}`
          : SINGULAR[b] + (p ? (p === '2' || p === '²' ? ' squared' : ' cubed') : '');
        return ` ${top} per ${bottom} `;
      })
      .replace(/\bms\s?(?:⁻¹|\^-1)/g, ' metres per second ')
      .replace(/(?<![A-Za-z])(km|cm|mm|dm|µm|μm|nm|m|s|min|hr|h|mol|K|kg|g|L|l|J|N|W|V|A|C|Pa)\s?(?:⁻([¹²³])|\^\s?\(?[-−]([123])\)?)(?![\d⁰-⁹])/g,
        (m, u, sup, ascii) => {
          const p = sup ? SUP[sup] : ascii;
          const name = SINGULAR[u] || u;
          if (p === '1') return ` per ${name} `;
          if (LENGTHS[u]) return ` per ${p === '2' ? 'square' : 'cubic'} ${name} `;
          return ` per ${name} ${p === '2' ? 'squared' : 'cubed'} `;
        })
      .replace(/(\d)\s?(km|cm|mm|dm|µm|μm|nm|m)(²|³|\^2|\^3)(?![A-Za-z0-9])/g, (m, n, u, p) =>
        `${n} ${/2|²/.test(p) ? 'square' : 'cubic'} ${plural(LENGTHS[u])} `)
      .replace(/\b(in|of|per)\s+(km|cm|mm|dm|m)(²|³)(?![A-Za-z0-9])/g, (m, w, u, p) =>
        `${w} ${p === '²' ? 'square' : 'cubic'} ${plural(LENGTHS[u])} `)
      .replace(/°\s?C\b/g, ' degrees Celsius ').replace(/°\s?F\b/g, ' degrees Fahrenheit ')
      .replace(/(\d)\s?°(?!\s?[CF]\b)/g, '$1 degrees ').replace(/(\d)\s?∘/g, '$1 degrees ')
      .replace(/(\d)\s?%/g, '$1 percent ');

    // Numbers with units: 10 V, 5 kΩ, 20 mA, 50 Hz, 2.2 µF, 250 g
    t = t.replace(/(\d(?:[\d,]*\.?\d*)?)\s?(G|M|k|c|m|µ|μ|u|n|p)?(Hz|Pa|Wb|Wh|Ah|eV|mol|V|A|Ω|W|F|J|N|T|C|H|S|g|L|l)(?![A-Za-z0-9])/g,
      (m, num, prefix, unit) => {
        const spaced = /\s/.test(m.slice(num.length, num.length + 1));
        if (!prefix && !spaced && !['V', 'Ω', 'W', 'Hz', 'mol', 'Pa', 'eV', 'Wh'].includes(unit)) return m;
        const said = sayUnit(num, prefix, unit);
        return said ? ' ' + said + ' ' : m;
      })
      .replace(/(\d(?:[\d,]*\.?\d*)?)\s?(km|cm|mm|dm|µm|μm|nm)(?![A-Za-z0-9²³])/g, (m, n, u) => `${n} ${n === '1' ? LENGTHS[u] : plural(LENGTHS[u])} `)
      .replace(/(\d(?:[\d,]*\.?\d*)?)\s(m)(?![A-Za-z0-9²³/])/g, (m, n) => `${n} ${n === '1' ? 'metre' : 'metres'} `)
      .replace(/(\d(?:[\d,]*\.?\d*)?)\s?(kg|mg|µg)(?![A-Za-z0-9])/g, (m, n, u) => `${n} ${{ kg: 'kilograms', mg: 'milligrams', 'µg': 'micrograms' }[u]} `)
      .replace(/(\d(?:[\d,]*\.?\d*)?)\s?(mL|ml|dL|cL)(?![A-Za-z0-9])/g, (m, n, u) => `${n} ${{ mL: 'millilitres', ml: 'millilitres', dL: 'decilitres', cL: 'centilitres' }[u]} `)
      .replace(/(\d)\s+(rad|rpm|atm|ppm|psi|mmHg|dB|kWh|mAh|kcal|cal|s|ms|µs|ns|K|bar|ha|yrs?|mo|wk|Å)(?![A-Za-z0-9])/g, (m, n, u) => `${n} ${SIMPLE_UNITS[u]} `)
      .replace(/(\d)(mmHg|dB|kWh|mAh|rpm|ppm)(?![A-Za-z0-9])/g, (m, n, u) => `${n} ${SIMPLE_UNITS[u]} `)
      .replace(/(^|[\s(,;:])(G|M|k|m|µ|μ|n|p)(V|A|Ω|W|Hz|F)(?![A-Za-z0-9])/g, (m, before, prefix, unit) =>
        `${before}${PREFIXES[prefix]}${unit === 'Ω' ? '-' : ''}${UNIT_NAMES[unit][1]}`);

    /* --- Scientific notation: 1.5e-3, 3 × 10⁸ --- */
    t = t.replace(/(\d(?:\.\d+)?)[eE]([+-−]?\d+)\b/g, (m, n, e) => `${n} times 10 to the power ${signWords(e)} `);

    /* --- Powers and footnotes (superscripts) --- */
    t = t.replace(/\)\s*\^\s*\{?\(?([-−+]?[\w.]+)\)?\}?/g, (m, e) => '), all' + powerWords(e, null))
      .replace(new RegExp(`\\)\\s*([${SUP_CHARS}]+)`, 'g'), (m, s) => '), all' + powerWords([...s].map((c) => SUP[c]).join(''), null));
    t = t.replace(new RegExp(`([${SUP_CHARS}]+)`, 'g'), (m, s, off, str) => {
      const before = str.slice(Math.max(0, off - 12), off);
      const exp = [...s].map((c) => SUP[c]).join('');
      // A footnote number after a word or punctuation, e.g. "students¹" or "end.²"
      if (/^\d+$/.test(exp) && (/[A-Za-z]{3,}$/.test(before) || /[.,;:”"]$/.test(before))) return ' ';
      const base = (before.match(/(\d+(?:\.\d+)?)\s*$/) || [])[1] || null;
      return powerWords(exp, base);
    });
    t = t.replace(/\^\s*\{([^{}]{1,20})\}/g, (m, e, off, str) => powerWords(e, (str.slice(Math.max(0, off - 6), off).match(/(\d+)\s*$/) || [])[1]))
      .replace(/\^\s*\(([^()]{1,20})\)/g, (m, e, off, str) => powerWords(e, (str.slice(Math.max(0, off - 6), off).match(/(\d+)\s*$/) || [])[1]))
      .replace(/\^\s*([-−+]?[\w.]+)/g, (m, e, off, str) => powerWords(e, (str.slice(Math.max(0, off - 6), off).match(/(\d+)\s*$/) || [])[1]));

    /* --- Subscripts: I₁ -> "I 1", x_{n+1} -> "x sub n plus 1" --- */
    t = t.replace(new RegExp(`[${SUB_CHARS}]+`, 'g'), (m) => ' ' + signWords([...m].map((c) => SUB[c]).join('')) + ' ')
      .replace(/_\s*\{([^{}]{1,20})\}/g, (m, s) => ' sub ' + signWords(s) + ' ')
      .replace(/(?<=[A-Za-z])_(\w{1,4})/g, ' $1 ');

    /* --- Roman numerals --- */
    t = t.replace(ORDINAL_NAMES, (m, name, r) => { const n = romanToNumber(r); return n ? `${name} the ${ORDINALS[n] || n}` : m; })
      .replace(ROMAN_AFTER, (m, word, r) => { const n = romanToNumber(r); return n ? `${word} ${n}` : m; })
      .replace(/\(\s*([ivx]{1,5}|[IVX]{1,5})\s*\)/g, (m, r) => { const n = romanToNumber(r); return n ? `(${n})` : m; })
      .replace(/(^|\s)([ivx]{1,4})[.)](?=\s)/g, (m, sp, r) => { const n = romanToNumber(r); return n ? `${sp}${n}.` : m; });

    /* --- Acronyms --- */
    const letters = t.replace(/[^A-Za-z]/g, '');
    const isHeading = letters.length > 3 && letters.replace(/[^A-Z]/g, '').length / letters.length >= 0.6;
    t = t.replace(/\b[A-Za-z]{2,12}\b/g, (w) => {
      if (isHeading && CAPS_WORDS.has(w)) return w;
      if (ACRONYMS[w]) return ACRONYMS[w];
      const single = w.slice(0, -1);
      if (w.endsWith('s') && single.length > 1 && ACRONYMS[single]) return ACRONYMS[single] + 's';
      return w;
    });
    if (!isHeading) {
      t = t.replace(/\b([A-Z]{2,7})(s?)\b/g, (m, word, pl) => {
        if (CAPS_WORDS.has(word)) return m;
        const roman = romanToNumber(word);
        if (roman && /^[IVX]+$/.test(word)) return String(roman);
        if (word.length <= 4 || !/[AEIOUY]/.test(word)) return word.split('').join(' ') + (pl ? 's' : '');
        return m;
      });
    }

    /* --- Greek letters and all other symbols --- */
    t = t.replace(/[\u0370-\u03FF]/g, (c) => (GREEK[c] ? ' ' + GREEK[c] + ' ' : c));
    t = t.replace(/[^\w\s.,;:!?'"()[\]{}\/\\<>=+\-*^_%$€£₦°]/g, (c) => (SYMBOLS[c] !== undefined ? SYMBOLS[c] : c));

    /* --- Keyboard maths: =, +, -, *, /, <, > --- */
    t = t.replace(/(\S)\s*>=\s*(\S)/g, '$1 is greater than or equal to $2')
      .replace(/(\S)\s*<=\s*(\S)/g, '$1 is less than or equal to $2')
      .replace(/(\S)\s*(?:!=|=\/=|<>)\s*(\S)/g, '$1 is not equal to $2')
      .replace(/(\S)\s*:=\s*(\S)/g, '$1 is defined as $2')
      .replace(/(\S)\s*==?\s*(\S)/g, '$1 equals $2')
      .replace(/(\w|\))\s+>\s+(\w|\()/g, '$1 is greater than $2')
      .replace(/(\w|\))\s+<\s+(\w|\()/g, '$1 is less than $2')
      .replace(/([\w)])\s*\+\s*([\w(])/g, '$1 plus $2')
      .replace(/(?<![A-Za-z])([A-Za-z0-9)]|\d+)\s+-\s+([A-Za-z0-9(])(?![A-Za-z])/g, '$1 minus $2')
      .replace(/(\d)\s+-\s+(\d)/g, '$1 minus $2')
      .replace(/(\(\s*)-\s*(\w)/g, '$1minus $2')
      .replace(/(\s)-(\d)/g, '$1minus $2')
      .replace(/([\w)])\s*\*\s*([\w(])/g, '$1 times $2')
      .replace(/(\d)\s+[xX×]\s+(\d)/g, '$1 times $2')
      .replace(/\b1\s?\/\s?2\b/g, ' one half ').replace(/\b1\s?\/\s?4\b/g, ' one quarter ').replace(/\b3\s?\/\s?4\b/g, ' three quarters ')
      .replace(/\b(\d{1,3}(?:\.\d+)?)\s?\/\s?(\d{1,3}(?:\.\d+)?)\b/g, '$1 over $2')
      .replace(/\b([A-Za-z0-9]{1,2})\s?\/\s?([A-Za-z0-9]{1,2})\b/g, '$1 over $2')
      .replace(/(\))\s?\/\s?(\()/g, '$1 over $2')
      .replace(/(\d)\s?[–-]\s?(\d)/g, (m, a, b, off, str) => (/\d{4}$/.test(str.slice(0, off + 1)) ? m : `${a} to ${b}`))
      .replace(/(\d)\s+:\s+(\d)/g, '$1 to $2')
      .replace(/[{}[\]]/g, ' ');

    /* --- Tidy up --- */
    return t.replace(/\u2060/g, '').replace(/\s+/g, ' ')
      .replace(/\s+([,.;:!?)])/g, '$1')
      .replace(/\(\s+/g, '(')
      .replace(/,\s*,+/g, ',')
      .replace(/^[\s,]+/, '')
      .trim();
  }

  /* --- Is this sentence maths-heavy? (used to ask the AI for a better reading) --- */
  const MATHY = new RegExp(
    `[=^_′″‴∑∏∫√∛≤≥≠≈±∓×÷→⇒⇔⇌∂∆∇∞∈∉⊂⊆∪∩∀∃∝∴∵${SUP_CHARS}${SUB_CHARS}]` +
    '|\\b[a-zA-Z]\\s*[+\\-−*/]\\s*[a-zA-Z0-9(]' +
    '|\\(\\d+\\.\\d+\\)' +
    '|\\b(?:sin|cos|tan|log|ln|lim|dx|dy|dt|exp)\\b' +
    "|(?<![A-Za-z])[A-Za-z]['’]{1,3}(?=\\s|$|[+=,)])"
  );
  const isMathy = (s) => MATHY.test(s);

  if (typeof window !== 'undefined') {
    window.makeSpeakable = makeSpeakable;
    window.isMathySentence = isMathy;
  }
  if (typeof module !== 'undefined') module.exports = { makeSpeakable, isMathy };
})();

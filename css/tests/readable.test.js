/* Test how AccessLearn reads lecture-note text aloud.
   Run in the VS Code terminal:   node tests/readable.test.js
   Each test: [what is written, words the voice MUST say, words it must NOT say] */
const { makeSpeakable } = require('../js/readable.js');

const tests = [
  // --- The examples that started this
  ["For a branch current I: I = I′ + I″ + I‴ ……(4.1)", ['I equals I prime plus I double prime plus I triple prime', 'equation 4.1'], ['……']],
  ["I = I' + I'' + I''' ......(4.1)", ['I prime plus I double prime plus I triple prime', 'equation 4.1']],
  ["where I′, I″ and I‴ are the currents due to the 10 V, 9 V and 6 V sources", ['I prime, I double prime and I triple prime', '10 volts, 9 volts and 6 volts']],
  ['Power supplies (10 V, 6 V and 9 V DC sources) • Resistors (5 kΩ)', ['10 volts', 'D C sources', '5 kilo-ohms']],
  ['Connecting wires 10.0 V + − mA 5', ['10.0 volts', 'milliamperes']],
  // --- Electricity
  ['Current I = 20 mA through a 4.7 kΩ resistor; R = 220Ω and 1 Ω.', ['20 milliamperes', '4.7 kilo-ohms', '220 ohms', '1 ohm']],
  ['A 2.2 µF capacitor at 50 Hz, a 100 W bulb, 1 A fuse, 3 kV line, 12V battery.', ['2.2 microfarads', '50 hertz', '100 watts', '1 ampere', '3 kilovolts', '12 volts']],
  ['By KVL, ΣV = 0 and by KCL ΣI = 0.', ['K V L', 'sigma V equals 0', 'K C L']],
  // --- Algebra
  ['If x² ≥ 4, then x ≥ 2 or x ≤ −2.', ['x squared is greater than or equal to 4', 'x is less than or equal to minus 2']],
  ['(a + b)² = a² + 2ab + b²', ['all squared', 'a squared plus 2ab plus b squared']],
  ['x^2 + 3x - 4 = 0', ['x squared plus 3x minus 4 equals 0']],
  ['y = x^(n+1) and z = e^{-x}', ['to the power n plus 1', 'to the power minus x']],
  ['|x − 3| < 5', ['the absolute value of x minus 3', 'is less than 5']],
  ['5! = 120 and n! grows fast', ['5 factorial equals 120', 'n factorial']],
  ['a/b + 1/2 = 3/4', ['a over b', 'one half', 'three quarters']],
  // --- Calculus and functions
  ['dy/dx = 2x and d²y/dx² = 2', ['d y by d x equals 2x', 'd squared y by d x squared']],
  ['f(x) = sin²θ + cos θ', ['f of x', 'sine squared theta', 'cos theta']],
  ["f'(x) = 3x² and f''(x) = 6x", ['f prime of x', 'f double prime of x', '3x squared']],
  ['lim x→0 sin x / x = 1', ['the limit as x tends to 0']],
  ['log₁₀ 100 = 2 and ln e = 1', ['log base 10 of', 'natural log']],
  ['sin⁻¹(0.5) = 30°', ['sine inverse', '30 degrees']],
  ['∫ x dx = x²/2 + C', ['the integral of x d x']],
  ['∂f/∂x = 2x', ['partial f by partial x']],
  ['∑_{i=1}^{n} x_i', ['the sum from i equals 1 to n of']],
  // --- Science and units
  ['Water is H₂O and boils at 100°C; CO₂ + H₂O → H₂CO₃', ['H 2 O', '100 degrees Celsius', 'C O 2 plus H 2 O gives H 2 C O 3']],
  ['NaCl(aq) + AgNO3(aq) → AgCl(s) + NaNO3(aq)', ['N A C L aqueous', 'A G C L solid']],
  ['N₂ + 3H₂ ⇌ 2NH₃', ['is in equilibrium with']],
  ['Ca²⁺ and SO₄²⁻ ions; Na+ and Cl- ions', ['C A 2 plus', '2 minus', 'N A plus', 'C L minus']],
  ['Use 0.1 M HCl and 25 mL of 2 mol dm⁻³ H2SO4.', ['0.1 molar', '25 millilitres', 'moles per cubic decimetre', 'H 2 S O 4']],
  ['g = 9.8 m/s², v = 20 m s⁻¹, speed 72 km/h, density 1.2 g/cm³', ['metres per second squared', 'per second', 'kilometres per hour', 'grams per cubic centimetre']],
  ['Area 25 m², volume 3 cm³, 5 kg, 250 g, 2 L, 10 km, 300 K, 101 kPa', ['25 square metres', '3 cubic centimetres', '5 kilograms', '250 grams', '2 litres', '10 kilometres', '300 kelvin', '101 kilopascals']],
  ['c = 3 × 10⁸ m/s and e = 1.6 × 10⁻¹⁹ C; k = 1.38e-23', ['3 times 10 to the power 8', '10 to the power minus 19', '1.38 times 10 to the power minus 23']],
  ['λ = 500 nm, ΔT = 5 °C, efficiency η = 80%', ['lambda equals 500 nanometres', 'change in T', '5 degrees Celsius', 'eta equals 80 percent']],
  ['The pH of blood is 7.4 and DNA codes for mRNA.', ['P H', '7.4', 'D N A', 'M R N A']],
  // --- Footnotes vs powers
  ['Most students¹ said the exam was hard.²', ['Most students said'], ['to the power']],
  // --- Nigerian education
  ['Dr. Okafor said your CGPA must be above 3.5 for NYSC.', ['Doctor Okafor', 'C G P A', '3.5', 'N Y S C']],
  ['Register for CSC 201 and GST111 before the JAMB and WAEC results.', ['C S C 201', 'G S T 111', 'Jamb', 'Wayek']],
  ['Prof. Adeyemi (UNILAG) and Engr. Bello et al. studied this.', ['Professor Adeyemi', 'Unilag', 'Engineer Bello and others']],
  ['She has a B.Sc. from FUTA, an M.Sc. from OAU and a Ph.D. from UI.', ['B S C', 'Futa', 'M S C', 'O A U', 'P H D', 'U I']],
  ['The 2019/2020 session resumed on 15/01/2020.', ['2019, 2020 session', '15 January 2020'], ['over']],
  ['School fees are ₦250,000 or N150,000; the grant is ₦5m and $20k.', ['250,000 naira', '150,000 naira', '5 million naira', '20 thousand dollars']],
  ['Read Chapter IV, Part II and answer questions (i), (ii) and (iii).', ['Chapter 4', 'Part 2', '(1)', '(2)', '(3)']],
  ['See Fig. 3, Eq. (2.5), Table 4 and pp. 23–45, e.g. the NGOs, i.e. PDFs.', ['Figure 3', 'Equation 2.5', 'pages 23 to 45', 'for example', 'N G Os', 'that is', 'P D Fs']],
  ['Visit https://www.unilag.edu.ng or email admin@unilag.edu.ng', ['a web link to unilag dot edu dot ng', 'admin at unilag dot edu dot ng']],
  ['The ﬁrst ﬂoor of the oﬃce', ['first floor', 'office']],
  ['Submit by Friday, 3 p.m. or 10:30am. The test is on 12/03.', ['3 P M', '10:30 A M', 'on 12 March'], ['over']],
  ['The man ran 5 m, I am in Room 5 and he is 5 am-ready.', ['5 metres', 'I am in Room 5']],
  // --- Things that must NOT change
  ['INTRODUCTION TO THE CELL', ['INTRODUCTION TO THE CELL']],
  ["WHO IS A GOOD STUDENT", ['WHO IS A GOOD STUDENT']],
  ["The student's book and the lecturers' notes.", ["student's book", "lecturers' notes"], ['prime']],
  ['Grade 3A students in Room 10A got an A+ and a B-.', ['Grade 3A', 'Room 10A', 'A plus', 'B minus']],
  ['The well-known 2019-2020 session.', ['well-known', '2019-2020']],
  ['Ammeters (A1, A2, A3) measure current.', ['A1, A2, A3']],
  ['A sin is wrong; take a log of wood.', ['A sin is wrong', 'a log of wood']],
  ['Photosynthesis is the process by which green plants use sunlight to make food.', ['Photosynthesis is the process by which green plants use sunlight to make food.']],
  ["I can't believe it's already December; we'll write exams soon.", ["I can't believe it's already December; we'll write exams soon."]],
  ['Table 3 shows results for groups A, B and C. Group A scored highest.', ['groups A, B and C. Group A scored highest.']],
];

let pass = 0;
const fails = [];
for (const [input, must = [], mustNot = []] of tests) {
  const out = makeSpeakable(input);
  const missing = must.filter((m) => !out.includes(m));
  const wrong = mustNot.filter((m) => out.includes(m));
  if (missing.length || wrong.length) fails.push({ input, out, missing, wrong });
  else pass++;
}
fails.forEach((f) => {
  console.log('\n✗ ' + f.input + '\n  said:    ' + f.out);
  if (f.missing.length) console.log('  missing: ' + f.missing.join(' | '));
  if (f.wrong.length) console.log('  should not say: ' + f.wrong.join(' | '));
});
console.log(`\n${pass} of ${tests.length} tests passed.`);
process.exitCode = fails.length ? 1 : 0;

import type { BookInput } from '@/features/shelf/schema'

/**
 * The Shelf until P7 (D35). Seed list from the owner (buildPlan §8.10, 2026-12-21).
 * Notes and "why" lines are left for the owner to write in their own words.
 */
export const books: BookInput[] = [
  {
    slug: 'business-sutra',
    title: 'Business Sutra',
    author: 'Devdutt Pattanaik',
    cover: { query: 'Business sutra', author: 'Pattanaik' },
    published: '2013',
    about:
      'Devdutt Pattanaik reads business through Indian mythology. He argues that Indian stories carry a way of thinking about work, wealth and people that differs from the goal-driven Western model, and he explains it with myths, symbols and his own diagrams.',
    aboutAuthor:
      'Devdutt Pattanaik writes and speaks on Indian mythology and how it applies to modern life. He trained as a doctor before turning to mythology full time.',
    pages: 456,
    subject: 'business',
    status: 'reading',
    order: 1
  },
  {
    slug: 'the-hard-thing-about-hard-things',
    title: 'The Hard Thing About Hard Things',
    author: 'Ben Horowitz',
    published: '2014',
    about:
      'A book about running a company when nothing is going to plan: layoffs, firing friends, raising money with weeks of cash left. Ben Horowitz draws on the near-collapse and turnaround of Loudcloud and Opsware.',
    aboutAuthor:
      'Ben Horowitz co-founded Loudcloud, which became Opsware and was sold to HP in 2007. He later co-founded the venture capital firm Andreessen Horowitz.',
    pages: 304,
    subject: 'business',
    status: 'finished',
    handToStranger: {},
    order: 2
  },
  {
    slug: 'build-dont-talk',
    title: 'Build, Don’t Talk',
    author: 'Raj Shamani',
    published: '2023',
    about:
      'Practical lessons on money, careers, communication and confidence, written as the things school never covered. Short chapters, each ending with something to do.',
    aboutAuthor:
      'Raj Shamani is an entrepreneur and content creator from Indore, and the host of the Figuring Out podcast.',
    pages: 224,
    subject: 'business',
    status: 'finished',
    marks: ['favourite'],
    order: 3
  },
  {
    slug: 'the-rudest-book-ever',
    title: 'The Rudest Book Ever',
    author: 'Shwetabh Gangwar',
    published: '2019',
    about:
      "Blunt self-help about thinking for yourself: how expectations, ego and other people's opinions shape your choices, and how to stop letting them.",
    aboutAuthor:
      'Shwetabh Gangwar is an Indian writer and YouTuber known for direct talks on psychology and self-improvement.',
    pages: 232,
    subject: 'mind',
    status: 'finished',
    marks: ['reread'],
    handToStranger: {},
    order: 4
  },
  {
    slug: 'mindset',
    title: 'Mindset',
    author: 'Carol S. Dweck',
    published: '2006',
    about:
      "Carol Dweck's research on two beliefs about ability. A fixed mindset treats talent as set; a growth mindset treats it as something built through effort and practice. The book follows how each plays out in school, work, sport and relationships.",
    aboutAuthor:
      'Carol S. Dweck is a psychologist at Stanford University whose work focuses on motivation and how people learn.',
    pages: 288,
    subject: 'mind',
    status: 'finished',
    marks: ['reread'],
    order: 5
  },
  {
    slug: 'the-art-of-war',
    title: 'The Art of War',
    author: 'Sun Tzu',
    published: '5th century BCE',
    about:
      'An ancient Chinese text on military strategy in thirteen short chapters: planning, terrain, deception, and knowing both yourself and your opponent. Today it is read as much for business and competition as for war.',
    aboutAuthor:
      'Sun Tzu is traditionally named as a Chinese general and strategist of the 6th or 5th century BCE. Little about his life is certain.',
    pages: 112,
    subject: 'mind',
    status: 'finished',
    marks: ['reread'],
    order: 6
  },
  {
    slug: 'harry-potter-philosophers-stone',
    title: 'Harry Potter and the Philosopher’s Stone',
    spineTitle: 'Philosopher’s Stone',
    author: 'J. K. Rowling',
    published: '1997',
    about:
      'On his eleventh birthday Harry Potter learns he is a wizard and leaves the Dursleys for Hogwarts. With Ron and Hermione he uncovers what is being guarded inside the school.',
    aboutAuthor:
      'J. K. Rowling is a British author. The first Harry Potter book was published by Bloomsbury in 1997.',
    subject: 'fiction',
    series: { name: 'Harry Potter', number: 1 },
    pages: 223,
    status: 'finished',
    marks: ['reread'],
    order: 7
  },
  {
    slug: 'harry-potter-chamber-of-secrets',
    title: 'Harry Potter and the Chamber of Secrets',
    spineTitle: 'Chamber of Secrets',
    author: 'J. K. Rowling',
    published: '1998',
    about:
      "Harry's second year. Students are being found petrified, a message on the wall says the Chamber of Secrets has been opened, and an old diary holds part of the answer.",
    aboutAuthor:
      'J. K. Rowling is a British author. The first Harry Potter book was published by Bloomsbury in 1997.',
    subject: 'fiction',
    series: { name: 'Harry Potter', number: 2 },
    pages: 251,
    status: 'finished',
    marks: ['reread'],
    order: 8
  },
  {
    slug: 'harry-potter-prisoner-of-azkaban',
    title: 'Harry Potter and the Prisoner of Azkaban',
    spineTitle: 'Prisoner of Azkaban',
    author: 'J. K. Rowling',
    published: '1999',
    about:
      "Sirius Black has escaped from Azkaban and is believed to be after Harry. Dementors guard the school, a new teacher arrives, and the story of Harry's parents turns out to be more complicated than he was told.",
    aboutAuthor:
      'J. K. Rowling is a British author. The first Harry Potter book was published by Bloomsbury in 1997.',
    subject: 'fiction',
    series: { name: 'Harry Potter', number: 3 },
    pages: 317,
    status: 'finished',
    marks: ['reread'],
    order: 9
  },
  {
    slug: 'harry-potter-goblet-of-fire',
    title: 'Harry Potter and the Goblet of Fire',
    spineTitle: 'Goblet of Fire',
    author: 'J. K. Rowling',
    cover: { isbn: '0747550999' },
    published: '2000',
    about:
      "Hogwarts hosts the Triwizard Tournament and the Goblet of Fire picks Harry as a fourth champion, though he never entered. The final task ends with Voldemort's return.",
    aboutAuthor:
      'J. K. Rowling is a British author. The first Harry Potter book was published by Bloomsbury in 1997.',
    subject: 'fiction',
    series: { name: 'Harry Potter', number: 4 },
    pages: 636,
    status: 'finished',
    marks: ['reread'],
    order: 10
  },
  {
    slug: 'harry-potter-order-of-the-phoenix',
    title: 'Harry Potter and the Order of the Phoenix',
    spineTitle: 'Order of the Phoenix',
    author: 'J. K. Rowling',
    published: '2003',
    about:
      "The Ministry of Magic refuses to believe Voldemort is back. Umbridge takes over Hogwarts, the students start Dumbledore's Army, and the year ends in a battle at the Ministry.",
    aboutAuthor:
      'J. K. Rowling is a British author. The first Harry Potter book was published by Bloomsbury in 1997.',
    subject: 'fiction',
    series: { name: 'Harry Potter', number: 5 },
    pages: 766,
    status: 'finished',
    marks: ['reread'],
    order: 11
  },
  {
    slug: 'harry-potter-half-blood-prince',
    title: 'Harry Potter and the Half-Blood Prince',
    spineTitle: 'Half-Blood Prince',
    author: 'J. K. Rowling',
    published: '2005',
    about:
      "Through memories in the Pensieve, Dumbledore shows Harry Voldemort's past and the secret of his Horcruxes. Harry finds an old potions book that once belonged to the Half-Blood Prince.",
    aboutAuthor:
      'J. K. Rowling is a British author. The first Harry Potter book was published by Bloomsbury in 1997.',
    subject: 'fiction',
    series: { name: 'Harry Potter', number: 6 },
    pages: 607,
    status: 'finished',
    marks: ['reread'],
    order: 12
  },
  {
    slug: 'harry-potter-deathly-hallows',
    title: 'Harry Potter and the Deathly Hallows',
    spineTitle: 'Deathly Hallows',
    author: 'J. K. Rowling',
    published: '2007',
    about:
      "Harry, Ron and Hermione leave school to hunt Voldemort's remaining Horcruxes. The series ends with the Battle of Hogwarts.",
    aboutAuthor:
      'J. K. Rowling is a British author. The first Harry Potter book was published by Bloomsbury in 1997.',
    subject: 'fiction',
    series: { name: 'Harry Potter', number: 7 },
    pages: 607,
    status: 'finished',
    marks: ['reread'],
    order: 13
  },
  {
    slug: 'feynman-lectures',
    title: 'The Feynman Lectures on Physics',
    author: 'Richard P. Feynman',
    published: '1963',
    about:
      'Three volumes based on the introductory physics lectures Richard Feynman gave at Caltech from 1961 to 1963: mechanics, radiation and heat; electromagnetism and matter; and quantum mechanics. Known for explaining from first principles.',
    aboutAuthor:
      'Richard P. Feynman was an American physicist who shared the 1965 Nobel Prize in Physics for work on quantum electrodynamics.',
    pages: 1552,
    subject: 'physics',
    status: 'finished',
    order: 14
  },
  {
    slug: 'irodov',
    title: 'Problems in General Physics',
    author: 'I. E. Irodov',
    published: '1979',
    about:
      'Close to 1,900 problems across general physics, from mechanics and thermodynamics to optics, atomic and nuclear physics, with answers at the back. In India it is a standard for serious JEE preparation.',
    aboutAuthor:
      'Igor Irodov was a Soviet physicist who taught at the Moscow Engineering Physics Institute and wrote several problem books published by Mir.',
    pages: 386,
    subject: 'physics',
    status: 'finished',
    marks: ['solved'],
    order: 15
  },
  {
    slug: 'krotov',
    title: 'Aptitude Test Problems in Physics',
    author: 'S. S. Krotov',
    cover: { query: 'Aptitude test problems in physics', author: 'Krotov' },
    about:
      'Olympiad-style physics problems compiled from Soviet competitions, grouped by topic, with full solutions. Short to state and hard to crack.',
    aboutAuthor:
      'S. S. Krotov compiled the problems in this Mir collection from Soviet physics olympiads.',
    pages: 270,
    subject: 'physics',
    status: 'finished',
    marks: ['solved'],
    order: 16
  },
  {
    slug: 'concepts-of-physics',
    title: 'Concepts of Physics',
    author: 'H. C. Verma',
    cover: { skip: true },
    published: '1992',
    about:
      'Two volumes covering school physics for classes 11 and 12, written to build understanding before formulas. Each chapter ends with conceptual questions, objective questions and graded exercises.',
    aboutAuthor:
      'H. C. Verma is a physicist who taught at IIT Kanpur and has worked for many years on how physics is taught in Indian schools.',
    pages: 920,
    subject: 'physics',
    status: 'finished',
    order: 17
  },
  {
    slug: 'understanding-physics',
    title: 'Understanding Physics (the series)',
    author: 'D. C. Pandey',
    cover: { query: 'Understanding physics', author: 'Pandey' },
    about:
      'A five-volume series for JEE physics: mechanics in two parts, electricity and magnetism, waves and thermodynamics, and optics and modern physics. Theory in short sections, then large sets of solved and practice problems.',
    aboutAuthor:
      'D. C. Pandey writes physics books for engineering and medical entrance exams in India.',
    pages: 800,
    subject: 'physics',
    status: 'finished',
    marks: ['favourite'],
    order: 18
  },
  {
    slug: 'fundamentals-of-physics',
    title: 'Fundamentals of Physics',
    author: 'Halliday, Resnick and Walker',
    cover: { query: 'Fundamentals of physics', author: 'Halliday' },
    published: '1970',
    about:
      'The standard calculus-based introduction to physics, from motion to modern physics, with worked examples and a long set of problems in every chapter.',
    aboutAuthor:
      'David Halliday and Robert Resnick were American physicists who wrote the original text; Jearl Walker, known for The Flying Circus of Physics, took it over in later editions.',
    pages: 1328,
    subject: 'physics',
    status: 'finished',
    marks: ['solved'],
    order: 19
  },
  {
    slug: 'physics-resnick-halliday-krane',
    title: 'Physics',
    author: 'Resnick, Halliday and Krane',
    cover: { query: 'Physics', author: 'Krane' },
    published: '1960',
    about:
      'The more rigorous sibling of Fundamentals of Physics, in two volumes, going further into the mathematics behind each idea.',
    aboutAuthor:
      'Kenneth S. Krane is a physicist at Oregon State University who joined Resnick and Halliday on later editions.',
    pages: 1200,
    subject: 'physics',
    status: 'finished',
    marks: ['solved'],
    order: 20
  },
  {
    slug: 'black-book-mathematics',
    title: 'Black Book: Advanced Problems in Mathematics',
    author: 'Vikas Gupta',
    cover: { query: 'Advanced problems in mathematics', author: 'Vikas Gupta' },
    published: '2014',
    about:
      'Advanced Problems in Mathematics for JEE, called the Black Book after its cover. A collection of hard, multi-step problems that push past the usual exam level.',
    aboutAuthor: 'Vikas Gupta teaches mathematics for JEE and wrote the book with Pankaj Joshi.',
    pages: 520,
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 21
  },
  {
    slug: 'om-sharma-mathematics',
    title: 'Mathematics for JEE Advanced (the series)',
    author: 'Om Sharma',
    cover: { query: 'Mathematics for JEE Advanced', author: 'Om Sharma' },
    about:
      'A series covering mathematics for JEE Advanced topic by topic, with theory followed by graded exercises and past-paper problems.',
    aboutAuthor: 'Om Sharma writes mathematics books for engineering entrance preparation.',
    pages: 700,
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 22
  },
  {
    slug: 'higher-algebra',
    title: 'Higher Algebra',
    author: 'H. S. Hall and S. R. Knight',
    cover: { query: 'Higher algebra', author: 'Knight' },
    published: '1887',
    about:
      'A classic sequel to elementary algebra: progressions, permutations and combinations, the binomial theorem, logarithms, inequalities and the theory of equations, with a very large number of exercises.',
    aboutAuthor:
      'H. S. Hall and S. R. Knight were English schoolmasters whose algebra textbooks are still used more than a century later.',
    pages: 592,
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 23
  },
  {
    slug: 'loney-coordinate-geometry',
    title: 'The Elements of Coordinate Geometry',
    author: 'S. L. Loney',
    published: '1895',
    about:
      'Coordinate geometry from first principles: straight lines, circles and the conic sections, built up carefully with many problems.',
    aboutAuthor:
      'S. L. Loney was a British mathematician and professor at Royal Holloway College, London. His textbooks became standards in India.',
    pages: 432,
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 24
  },
  {
    slug: 'loney-trigonometry',
    title: 'Plane Trigonometry',
    author: 'S. L. Loney',
    published: '1893',
    about:
      'Trigonometry from definitions through identities, equations and the properties of triangles, then on to the analytical part with complex numbers and series.',
    aboutAuthor:
      'S. L. Loney was a British mathematician and professor at Royal Holloway College, London. His textbooks became standards in India.',
    pages: 500,
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 25
  },
  {
    slug: 'maron',
    title: 'Problems in Calculus of One Variable',
    author: 'I. A. Maron',
    published: '1970',
    about:
      'Problems in calculus with worked solutions: limits, derivatives, integrals and series, each section opening with a short summary of the theory.',
    aboutAuthor:
      'I. A. Maron was a Soviet mathematician whose problem book was published in English by Mir.',
    pages: 440,
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 26
  },
  {
    slug: 'problems-plus',
    title: 'Problems Plus in IIT Mathematics',
    author: 'A. Das Gupta',
    about:
      'Problems from past IIT entrance papers, grouped by topic and solved in full. Useful for seeing what the exam actually asks.',
    aboutAuthor: 'A. Das Gupta compiled and solved the problems in this collection.',
    pages: 700,
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 27
  },
  {
    slug: 'challenge-and-thrill',
    title: 'Challenge and Thrill of Pre-College Mathematics',
    author: 'V. Krishnamurthy and others',
    cover: { query: 'Challenge and thrill of pre-college mathematics', author: 'Krishnamurthy' },
    published: '1996',
    about:
      'Olympiad mathematics for school students: number theory, algebra, geometry and combinatorics, explained through problems rather than theory.',
    aboutAuthor:
      "V. Krishnamurthy and his co-authors are mathematicians involved with India's mathematics olympiad programme.",
    pages: 400,
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 28
  },
  {
    slug: 'excursion-in-mathematics',
    title: 'An Excursion in Mathematics',
    author: 'Bhaskaracharya Pratishthana',
    cover: { query: 'An excursion in mathematics', author: 'Bhaskaracharya' },
    about:
      'A guide to olympiad mathematics covering number theory, combinatorics, geometry and inequalities, with problems drawn from competitions.',
    aboutAuthor:
      'Bhaskaracharya Pratishthana is an institute in Pune that works on mathematics education and the olympiads.',
    pages: 500,
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 29
  },
  {
    slug: 'problem-solving-strategies',
    title: 'Problem-Solving Strategies',
    author: 'Arthur Engel',
    published: '1998',
    about:
      'Strategies for olympiad problems: invariance, the extremal principle, the pigeonhole principle, induction, games and more, each with dozens of problems from real competitions.',
    aboutAuthor:
      'Arthur Engel was a German mathematics educator who trained students for the International Mathematical Olympiad.',
    pages: 403,
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 30
  }
]

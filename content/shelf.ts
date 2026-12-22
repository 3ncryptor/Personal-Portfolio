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
    subject: 'business',
    status: 'reading',
    order: 1
  },
  {
    slug: 'the-hard-thing-about-hard-things',
    title: 'The Hard Thing About Hard Things',
    author: 'Ben Horowitz',
    subject: 'business',
    status: 'finished',
    handToStranger: {},
    order: 2
  },
  {
    slug: 'build-dont-talk',
    title: 'Build, Don’t Talk',
    author: 'Raj Shamani',
    subject: 'business',
    status: 'finished',
    marks: ['favourite'],
    order: 3
  },
  {
    slug: 'the-rudest-book-ever',
    title: 'The Rudest Book Ever',
    author: 'Shwetabh Gangwar',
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
    subject: 'mind',
    status: 'finished',
    marks: ['reread'],
    order: 5
  },
  {
    slug: 'the-art-of-war',
    title: 'The Art of War',
    author: 'Sun Tzu',
    subject: 'mind',
    status: 'finished',
    marks: ['reread'],
    order: 6
  },
  {
    slug: 'harry-potter',
    title: 'Harry Potter (the series)',
    author: 'J. K. Rowling',
    subject: 'fiction',
    status: 'rereading',
    marks: ['reread'],
    order: 7
  },
  {
    slug: 'feynman-lectures',
    title: 'The Feynman Lectures on Physics',
    author: 'Richard P. Feynman',
    subject: 'physics',
    status: 'finished',
    order: 8
  },
  {
    slug: 'irodov',
    title: 'Problems in General Physics',
    author: 'I. E. Irodov',
    subject: 'physics',
    status: 'finished',
    marks: ['solved'],
    order: 9
  },
  {
    slug: 'krotov',
    title: 'Aptitude Test Problems in Physics',
    author: 'S. S. Krotov',
    subject: 'physics',
    status: 'finished',
    marks: ['solved'],
    order: 10
  },
  {
    slug: 'concepts-of-physics',
    title: 'Concepts of Physics',
    author: 'H. C. Verma',
    subject: 'physics',
    status: 'finished',
    order: 11
  },
  {
    slug: 'understanding-physics',
    title: 'Understanding Physics (the series)',
    author: 'D. C. Pandey',
    subject: 'physics',
    status: 'finished',
    marks: ['favourite'],
    order: 12
  },
  {
    slug: 'fundamentals-of-physics',
    title: 'Fundamentals of Physics',
    author: 'Halliday, Resnick and Walker',
    subject: 'physics',
    status: 'finished',
    marks: ['solved'],
    order: 13
  },
  {
    slug: 'physics-resnick-halliday-krane',
    title: 'Physics',
    author: 'Resnick, Halliday and Krane',
    subject: 'physics',
    status: 'finished',
    marks: ['solved'],
    order: 14
  },
  {
    slug: 'black-book-mathematics',
    title: 'Black Book: Advanced Problems in Mathematics',
    author: 'Vikas Gupta',
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 15
  },
  {
    slug: 'om-sharma-mathematics',
    title: 'Mathematics for JEE Advanced (the series)',
    author: 'Om Sharma',
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 16
  },
  {
    slug: 'higher-algebra',
    title: 'Higher Algebra',
    author: 'H. S. Hall and S. R. Knight',
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 17
  },
  {
    slug: 'loney-coordinate-geometry',
    title: 'The Elements of Coordinate Geometry',
    author: 'S. L. Loney',
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 18
  },
  {
    slug: 'loney-trigonometry',
    title: 'Plane Trigonometry',
    author: 'S. L. Loney',
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 19
  },
  {
    slug: 'maron',
    title: 'Problems in Calculus of One Variable',
    author: 'I. A. Maron',
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 20
  },
  {
    slug: 'problems-plus',
    title: 'Problems Plus in IIT Mathematics',
    author: 'A. Das Gupta',
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 21
  },
  {
    slug: 'challenge-and-thrill',
    title: 'Challenge and Thrill of Pre-College Mathematics',
    author: 'V. Krishnamurthy and others',
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 22
  },
  {
    slug: 'excursion-in-mathematics',
    title: 'An Excursion in Mathematics',
    author: 'Bhaskaracharya Pratishthana',
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 23
  },
  {
    slug: 'problem-solving-strategies',
    title: 'Problem-Solving Strategies',
    author: 'Arthur Engel',
    subject: 'mathematics',
    status: 'finished',
    marks: ['solved'],
    order: 24
  }
]


export interface Book {
  id: string;
  title: string;
  author: string;
  type: 'book' | 'periodical' | 'academic paper';
  year: number;
  isbn: string;
  summary: string;
  available: boolean;
  status: 'available' | 'reserved' | 'borrowed';
  callNumber: string;
  location: string;
}

export const MOCK_CATALOG: Book[] = [
  {
    id: '1',
    title: 'Clean Architecture',
    author: 'Robert C. Martin',
    type: 'book',
    year: 2017,
    isbn: '978-0134494166',
    summary: 'A craftsman\'s guide to software structure and design.',
    available: true,
    status: 'available',
    callNumber: 'QA76.76.D47 M37',
    location: 'Stack A-12',
  },
  {
    id: '2',
    title: 'Design Patterns',
    author: 'Erich Gamma et al.',
    type: 'book',
    year: 1994,
    isbn: '978-0201633610',
    summary: 'Elements of Reusable Object-Oriented Software.',
    available: false,
    status: 'borrowed',
    callNumber: 'QA76.64 .D47',
    location: 'Stack A-05',
  },
  {
    id: '3',
    title: 'Modern Operating Systems',
    author: 'Andrew S. Tanenbaum',
    type: 'book',
    year: 2014,
    isbn: '978-0133591620',
    summary: 'A comprehensive look at the world of operating systems.',
    available: true,
    status: 'available',
    callNumber: 'QA76.76.O63 T36',
    location: 'Stack B-02',
  },
  {
    id: '4',
    title: 'Journal of Computer Science',
    author: 'Academic Press',
    type: 'periodical',
    year: 2023,
    isbn: 'ISSN 1549-3636',
    summary: 'Latest trends in computer science research and technology.',
    available: true,
    status: 'available',
    callNumber: 'PER JCS-2023',
    location: 'Periodical Section',
  },
  {
    id: '5',
    title: 'AI in Higher Education',
    author: 'Dr. Maria Santos',
    type: 'academic paper',
    year: 2022,
    isbn: 'DOI: 10.1001/ai.edu.2022',
    summary: 'An analysis of artificial intelligence integration in Philippine colleges.',
    available: true,
    status: 'available',
    callNumber: 'RES-PH-042',
    location: 'Research Archive',
  }
];

export const MOCK_BORROWED_ITEMS = [
  {
    id: 'b1',
    bookId: '2',
    title: 'Design Patterns',
    dueDate: '2024-06-25',
    status: 'borrowed'
  }
];

export const MOCK_RESERVATIONS = [
  {
    id: 'r1',
    bookId: '3',
    title: 'Modern Operating Systems',
    reservationDate: '2024-05-15',
    queuePosition: 2
  }
];

import { IdentityItem } from './types';

export const SEED_ITEMS: IdentityItem[] = [
  {
    id: 'cert-python-2023',
    title: 'Python for Data Science & AI Certification',
    category: 'Certifications',
    organization: 'Coursera (IBM)',
    date: '2023-08',
    description: 'An intensive certification course covering Python basics, data structures, APIs, and data analysis libraries like Pandas, NumPy, and Beautiful Soup.',
    skills: ['Python', 'Pandas', 'NumPy', 'Data Analysis', 'Web Scraping'],
    rawText: 'This is to certify that John Doe has successfully completed Python for Data Science, AI & Development, an online non-credit course authorized by IBM and offered through Coursera.',
    portfolioUrl: 'https://coursera.org/verify/python-ibm-101',
    createdAt: 1693483200000,
    connections: []
  },
  {
    id: 'acad-btech-2024',
    title: 'B.Tech in Computer Science & Engineering',
    category: 'Academics',
    organization: 'Indian Institute of Information Technology (IIIT)',
    date: '2024-05',
    description: 'Enrolled in core undergraduate program. Coursework includes Data Structures, Algorithms, DBMS, and Software Engineering.',
    skills: ['Data Structures', 'Algorithms', 'Java', 'SQL', 'Software Engineering'],
    rawText: 'Academic transcript. GPA: 8.9/10. Passed with honors in Algorithms and Database Systems.',
    createdAt: 1717156800000,
    connections: []
  },
  {
    id: 'achieve-hackathon-2024',
    title: '1st Place Winner - Smart India Hackathon',
    category: 'Achievements',
    organization: 'Ministry of Education',
    date: '2024-11',
    description: 'Led a team of 4 to design and build an AI-driven disaster management system that predicts flood patterns using real-time IoT water sensors.',
    skills: ['Project Management', 'System Design', 'IoT', 'Machine Learning', 'Teamwork'],
    rawText: 'Certificate of Achievement: Team CodeCrafters led by John Doe is awarded first place at the Smart India Hackathon 2024.',
    portfolioUrl: 'https://github.com/codecrafters-sih24',
    createdAt: 1732968000000,
    connections: [
      {
        targetId: 'cert-python-2023',
        targetTitle: 'Python for Data Science & AI Certification',
        targetCategory: 'Certifications',
        type: 'requires',
        description: 'Used the data processing knowledge gained from Python Certification to build prediction models.'
      }
    ]
  }
];
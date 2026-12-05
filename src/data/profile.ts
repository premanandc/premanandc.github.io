// Credentials shown on the home page and the About page

export interface Person {
  name: string;
  url?: string;
}

export interface Book {
  title: string;
  url: string;
  cover: string;
  coAuthor: Person;
  /** Sentence shown after the title and co-author on the About page */
  note: string;
  /** Publication state shown on the home page */
  status: string;
}

export const role = {
  title: 'Market Tech Director',
  org: { name: 'Thoughtworks', url: 'https://www.thoughtworks.com' },
};

export const books: Book[] = [
  {
    title: 'Domain-Driven Design with Java',
    url: 'https://www.amazon.com/Domain-Driven-Design-Java-Practitioners-inventive-ebook/dp/B09MV42W27/',
    cover: '/images/books/domain-driven-design-with-java.webp',
    coAuthor: { name: 'Karthik Krishnan' },
    note: "A practitioners' guide to building inventive software.",
    status: 'Published',
  },
  {
    title: 'Data Architecture for Software Architects',
    url: 'https://learning.oreilly.com/library/view/data-architecture/9781098181185/',
    cover: '/images/books/data-architecture-for-software-architects.jpg',
    coAuthor: { name: 'Pramod Sadalage', url: 'https://www.sadalage.com/' },
    note: "In Early Release from O'Reilly.",
    status: "Early Release, O'Reilly",
  },
];

// Stages that are not in the talks data, such as workshops, newest first
export const otherStages = ['QCon San Francisco'];

export const podcast = {
  name: 'Thoughtworks Technology Podcast',
  url: 'https://www.thoughtworks.com/insights/podcasts/technology-podcasts',
  part: 'Co-host',
};

// Everything about the site that isn't content: who it's about, where it lives,
// the homepage sections the palette jumps to, the search-console and
// analytics ids. One object so there is one place to change any of it.

export const site = {
  name: 'Mayank Deshpande',
  url: 'https://mayankd.me',
  description:
    'Mayank Deshpande is a robotics perception engineer at Contoro Robotics in Austin: cameras, LiDAR, segmentation models, and a lot of 3D geometry. Projects and writing.',
  // The job title as structured data wants it, and as the header says it.
  role: 'Robotics Perception Engineer',
  roleLine: 'Robotics perception engineer',
  employer: { name: 'Contoro Robotics', url: 'https://contoro.com/' },
  location: 'Austin, TX',
  email: 'deshpandemayank5@gmail.com',
  twitter: '@Mayank_D04',
  resume: '/resume.pdf',

  // Homepage sections, for the palette. Written as /#id so they work from
  // any page.
  sections: [
    { label: 'Work', href: '/#experience' },
    { label: 'Projects', href: '/#projects' },
    { label: 'Writing', href: '/#writing' },
    { label: 'About', href: '/#about' },
    { label: 'Contact', href: '/#contact' },
  ],

  publications: [
    {
      title:
        'Behavioral Analysis of ROS motion planners integrated with Robotics Middleware Framework (RMF)',
      url: 'https://ieeexplore.ieee.org/document/9989028',
      venue: 'IEEE',
      year: 2022,
    },
  ],

  // Newest first. Same facts as the resume.
  education: [
    {
      school: 'University of Maryland, College Park',
      short: 'University of Maryland',
      degree: 'M.Eng. in Robotics',
      years: '2023 – 2025',
    },
    {
      school: 'Ramdeobaba College of Engineering and Management',
      short: 'Ramdeobaba College',
      degree: 'B.E. in Mechanical Engineering',
      years: '2019 – 2023',
    },
  ],

  socials: [
    { name: 'GitHub', handle: '@MayankD409', url: 'https://github.com/MayankD409' },
    {
      name: 'LinkedIn',
      handle: 'msdeshpande04',
      url: 'https://www.linkedin.com/in/msdeshpande04/',
    },
    { name: 'X', handle: '@Mayank_D04', url: 'https://x.com/Mayank_D04' },
    { name: 'Medium', handle: '@deshpandemayank5', url: 'https://medium.com/@deshpandemayank5' },
  ],

  // For the meta tags and the structured data. Same facts the old site sent.
  keywords: [
    'Mayank Deshpande',
    'robotics',
    'perception',
    'computer vision',
    'point clouds',
    'machine learning',
    'Contoro Robotics',
  ],
  knowsAbout: [
    'Robotics',
    'Computer Vision',
    '3D Perception',
    'Sensor Fusion',
    'Deep Learning',
    'Multimodal AI',
    'Embodied AI',
    'Python',
    'C++',
  ],
  googleSiteVerification: 'DCl7VAf9tcz6eD9gb67NfkNnJ1PKRNcg8qQiwpbx9Lk',
  analyticsId: 'G-19HH1VFS32',
}

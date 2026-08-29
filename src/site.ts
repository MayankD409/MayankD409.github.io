// Everything about the site that isn't content: who it's about, where it lives,
// what's in the footer. One object so there is one place to change any of it.

export const site = {
  name: 'Mayank Deshpande',
  url: 'https://mayankd.me',
  description:
    'Mayank Deshpande is a robotics perception engineer at Contoro Robotics in Austin: cameras, LiDAR, segmentation models, and a lot of 3D geometry. Projects, labs, and writing.',
  role: 'Robotics Perception Engineer',
  employer: { name: 'Contoro Robotics', url: 'https://contoro.com/' },
  location: 'Austin, TX',
  email: 'deshpandemayank5@gmail.com',
  resume: '/resume.pdf',
  // Anchors on the homepage. Written as /#id so they work from any page.
  nav: [
    { label: 'Experience', href: '/#experience' },
    { label: 'Labs', href: '/#labs' },
    { label: 'Projects', href: '/#projects' },
    { label: 'Writing', href: '/#writing' },
    { label: 'About', href: '/#about' },
  ],
  // The four cards at the top of Projects, in this order. Ids are file names in
  // src/content/projects. Everything else goes in the list under the cards.
  featuredProjects: ['humanoid-gait', 'visualodom-particle-filter', 'sfm', 'rl-mpc'],
  publications: [
    {
      title:
        'Behavioral Analysis of ROS motion planners integrated with Robotics Middleware Framework (RMF)',
      url: 'https://ieeexplore.ieee.org/document/9989028',
      venue: 'IEEE',
      year: 2022,
    },
  ],
  socials: [
    { name: 'GitHub', url: 'https://github.com/MayankD409' },
    { name: 'LinkedIn', url: 'https://www.linkedin.com/in/msdeshpande04/' },
    { name: 'X', url: 'https://x.com/Mayank_D04' },
    { name: 'Medium', url: 'https://medium.com/@deshpandemayank5' },
  ],
}

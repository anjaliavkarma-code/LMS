const video = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'

export const seedCourses = [
  {
    id: 'react-basics',
    title: 'React Basics',
    category: 'Web Development',
    description: 'Components, props, state and effects, one short lesson at a time.',
    instructorId: 'demo-instructor',
    instructorName: 'Demo Instructor',
    lessons: [
      { id: 'l1', title: 'What is a component?', videoUrl: video },
      { id: 'l2', title: 'Props and state', videoUrl: video },
      { id: 'l3', title: 'Effects', videoUrl: video },
    ],
    quiz: [
      { text: 'Which hook stores local state?', options: ['useState', 'useRef', 'useMemo', 'useId'], answer: 0 },
      { text: 'Data passed from parent to child is called?', options: ['State', 'Props', 'Context', 'Refs'], answer: 1 },
    ],
  },
  {
    id: 'tailwind-intro',
    title: 'Tailwind CSS Introduction',
    category: 'Design',
    description: 'Style pages with utility classes and make them responsive.',
    instructorId: 'demo-instructor',
    instructorName: 'Demo Instructor',
    lessons: [
      { id: 'l1', title: 'Utility classes', videoUrl: video },
      { id: 'l2', title: 'Responsive prefixes', videoUrl: video },
    ],
    quiz: [
      { text: 'Which class adds padding on all sides?', options: ['m-4', 'p-4', 'gap-4', 'w-4'], answer: 1 },
    ],
  },
]

function timeAgo(date) {
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const SUBJECTS = ['CS101','CS201','CS301','MATH101','MATH201','ENG101','PHY101','BIO101','CHEM101','HIST101','ECON101','IT101','IT201'];
const SEMESTERS = ['1st Sem 2024-25','2nd Sem 2024-25','Summer 2025','1st Sem 2025-26'];
const CATEGORIES = ['Lecture Notes','Exam Tips','Cheat Sheet','Problem Sets','Reference','Helpful Links'];

const CATEGORY_COLORS = {
  'Lecture Notes': 'blue', 'Exam Tips': 'orange', 'Cheat Sheet': 'green',
  'Problem Sets': 'purple', 'Reference': 'teal', 'Helpful Links': 'pink'
};

const TYPE_ICONS = { pdf: '📄', jpg: '🖼️', jpeg: '🖼️', png: '🖼️', link: '🔗' };

module.exports = { timeAgo, SUBJECTS, SEMESTERS, CATEGORIES, CATEGORY_COLORS, TYPE_ICONS };

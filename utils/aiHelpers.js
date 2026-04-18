// AI Features: Auto-categorization, tag suggestions, urgency detection, summary generation

export const categorizeRequest = (title, description) => {
  const text = (title + ' ' + description).toLowerCase();
  
  const categories = {
    'Programming': ['code', 'javascript', 'python', 'react', 'bug', 'error', 'api', 'frontend', 'backend'],
    'Design': ['ui', 'ux', 'figma', 'design', 'graphic', 'adobe', 'prototype'],
    'Data Science': ['data', 'analytics', 'ml', 'ai', 'python', 'pandas', 'tensorflow'],
    'Career': ['resume', 'interview', 'job', 'career', 'salary', 'negotiation'],
    'DevOps': ['docker', 'kubernetes', 'aws', 'cloud', 'deployment', 'ci/cd'],
    'Mobile': ['ios', 'android', 'react native', 'flutter', 'mobile app']
  };
  
  for (const [category, keywords] of Object.entries(categories)) {
    if (keywords.some(kw => text.includes(kw))) {
      return category;
    }
  }
  return 'General';
};

export const suggestTags = (title, description) => {
  const text = (title + ' ' + description).toLowerCase();
  const commonTags = [
    'javascript', 'react', 'python', 'css', 'html', 'api', 'database', 
    'debugging', 'tutorial', 'code-review', 'beginner', 'advanced',
    'ui-design', 'figma', 'responsive', 'mobile', 'backend', 'frontend',
    'mongodb', 'express', 'node', 'typescript', 'tailwind'
  ];
  
  const foundTags = commonTags.filter(tag => text.includes(tag.toLowerCase()));
  return foundTags.slice(0, 5);
};

export const detectUrgency = (title, description) => {
  const text = (title + ' ' + description).toLowerCase();
  
  if (text.includes('urgent') || text.includes('asap') || text.includes('deadline') || text.includes('emergency')) {
    return 'critical';
  }
  if (text.includes('soon') || text.includes('today') || text.includes('quick') || text.includes('fast')) {
    return 'high';
  }
  if (text.includes('week') || text.includes('later') || text.includes('eventually')) {
    return 'low';
  }
  return 'medium';
};

export const generateSummary = (description) => {
  const sentences = description.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const summary = sentences.slice(0, 2).join('. ') + '.';
  return summary.length > 200 ? summary.substring(0, 197) + '...' : summary;
};

export const suggestSkills = (interests, description) => {
  const allSkills = [
    'JavaScript', 'React', 'Python', 'Node.js', 'UI/UX Design', 
    'Data Analysis', 'MongoDB', 'Express', 'Tailwind CSS', 'TypeScript'
  ];
  return allSkills.slice(0, 4);
};
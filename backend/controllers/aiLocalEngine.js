/**
 * Local AI Engine - Fast fallback when Gemini API is unavailable
 */

const analyzeProductivity = (tasks) => {
  if (!tasks || tasks.length === 0) return null;

  const completed = tasks.filter(t => t.status === 'done');
  const overdue = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done');

  return {
    completionRate: Math.round((completed.length / tasks.length) * 100),
    overdueCount: overdue.length,
    completedCount: completed.length,
    totalTasks: tasks.length,
    inProgressCount: tasks.filter(t => t.status === 'in_progress').length,
  };
};

const generateSuggestions = (analysis, tasks) => {
  if (!analysis) return [];

  const suggestions = [];
  if (analysis.completionRate >= 80) suggestions.push({ type: 'praise', message: `🌟 ${analysis.completionRate}% completion rate - outstanding work!` });
  else if (analysis.completionRate < 30 && analysis.totalTasks > 0) suggestions.push({ type: 'nudge', message: '📊 Try breaking big tasks into smaller steps for faster progress.' });
  if (analysis.overdueCount > 0) suggestions.push({ type: 'alert', message: `⚠️ ${analysis.overdueCount} task(s) overdue - review and reschedule them.` });
  if (analysis.inProgressCount > 5) suggestions.push({ type: 'focus', message: '🎯 You have many tasks in progress. Focus on 2-3 at a time.' });

  if (suggestions.length === 0) suggestions.push({ type: 'info', message: '✅ Everything looks good! Keep up the momentum!' });

  return suggestions;
};

const recommendNextTask = (tasks) => {
  const pending = tasks.filter(t => t.status !== 'done');
  if (pending.length === 0) return null;

  const scored = pending.map(task => {
    let score = 0;
    score += { urgent: 40, high: 30, medium: 20, low: 10 }[task.priority] || 0;
    if (task.dueDate) {
      const daysUntilDue = Math.ceil((new Date(task.dueDate) - new Date()) / (1000 * 60 * 60 * 24));
      if (daysUntilDue < 0) score += 35;
      else if (daysUntilDue <= 1) score += 30;
      else if (daysUntilDue <= 3) score += 20;
    }
    if (task.status === 'in_progress') score += 15;
    return { task, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0] ? { task: scored[0].task, reason: 'Highest priority + urgency score', score: scored[0].score } : null;
};

const getLocalResponse = (message, workspaceId) => {
  const msg = message.toLowerCase();

  if (/hello|hi|hey/i.test(msg)) return "Hello! 👋 How can I help you with your tasks today?";
  if (/how are you/i.test(msg)) return "I'm doing great! Ready to help you be productive! 🚀";
  if (/thank/i.test(msg)) return "You're welcome! 😊";
  if (/joke/i.test(msg)) return "Why do programmers prefer dark mode? Because light attracts bugs! 🐛😂";
  if (/who are you/i.test(msg)) return "I'm Structify AI, your productivity assistant! I analyze tasks, suggest priorities, and help you stay on track.";
  if (/tip|advice/i.test(msg)) return "💡 Try the 2-minute rule: If a task takes less than 2 minutes, do it immediately!";

  return `I can help with:\n📊 Productivity insights\n🎯 Task recommendations\n🔍 Priority suggestions\n💡 Tips & advice\n😄 General chat\n\nTry: "Show my insights" or "What should I work on?"`;
};

module.exports = { analyzeProductivity, generateSuggestions, recommendNextTask, getLocalResponse };
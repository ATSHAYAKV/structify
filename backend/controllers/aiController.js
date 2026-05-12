const Task = require('../models/Task');
const Workspace = require('../models/Workspace');
const { chatWithAI, suggestTaskPriority, analyzeProductivityAI } = require('../services/aiService');

// Keep local AI functions as fallback
const analyzeProductivityLocal = require('./aiLocalEngine').analyzeProductivity;
const generateSuggestionsLocal = require('./aiLocalEngine').generateSuggestions;
const recommendNextTaskLocal = require('./aiLocalEngine').recommendNextTask;

/**
 * @desc    General AI chat with Gemini (falls back to local)
 * @route   POST /api/ai/chat
 * @access  Private
 */
const chat = async (req, res, next) => {
  try {
    const { message, workspace, history } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    // Try Gemini first
    const aiResponse = await chatWithAI(message, workspace, history || []);

    if (aiResponse) {
      return res.status(200).json({
        success: true,
        data: {
          message: aiResponse,
          category: 'gemini_ai',
          timestamp: new Date().toISOString(),
        }
      });
    }

    // Fallback to local AI
    const { getLocalResponse } = require('./aiLocalEngine');
    const localResponse = getLocalResponse(message, workspace);

    return res.status(200).json({
      success: true,
      data: {
        message: localResponse,
        category: 'local_ai',
        timestamp: new Date().toISOString(),
      }
    });

  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get productivity insights (Gemini + Local)
 * @route   POST /api/ai/insights
 * @access  Private
 */
const getInsights = async (req, res, next) => {
  try {
    const { workspace } = req.body;
    if (!workspace) return res.status(400).json({ success: false, message: 'Workspace ID required' });

    // Try Gemini analysis
    const aiAnalysis = await analyzeProductivityAI(workspace);

    if (aiAnalysis) {
      const tasks = await Task.find({ workspace });
      return res.status(200).json({
        success: true,
        data: {
          stats: {
            totalTasks: tasks.length,
            completedTasks: tasks.filter(t => t.status === 'done').length,
            overdueTasks: tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length,
            completionRate: tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'done').length / tasks.length) * 100) : 0,
            tasksByStatus: {
              todo: tasks.filter(t => t.status === 'todo').length,
              in_progress: tasks.filter(t => t.status === 'in_progress').length,
              review: tasks.filter(t => t.status === 'review').length,
              done: tasks.filter(t => t.status === 'done').length,
            },
          },
          aiAnalysis,
        }
      });
    }

    // Fallback to local analysis
    const tasks = await Task.find({ workspace });
    const analysis = analyzeProductivityLocal(tasks);
    const suggestions = generateSuggestionsLocal(analysis, tasks);
    const recommendation = recommendNextTaskLocal(tasks);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalTasks: tasks.length,
          completedTasks: tasks.filter(t => t.status === 'done').length,
          overdueTasks: tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length,
          completionRate: tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'done').length / tasks.length) * 100) : 0,
          tasksByStatus: {
            todo: tasks.filter(t => t.status === 'todo').length,
            in_progress: tasks.filter(t => t.status === 'in_progress').length,
            review: tasks.filter(t => t.status === 'review').length,
            done: tasks.filter(t => t.status === 'done').length,
          },
        },
        analysis: analysis ? {
          avgCompletionHours: analysis.avgCompletionHours,
          mostProductiveDay: analysis.mostProductiveDay,
          priorityDistribution: analysis.priorityDistribution,
        } : null,
        suggestions,
        recommendedTask: recommendation,
      }
    });

  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Suggest task priority (Gemini + Local)
 * @route   POST /api/ai/suggest-priority
 * @access  Private
 */
const suggestPriority = async (req, res, next) => {
  try {
    const { title, description } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'Title required' });

    // Try Gemini
    const aiSuggestion = await suggestTaskPriority(title, description);

    if (aiSuggestion) {
      return res.status(200).json({
        success: true,
        data: aiSuggestion,
      });
    }

    // Local fallback (simple keyword analysis)
    const text = `${title} ${description || ''}`.toLowerCase();
    let priority = 'medium';
    if (/urgent|asap|critical|emergency/i.test(text)) priority = 'urgent';
    else if (/important|deadline|client|must/i.test(text)) priority = 'high';
    else if (/minor|nice to have|optional/i.test(text)) priority = 'low';

    const days = { urgent: 1, high: 3, medium: 7, low: 14 };
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + days[priority]);

    res.status(200).json({
      success: true,
      data: {
        priority,
        confidence: 0.6,
        deadline: deadline.toISOString(),
        reasoning: 'Based on keyword analysis',
      }
    });

  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Daily summary
 * @route   POST /api/ai/daily-summary
 * @access  Private
 */
const getDailySummary = async (req, res, next) => {
  try {
    const { workspace } = req.body;
    if (!workspace) return res.status(400).json({ success: false, message: 'Workspace ID required' });

    const tasks = await Task.find({ workspace });
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const completedToday = tasks.filter(t => t.completedAt && new Date(t.completedAt) >= today);
    const dueToday = tasks.filter(t => t.dueDate && new Date(t.dueDate).toDateString() === today.toDateString() && t.status !== 'done');
    const overdue = tasks.filter(t => t.dueDate && new Date(t.dueDate) < today && t.status !== 'done');

    const messages = [
      completedToday.length >= 5 ? "🔥 Amazing productivity today!" :
      completedToday.length >= 3 ? "💪 Great progress today!" :
      completedToday.length >= 1 ? "👍 Good start today!" :
      dueToday.length > 0 ? "🎯 Focus on your due tasks!" :
      "🌅 Plan your day and make it count!"
    ];

    res.status(200).json({
      success: true,
      data: {
        date: today.toISOString(),
        completedToday: { count: completedToday.length, tasks: completedToday.map(t => t.title) },
        dueToday: { count: dueToday.length, tasks: dueToday.map(t => ({ title: t.title, priority: t.priority })) },
        overdue: { count: overdue.length, tasks: overdue.slice(0, 5).map(t => ({ title: t.title, daysOverdue: Math.ceil((today - new Date(t.dueDate)) / (1000 * 60 * 60 * 24)) })) },
        motivationalMessage: messages[0],
      }
    });

  } catch (err) {
    next(err);
  }
};

module.exports = { chat, getInsights, suggestPriority, getDailySummary };
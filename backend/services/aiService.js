const { GoogleGenerativeAI } = require('@google/generative-ai');
const Task = require('../models/Task');
const Workspace = require('../models/Workspace');

// Initialize Gemini
const genAI = process.env.GEMINI_API_KEY 
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

const model = genAI ? genAI.getGenerativeModel({ model: 'gemini-1.5-flash' }) : null;

/**
 * Build context from user's workspace data
 */
const buildWorkspaceContext = async (workspaceId) => {
  if (!workspaceId) return '';

  try {
    const workspace = await Workspace.findById(workspaceId);
    const tasks = await Task.find({ workspace: workspaceId })
      .populate('assignee', 'name')
      .sort({ createdAt: -1 });

    if (!workspace) return '';

    const taskSummary = tasks.map(t => 
      `- "${t.title}" | Status: ${t.status} | Priority: ${t.priority} | Due: ${t.dueDate ? new Date(t.dueDate).toLocaleDateString() : 'None'} | Assignee: ${t.assignee?.name || 'Unassigned'}`
    ).join('\n');

    const stats = {
      total: tasks.length,
      done: tasks.filter(t => t.status === 'done').length,
      inProgress: tasks.filter(t => t.status === 'in_progress').length,
      todo: tasks.filter(t => t.status === 'todo').length,
      review: tasks.filter(t => t.status === 'review').length,
      overdue: tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length,
    };

    return `
WORKSPACE CONTEXT:
- Workspace Name: "${workspace.name}"
- Description: "${workspace.description || 'None'}"
- Members: ${workspace.members?.length || 1}

TASK STATISTICS:
- Total Tasks: ${stats.total}
- Completed: ${stats.done}
- In Progress: ${stats.inProgress}
- To Do: ${stats.todo}
- In Review: ${stats.review}
- Overdue: ${stats.overdue}
- Completion Rate: ${stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0}%

ALL TASKS:
${taskSummary || 'No tasks yet'}
`;
  } catch (err) {
    return '';
  }
};

/**
 * Smart chat with Gemini AI
 */
const chatWithAI = async (message, workspaceId, conversationHistory = []) => {
  // If no API key, return null (fallback to local AI)
  if (!genAI || !model) {
    console.log('Gemini API key not configured - using local AI');
    return null;
  }

  try {
    // Build workspace context
    const workspaceContext = await buildWorkspaceContext(workspaceId);

    // System prompt
    const systemPrompt = `You are Structify AI, a smart and friendly productivity assistant integrated into a task management platform called Structify.

Your role:
- Help users manage tasks and boost productivity
- Analyze their workspace data and provide insights
- Recommend which tasks to prioritize
- Give personalized productivity advice
- Be encouraging, supportive, and slightly fun
- Answer general questions too

${workspaceContext}

IMPORTANT RULES:
1. Keep responses helpful but concise (2-4 sentences when possible)
2. Use emojis occasionally to be friendly
3. If asked about their tasks, reference specific task names from the context
4. Give personalized advice based on their actual task data
5. If you don't know something, be honest
6. Stay positive and encouraging
7. Format with **bold** for emphasis, not markdown headers

The user says: "${message}"

Your response:`;

    // Build conversation history for context
    const history = conversationHistory.slice(-5).map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }));

    const chat = model.startChat({
      history,
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 500,
      },
    });

    const result = await chat.sendMessage(systemPrompt);
    const response = result.response.text();

    return response;
  } catch (error) {
    console.error('Gemini API error:', error.message);
    return null; // Fallback to local AI
  }
};

/**
 * AI-powered task priority suggestion
 */
const suggestTaskPriority = async (title, description) => {
  if (!genAI || !model) return null;

  try {
    const prompt = `Analyze this task and suggest a priority level (urgent/high/medium/low), deadline, and reasoning.

Task Title: "${title}"
Task Description: "${description || 'No description'}"

Respond in JSON format only:
{
  "priority": "high",
  "confidence": 0.85,
  "deadline": "2024-01-20",
  "reasoning": "This task involves client deliverables and has time-sensitive language",
  "tips": "Break this into smaller milestones"
}`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();
    
    // Extract JSON from response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return null;
  } catch (error) {
    console.error('Gemini priority suggestion error:', error.message);
    return null;
  }
};

/**
 * AI-powered productivity analysis
 */
const analyzeProductivityAI = async (workspaceId) => {
  if (!genAI || !model) return null;

  try {
    const workspaceContext = await buildWorkspaceContext(workspaceId);

    const prompt = `Analyze this workspace productivity data and provide insights:

${workspaceContext}

Provide a JSON response with:
{
  "overallAssessment": "Brief overall assessment",
  "strengths": ["strength1", "strength2"],
  "concerns": ["concern1", "concern2"],
  "recommendations": ["rec1", "rec2", "rec3"],
  "nextBestTask": "Title of the best task to work on next",
  "motivationalQuote": "An inspiring quote"
}`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();
    
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return null;
  } catch (error) {
    console.error('Gemini analysis error:', error.message);
    return null;
  }
};

module.exports = { chatWithAI, suggestTaskPriority, analyzeProductivityAI };
import type { TaskPriority, TaskCategory, Task } from '../types';

export interface ParsedTaskResult {
  title: string;
  description?: string;
  dueDate?: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  priority: TaskPriority;
  category: TaskCategory;
  estimatedMinutes?: number;
  confidence: number;
}

export function parseNaturalLanguageTask(input: string): ParsedTaskResult {
  let cleaned = input.trim();
  const now = new Date();
  
  let targetDate: Date | null = null;
  let targetTime: string | null = null;
  let priority: TaskPriority = 'medium';
  let category: TaskCategory = 'General';
  let estimatedMinutes: number | undefined = undefined;

  // 1. Extract Priority
  const urgentRegex = /\b(urgent|critical|highest priority|p0|p1|asap|emergency)\b/i;
  const highRegex = /\b(high priority|important|high|p2|priority high)\b/i;
  const mediumRegex = /\b(medium priority|medium|normal priority|normal|p3)\b/i;
  const lowRegex = /\b(low priority|low|someday|minor|p4)\b/i;

  if (urgentRegex.test(cleaned)) {
    priority = 'urgent';
    cleaned = cleaned.replace(urgentRegex, '');
  } else if (highRegex.test(cleaned)) {
    priority = 'high';
    cleaned = cleaned.replace(highRegex, '');
  } else if (lowRegex.test(cleaned)) {
    priority = 'low';
    cleaned = cleaned.replace(lowRegex, '');
  } else if (mediumRegex.test(cleaned)) {
    priority = 'medium';
    cleaned = cleaned.replace(mediumRegex, '');
  }

  // 2. Extract Category (Hashtags or keywords)
  const tagRegex = /#(work|personal|study|health|finance|creative|general)\b/i;
  const tagMatch = cleaned.match(tagRegex);
  if (tagMatch) {
    const rawTag = tagMatch[1].toLowerCase();
    category = (rawTag.charAt(0).toUpperCase() + rawTag.slice(1)) as TaskCategory;
    cleaned = cleaned.replace(tagMatch[0], '');
  } else {
    // Heuristic categorization based on keywords
    const lower = cleaned.toLowerCase();
    if (/\b(report|client|meeting|sync|presentation|deploy|bug|feature|prd|standup|sprint|boss|manager|office|project|code|commit|review)\b/i.test(lower)) {
      category = 'Work';
    } else if (/\b(study|exam|homework|assignment|course|tutorial|lecture|quiz|read book|chapter|learn)\b/i.test(lower)) {
      category = 'Study';
    } else if (/\b(gym|workout|doctor|dentist|medicine|pill|walk|run|yoga|health|diet|hydrate|sleep|exercise)\b/i.test(lower)) {
      category = 'Health';
    } else if (/\b(tax|invoice|bill|rent|bank|pay|salary|expense|budget|crypto|stock|financial)\b/i.test(lower)) {
      category = 'Finance';
    } else if (/\b(design|ui|ux|figma|draw|illustration|music|edit video|animation|creative|canvas)\b/i.test(lower)) {
      category = 'Creative';
    } else if (/\b(groceries|buy|shop|laundry|dinner|cook|mom|dad|clean|trash|car wash|home)\b/i.test(lower)) {
      category = 'Personal';
    }
  }

  // 3. Extract Duration
  const durationRegex = /\b(for\s+)?(\d+)\s*(mins?|minutes?|hrs?|hours?)\b/i;
  const durationMatch = cleaned.match(durationRegex);
  if (durationMatch) {
    const val = parseInt(durationMatch[2], 10);
    const unit = durationMatch[3].toLowerCase();
    if (unit.startsWith('h')) {
      estimatedMinutes = val * 60;
    } else {
      estimatedMinutes = val;
    }
    cleaned = cleaned.replace(durationMatch[0], '');
  }

  // 4. Extract Date Expressions
  const todayRegex = /\b(today|tonight|this evening)\b/i;
  const tomorrowRegex = /\b(tomorrow|tmrw)\b/i;
  const dayAfterTomorrowRegex = /\b(day after tomorrow)\b/i;
  const inDaysRegex = /\bin\s+(\d+)\s+days?\b/i;
  const dayOfWeekRegex = /\b(this|next)?\s*(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i;
  const specificDateRegex = /\b(on\s+)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(\d{1,2})(st|nd|rd|th)?(\s*,?\s*\d{4})?\b/i;
  const isoDateRegex = /\b\d{4}-\d{2}-\d{2}\b/;

  if (dayAfterTomorrowRegex.test(cleaned)) {
    const d = new Date(now);
    d.setDate(d.getDate() + 2);
    targetDate = d;
    cleaned = cleaned.replace(dayAfterTomorrowRegex, '');
  } else if (tomorrowRegex.test(cleaned)) {
    const d = new Date(now);
    d.setDate(d.getDate() + 1);
    targetDate = d;
    cleaned = cleaned.replace(tomorrowRegex, '');
  } else if (todayRegex.test(cleaned)) {
    targetDate = new Date(now);
    cleaned = cleaned.replace(todayRegex, '');
  } else if (inDaysRegex.test(cleaned)) {
    const match = cleaned.match(inDaysRegex);
    if (match) {
      const days = parseInt(match[1], 10);
      const d = new Date(now);
      d.setDate(d.getDate() + days);
      targetDate = d;
      cleaned = cleaned.replace(inDaysRegex, '');
    }
  } else if (isoDateRegex.test(cleaned)) {
    const match = cleaned.match(isoDateRegex);
    if (match) {
      targetDate = new Date(match[0]);
      cleaned = cleaned.replace(match[0], '');
    }
  } else if (specificDateRegex.test(cleaned)) {
    const match = cleaned.match(specificDateRegex);
    if (match) {
      const monthStr = match[2];
      const dayNum = parseInt(match[3], 10);
      const year = match[5] ? parseInt(match[5].replace(/\D/g, ''), 10) : now.getFullYear();
      const monthMap: Record<string, number> = {
        jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
        jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
      };
      const monthIdx = monthMap[monthStr.toLowerCase().slice(0, 3)] ?? now.getMonth();
      targetDate = new Date(year, monthIdx, dayNum);
      cleaned = cleaned.replace(match[0], '');
    }
  } else if (dayOfWeekRegex.test(cleaned)) {
    const match = cleaned.match(dayOfWeekRegex);
    if (match) {
      const daysOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      const targetDay = daysOfWeek.indexOf(match[2].toLowerCase());
      if (targetDay !== -1) {
        const currentDay = now.getDay();
        let distance = targetDay - currentDay;
        if (distance <= 0) {
          distance += 7;
        }
        if (match[1]?.toLowerCase() === 'next') {
          distance += 7;
        }
        const d = new Date(now);
        d.setDate(d.getDate() + distance);
        targetDate = d;
        cleaned = cleaned.replace(match[0], '');
      }
    }
  }

  // 5. Extract Time Expressions
  const timeRegex = /\b(at|by)?\s*(\d{1,2})(:(\d{2}))?\s*(am|pm)\b/i;
  const militaryTimeRegex = /\b(at|by)?\s*([01]?\d|2[0-3]):([0-5]\d)\b/i;
  const inHoursRegex = /\bin\s+(\d+)\s+hours?\b/i;
  const noonRegex = /\b(at\s+)?noon\b/i;
  const midnightRegex = /\b(at\s+)?midnight\b/i;
  const morningRegex = /\b(in the morning|tomorrow morning|this morning)\b/i;
  const afternoonRegex = /\b(in the afternoon|this afternoon)\b/i;
  const eveningRegex = /\b(in the evening|tonight|this evening)\b/i;

  if (timeRegex.test(cleaned)) {
    const match = cleaned.match(timeRegex);
    if (match) {
      let hours = parseInt(match[2], 10);
      const minutes = match[4] ? match[4] : '00';
      const meridian = match[5].toLowerCase();
      if (meridian === 'pm' && hours < 12) hours += 12;
      if (meridian === 'am' && hours === 12) hours = 0;
      targetTime = `${hours.toString().padStart(2, '0')}:${minutes}`;
      cleaned = cleaned.replace(match[0], '');
    }
  } else if (militaryTimeRegex.test(cleaned)) {
    const match = cleaned.match(militaryTimeRegex);
    if (match) {
      const hours = match[2].padStart(2, '0');
      const minutes = match[3];
      targetTime = `${hours}:${minutes}`;
      cleaned = cleaned.replace(match[0], '');
    }
  } else if (inHoursRegex.test(cleaned)) {
    const match = cleaned.match(inHoursRegex);
    if (match) {
      const hoursToAdd = parseInt(match[1], 10);
      const future = new Date(now.getTime() + hoursToAdd * 60 * 60 * 1000);
      if (!targetDate) targetDate = future;
      targetTime = `${future.getHours().toString().padStart(2, '0')}:${future.getMinutes().toString().padStart(2, '0')}`;
      cleaned = cleaned.replace(match[0], '');
    }
  } else if (noonRegex.test(cleaned)) {
    targetTime = '12:00';
    cleaned = cleaned.replace(noonRegex, '');
  } else if (midnightRegex.test(cleaned)) {
    targetTime = '23:59';
    cleaned = cleaned.replace(midnightRegex, '');
  } else if (morningRegex.test(cleaned)) {
    targetTime = '09:00';
    cleaned = cleaned.replace(morningRegex, '');
  } else if (afternoonRegex.test(cleaned)) {
    targetTime = '14:00';
    cleaned = cleaned.replace(afternoonRegex, '');
  } else if (eveningRegex.test(cleaned)) {
    targetTime = '19:00';
    cleaned = cleaned.replace(eveningRegex, '');
  }

  // 6. Clean Title
  cleaned = cleaned
    .replace(/^(\s*(please\s+)?(remind\s+me\s+to|i\s+need\s+to|i\s+have\s+to|todo:?|task:?|add\s+task|schedule|create|set\s+a\s+reminder\s+for|remember\s+to)\s+)/i, '')
    .replace(/\b(by|due|on|at|for|with)\s*$/i, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (!targetDate && targetTime) {
    targetDate = new Date(now);
  }

  if (cleaned.length > 0) {
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  } else {
    cleaned = 'New Task';
  }

  const formattedDate = targetDate
    ? `${targetDate.getFullYear()}-${(targetDate.getMonth() + 1).toString().padStart(2, '0')}-${targetDate.getDate().toString().padStart(2, '0')}`
    : undefined;

  return {
    title: cleaned,
    dueDate: formattedDate,
    dueTime: targetTime || undefined,
    priority,
    category,
    estimatedMinutes,
    confidence: 0.92
  };
}

export function createTaskFromNLP(input: string): Task {
  const parsed = parseNaturalLanguageTask(input);
  return {
    id: 'task-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
    title: parsed.title,
    completed: false,
    priority: parsed.priority,
    category: parsed.category,
    dueDate: parsed.dueDate,
    dueTime: parsed.dueTime,
    estimatedMinutes: parsed.estimatedMinutes || 25,
    subtasks: [],
    createdAt: new Date().toISOString()
  };
}

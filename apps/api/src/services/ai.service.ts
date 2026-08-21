import { eq, and } from 'drizzle-orm';
import { profiles, clients, clientNotes } from '@pipelance/db';
import type { Database } from '@pipelance/db';
import { createOpenAIProvider, createAnthropicProvider } from '@pipelance/ai';
import type { AIProvider, AIResponse } from '@pipelance/ai';
import { PLANS } from '@pipelance/shared';
import { env } from '../config/env.js';

function getProvider(providerName: string): AIProvider {
  if (providerName === 'claude') {
    if (!env.ANTHROPIC_API_KEY) throw Object.assign(new Error('Anthropic API key not configured'), { statusCode: 503 });
    return createAnthropicProvider(env.ANTHROPIC_API_KEY);
  }
  if (!env.OPENAI_API_KEY) throw Object.assign(new Error('OpenAI API key not configured'), { statusCode: 503 });
  return createOpenAIProvider(env.OPENAI_API_KEY);
}

async function checkFollowupLimit(db: Database, userId: string) {
  const [profile] = await db.select({
    plan: profiles.plan,
    count: profiles.aiFollowupCountToday,
  }).from(profiles).where(eq(profiles.id, userId));

  if (!profile) throw Object.assign(new Error('Profile not found'), { statusCode: 404 });

  const planDef = PLANS[profile.plan ?? 'trial'];
  const limit = planDef?.limits.maxFollowupsPerDay;
  if (limit !== null && (profile.count ?? 0) >= limit) {
    throw Object.assign(new Error(`Daily follow-up limit reached (${limit}). Upgrade your plan for more.`), { statusCode: 429 });
  }
}

async function checkProposalLimit(db: Database, userId: string) {
  const [profile] = await db.select({
    plan: profiles.plan,
    count: profiles.aiProposalCountMonth,
  }).from(profiles).where(eq(profiles.id, userId));

  if (!profile) throw Object.assign(new Error('Profile not found'), { statusCode: 404 });

  const planDef = PLANS[profile.plan ?? 'trial'];
  const limit = planDef?.limits.maxProposalsPerMonth;
  if (limit !== null && (profile.count ?? 0) >= limit) {
    throw Object.assign(new Error(`Monthly proposal limit reached (${limit}). Upgrade your plan for more.`), { statusCode: 429 });
  }
}

async function incrementFollowupCount(db: Database, userId: string) {
  const [profile] = await db.select({ count: profiles.aiFollowupCountToday }).from(profiles).where(eq(profiles.id, userId));
  await db.update(profiles).set({
    aiFollowupCountToday: (profile?.count ?? 0) + 1,
  }).where(eq(profiles.id, userId));
}

async function incrementProposalCount(db: Database, userId: string) {
  const [profile] = await db.select({ count: profiles.aiProposalCountMonth }).from(profiles).where(eq(profiles.id, userId));
  await db.update(profiles).set({
    aiProposalCountMonth: (profile?.count ?? 0) + 1,
  }).where(eq(profiles.id, userId));
}

export async function generateFollowUp(
  db: Database,
  userId: string,
  clientId: string,
): Promise<{ message: string; response: AIResponse }> {
  // Check limit
  await checkFollowupLimit(db, userId);

  // Get user profile for tone + provider preference
  const [profile] = await db.select({
    aiProvider: profiles.aiProvider,
    aiTone: profiles.aiTone,
    fullName: profiles.fullName,
    serviceType: profiles.serviceType,
  }).from(profiles).where(eq(profiles.id, userId));

  if (!profile) throw Object.assign(new Error('Profile not found'), { statusCode: 404 });

  // Get client info
  const [client] = await db.select().from(clients)
    .where(and(eq(clients.id, clientId), eq(clients.userId, userId)));
  if (!client) throw Object.assign(new Error('Client not found'), { statusCode: 404 });

  // Get recent notes for context
  const recentNotes = await db.select({ content: clientNotes.content })
    .from(clientNotes)
    .where(eq(clientNotes.clientId, clientId))
    .orderBy(clientNotes.createdAt)
    .limit(5);

  const daysSilent = client.lastContactAt
    ? Math.floor((Date.now() - new Date(client.lastContactAt).getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  const provider = getProvider(profile.aiProvider ?? 'openai');

  const systemPrompt = `You are a professional follow-up message writer for freelancers. Write concise, natural messages that don't sound AI-generated.

Tone: ${client.tone ?? profile.aiTone ?? 'professional'}
Freelancer name: ${profile.fullName}
Freelancer service: ${profile.serviceType ?? 'freelance services'}`;

  const prompt = `Write a follow-up message for my client.

Client: ${client.name}${client.company ? ` (${client.company})` : ''}
Current stage: ${client.stage}
Days since last contact: ${daysSilent}
${client.lastMessageSummary ? `Last conversation: ${client.lastMessageSummary}` : ''}
${recentNotes.length > 0 ? `Recent notes:\n${recentNotes.map((n) => `- ${n.content}`).join('\n')}` : ''}

Write ONLY the message body. No subject line, no greeting prefix like "Hi [Name]," — I'll add that myself. Keep it under 150 words. Make it feel natural and human.`;

  const response = await provider.generate(prompt, {
    systemPrompt,
    maxTokens: 300,
    temperature: 0.7,
  });

  // Save as note automatically
  await db.insert(clientNotes).values({
    clientId,
    userId,
    content: response.text,
    type: 'ai_followup',
  });

  // Increment notes count and update lastContactAt
  const currentCount = client.notesCount ?? 0;
  await db.update(clients).set({
    notesCount: currentCount + 1,
    lastContactAt: new Date(),
    updatedAt: new Date(),
  }).where(eq(clients.id, clientId));

  // Increment counter
  await incrementFollowupCount(db, userId);

  return { message: response.text, response };
}

export async function generateProposalContent(
  db: Database,
  userId: string,
  data: {
    clientId: string;
    title: string;
    description: string;
  },
): Promise<{ content: ProposalAIContent; response: AIResponse }> {
  // Check limit
  await checkProposalLimit(db, userId);

  // Get user profile
  const [profile] = await db.select({
    aiProvider: profiles.aiProvider,
    aiTone: profiles.aiTone,
    fullName: profiles.fullName,
    serviceType: profiles.serviceType,
    avgHourlyRate: profiles.avgHourlyRate,
    avgProjectRate: profiles.avgProjectRate,
    currency: profiles.currency,
  }).from(profiles).where(eq(profiles.id, userId));

  if (!profile) throw Object.assign(new Error('Profile not found'), { statusCode: 404 });

  // Get client info
  const [client] = await db.select().from(clients)
    .where(and(eq(clients.id, data.clientId), eq(clients.userId, userId)));
  if (!client) throw Object.assign(new Error('Client not found'), { statusCode: 404 });

  const provider = getProvider(profile.aiProvider ?? 'openai');

  const systemPrompt = `You are a proposal writer for freelancers. Generate structured proposal content in JSON format.

Respond ONLY with valid JSON matching this structure:
{
  "sections": [{ "title": "string", "body": "string" }],
  "timeline": "string",
  "terms": "string"
}

Include 2-4 sections (e.g. Overview, Scope, Deliverables, Approach). Keep it professional but warm. Each section body should be 2-4 sentences.`;

  const prompt = `Generate a proposal for:

Project: ${data.title}
Description: ${data.description}
Client: ${client.name}${client.company ? ` (${client.company})` : ''}${client.industry ? `, industry: ${client.industry}` : ''}
Freelancer: ${profile.fullName}, ${profile.serviceType ?? 'freelance services'}
${profile.avgProjectRate ? `Typical project rate: ${profile.currency ?? 'USD'} ${profile.avgProjectRate}` : ''}
${profile.avgHourlyRate ? `Hourly rate: ${profile.currency ?? 'USD'} ${profile.avgHourlyRate}/hr` : ''}

Generate the proposal sections, timeline, and terms. Keep tone ${profile.aiTone ?? 'professional'}.`;

  const response = await provider.generate(prompt, {
    systemPrompt,
    maxTokens: 800,
    temperature: 0.6,
  });

  // Parse the JSON response
  let content: ProposalAIContent;
  try {
    // Extract JSON from response (handle markdown code blocks)
    let jsonStr = response.text.trim();
    if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    }
    content = JSON.parse(jsonStr);
  } catch {
    // If parsing fails, create a single section from the raw text
    content = {
      sections: [{ title: 'Overview', body: response.text }],
      timeline: 'To be discussed',
      terms: 'To be discussed',
    };
  }

  // Increment counter
  await incrementProposalCount(db, userId);

  return { content, response };
}

interface ProposalAIContent {
  sections: { title: string; body: string }[];
  timeline?: string;
  terms?: string;
}

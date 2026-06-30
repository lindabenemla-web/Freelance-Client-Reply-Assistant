import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export interface AnalysisResult {
  summary: string;
  questions: string[];
  redFlags: string[];
  replyDraft: string;
  nextStep: string;
  isDemo: boolean;
}

const DEMO_RESULT: AnalysisResult = {
  isDemo: true,
  summary:
    "The client needs Finnish website copy proofread and edited — AI-translated text that sounds unnatural to native speakers. They also hint at future work (ads, emails) but don't yet know the volume. They're asking for a price without providing scope details.",
  questions: [
    "How many words or pages does the website copy cover?",
    "Do you have a deadline or launch date in mind?",
    "Are the ads and emails part of this project, or a separate one later?",
    "Would you like me to suggest rewrites, or just flag issues for your team to fix?",
    "What industry is the website in — any specific tone or brand voice to follow?",
  ],
  redFlags: [
    "Scope is undefined — 'some texts' could mean 50 words or 5,000.",
    "Future work is mentioned vaguely; be careful not to underprice assuming volume that may not materialise.",
    "No budget or deadline mentioned — worth clarifying before sending a quote.",
  ],
  replyDraft: `Hi [Name],

Thanks for reaching out! Finnish copy that reads naturally is so important, and AI translation often misses the nuances that make text feel local — happy to help with that.

Before I can give you a price, it would help to know a bit more:
- How much text are we talking about roughly (word count or number of pages)?
- Is there a deadline or go-live date?
- For the ads and emails you mentioned — is that a separate project, or should I factor that in now?

Once I have those details I can send you a clear quote. Generally I charge per word or per hour for proofreading — whichever works better for you.

Looking forward to hearing more!

Best,
[Your name]`,
  nextStep:
    "Wait for the client's answers on scope and timeline before sending a quote. If they reply without volume info, send a sample rate (e.g. per 100 words) so they can estimate themselves.",
};

function buildPrompt(clientMessage: string, serviceType: string): string {
  return `You are a helpful assistant for a freelancer. Analyze the following client message and produce a structured response.

Client message:
"""
${clientMessage}
"""

${serviceType ? `Freelancer's service type: ${serviceType}` : ""}

Respond in valid JSON with exactly this structure:
{
  "summary": "1–3 sentence summary of what the client wants",
  "questions": ["question 1", "question 2", "question 3"],
  "redFlags": ["red flag or unclear point 1", "red flag 2"],
  "replyDraft": "A polite, professional but friendly reply draft the freelancer can send. Use [Name] and [Your name] as placeholders.",
  "nextStep": "One clear suggested next step for the freelancer"
}

Style guidelines:
- Simple, friendly, professional
- Not too formal
- No fluff or long explanations
- Questions should be practical and help clarify scope/budget/timeline
- Red flags should be honest but not alarmist
- Reply draft should feel human, not like a template`;
}

export async function POST(req: NextRequest) {
  const { clientMessage, serviceType } = await req.json();

  if (!clientMessage?.trim()) {
    return NextResponse.json({ error: "Client message is required" }, { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ ...DEMO_RESULT });
  }

  try {
    const client = new Anthropic({ apiKey });

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: buildPrompt(clientMessage, serviceType || ""),
        },
      ],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";

    // Extract JSON from the response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON in response");

    const parsed = JSON.parse(jsonMatch[0]);

    return NextResponse.json({ ...parsed, isDemo: false } as AnalysisResult);
  } catch (err) {
    console.error("Claude API error:", err);
    // Fall back to demo on error
    return NextResponse.json({ ...DEMO_RESULT });
  }
}

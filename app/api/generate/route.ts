import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { orgName, mission, project, budget, funderType, deadline } = await req.json();

  if (!orgName || !mission || !project) {
    return NextResponse.json({ error: "Organization name, mission, and project details are required" }, { status: 400 });
  }

  const prompt = `You are an expert nonprofit grant proposal writer. Generate a complete, compelling grant proposal based on the following information.

ORGANIZATION: ${orgName}
MISSION: ${mission}
PROJECT DETAILS: ${project}
BUDGET: ${budget || "To be determined"}
FUNDER TYPE: ${funderType || "General foundation"}
DEADLINE: ${deadline || "Not specified"}

Respond with a structured JSON object:
{
  "proposal": {
    "organizationProfile": "<2-3 sentence organization overview>",
    "needsStatement": "<compelling 3-4 paragraph needs statement that establishes urgency and problem>",
    "programDescription": "<4-5 paragraph detailed program description with clear goals and activities>",
    "evaluationPlan": "<2-3 paragraph evaluation plan with measurable outcomes and indicators>",
    "budgetNarrative": "<detailed budget narrative explaining how funds will be used>",
    "sustainabilityPlan": "<2 paragraph sustainability plan showing long-term viability>"
  },
  "funderSpecificNotes": "<notes on how this proposal is tailored to ${funderType} priorities>",
  "checklist": {
    "executiveSummary": true,
    "needsStatement": true,
    "programDescription": true,
    "evaluationPlan": true,
    "budgetNarrative": true,
    "sustainabilityPlan": true,
    "organizationalCapacity": true,
    "timeline": true
  },
  "submissionTips": [<array of 5-6 specific tips for strengthening this particular proposal>],
  "complianceNotes": "<notes on common compliance requirements for ${funderType} funders>"
}

Write in formal grant writing style. Be persuasive but honest. Return ONLY valid JSON.`;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "API key not configured" }, { status: 500 });
  }

  try {
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ error: `DeepSeek API error: ${err}` }, { status: 502 });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return NextResponse.json({ error: "No response from AI" }, { status: 502 });
    }

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      return NextResponse.json({ raw: content });
    }

    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * Student Post Compliance Service
 * Checks learner-authored post content against academic platform guidelines
 * using OpenAI GPT-4o-mini. Fail-open: any API error or timeout returns { pass: true }.
 */

export interface ComplianceResult {
  pass: boolean;
  reason?: string;
}

interface OpenAIResponse {
  choices: Array<{
    message: { content: string };
  }>;
}

interface ComplianceJson {
  pass: boolean;
  reason?: string;
}

export async function checkCompliance(content: string): Promise<ComplianceResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000); // 8-second hard timeout — fail-open

  try {
    const response = await fetch(
      `${process.env.AI_INTEGRATIONS_OPENAI_BASE_URL}/chat/completions`,
      {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.AI_INTEGRATIONS_OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: `You are a content compliance checker for an academic learning platform called EXP.
Evaluate the student post below and decide if it violates platform guidelines.

Flag and REJECT posts that contain:
- Profanity or foul language
- Sexual content of any kind
- Hate speech, discrimination, or slurs
- Bullying, harassment, or personal attacks
- Threats of violence or self-harm
- Content entirely irrelevant to education, academic discourse, or career development (spam)

Allow:
- Academic debate and disagreement
- Career and industry discussions
- Study struggles and venting (as long as no foul language or attacks)
- Constructive criticism

Return ONLY a JSON object:
{
  "pass": boolean,
  "reason": string   // one of: "profanity", "sexual_content", "hate_speech", "harassment", "violence", "spam", or "" if pass=true
}`,
            },
            {
              role: "user",
              content: `Student post:\n\n"${content}"`,
            },
          ],
          max_tokens: 80,
          response_format: { type: "json_object" },
        }),
      }
    );

    clearTimeout(timer);

    if (!response.ok) {
      console.error("[compliance] OpenAI API error:", response.status);
      return { pass: true };
    }

    const data = (await response.json()) as OpenAIResponse;
    const raw = JSON.parse(data.choices[0].message.content) as ComplianceJson;
    return {
      pass: raw.pass === true,
      reason: raw.reason || undefined,
    };
  } catch (err) {
    clearTimeout(timer);
    console.error("[compliance] check failed, failing open:", err);
    return { pass: true };
  }
}

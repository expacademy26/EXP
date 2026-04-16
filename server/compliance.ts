/**
 * Student Post Compliance Service
 * Checks learner-authored post content against academic platform guidelines
 * using OpenAI GPT-4o-mini. Fail-open: any API error returns { pass: true }.
 */

export interface ComplianceResult {
  pass: boolean;
  reason?: string;
}

export async function checkCompliance(content: string): Promise<ComplianceResult> {
  try {
    const response = await fetch(
      `${process.env.AI_INTEGRATIONS_OPENAI_BASE_URL}/chat/completions`,
      {
        method: "POST",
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

    if (!response.ok) {
      console.error("[compliance] OpenAI API error:", response.status);
      return { pass: true };
    }

    const data = (await response.json()) as any;
    const raw = JSON.parse(data.choices[0].message.content);
    return {
      pass: raw.pass === true,
      reason: raw.reason || undefined,
    };
  } catch (err) {
    console.error("[compliance] check failed, failing open:", err);
    return { pass: true };
  }
}

import { Injectable } from "@nestjs/common";

@Injectable()
export class AiService {
  async summarize(text: string): Promise<string> {
    return this.ask(
      "Summarize this community discussion in 3 concise sentences.",
      text
    );
  }

  async moderate(text: string) {
    const result = await this.ask(
      'Classify this content as "safe", "spam", or "abusive". Return only the label.',
      text
    );

    const label = result.toLowerCase().trim();
    return {
      label: ["safe", "spam", "abusive"].includes(label)
        ? label
        : "review",
      needsReview: label !== "safe"
    };
  }

  private async ask(instruction: string, content: string) {
    const apiKey = process.env.OPENAI_API_KEY;
    const model = process.env.OPENAI_MODEL;

    if (!apiKey || !model) {
      throw new Error("AI configuration is missing");
    }

    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: instruction },
            { role: "user", content: content.slice(0, 12000) }
          ],
          temperature: 0.2
        })
      }
    );

    if (!response.ok) {
      throw new Error(`AI request failed: ${response.status}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() || "";
  }
}

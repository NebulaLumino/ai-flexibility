import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { tightAreas, activityType, fitnessLevel, frequency, goals } = await req.json();

    if (!tightAreas || !goals) {
      return NextResponse.json({ error: "Tight areas and goals are required." }, { status: 400 });
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: "https://api.deepseek.com/v1",
    });

    const systemPrompt = "You are an expert flexibility coach, physical therapist, and movement specialist. Create detailed stretching and mobility programs.";

    const userPrompt = `Create a comprehensive flexibility and mobility routine based on:

- Areas of Tightness: ${tightAreas}
- Primary Activity / Sport: ${activityType || "Not specified"}
- Fitness Level: ${fitnessLevel}
- Available Time per Session: ${frequency} minutes
- Goals: ${goals}

Please provide:

1. **Assessment Summary** — Based on tight areas "${tightAreas}" and activity "${activityType || 'general'}", identify the most likely underlying causes (e.g., overuse, sedentary posture, muscle imbalances).
2. **Mobility vs. Flexibility Distinction** — Explain whether the focus should be on dynamic mobility work, static stretching, or both for these areas.
3. **Session Structure** — For a ${frequency}-minute session, structure it:
   - Warm-up / movement prep (first 3-5 min)
   - Dynamic mobility work (5-10 min)
   - Target stretches for: ${tightAreas}
   - Cool-down / relaxation
4. **Exercise Library for Each Tight Area** — For each area listed in "${tightAreas}":
   - Exercise name
   - Type (dynamic mobility, static stretch, PNF/contract-relax, active release)
   - Hold time (seconds)
   - Sets and repetitions
   - Progression to more advanced variation
5. **Hold Time & Frequency Guidelines** — Research-backed recommendations for:
   - Optimal hold time (15s, 30s, 60s?)
   - Number of sets per stretch
   - Frequency per week
   - When to hold longer vs. multiple shorter holds
6. **Sport-Specific Mobility** — Based on ${activityType || "general activity"}, what joint ranges are most important to maintain?
7. **Foam Rolling & Myofascial Release** — Recommended areas and techniques for foam rolling to complement stretching.
8. **Progression Plan** — Over 4-8 weeks, how should the routine progress in terms of hold time, range of motion depth, and difficulty?
9. **Daily vs. Session-Based Approach** — Whether to do short daily mobility snacks vs. longer sessions ${frequency} minutes.
10. **Red Flags** — When tightness requires medical evaluation vs. when it can be addressed with stretching alone.

Format with clear exercise tables and timing details. Be specific with hold times, sets, and progression cues.`;

    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 3000,
    });

    const output = completion.choices[0]?.message?.content || "No response generated.";

    return NextResponse.json({ output });
  } catch (error: any) {
    console.error("DeepSeek API error:", error?.message || error);
    return NextResponse.json(
      { error: "Failed to generate flexibility routine. Please try again." },
      { status: 500 }
    );
  }
}

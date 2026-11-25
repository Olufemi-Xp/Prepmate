import { NextRequest, NextResponse } from "next/server";

const PEDAGOGICAL_GUIDELINES: Record<string, string> = {
  primary_1_3:
    "TARGET AUDIENCE: Primary 1 to 3 (Early Elementary, Ages 6–9).\n" +
    "PEDAGOGICAL RULES:\n" +
    "- Use short, clear sentences and foundational vocabulary.\n" +
    "- Explain every concept using concrete, everyday analogies (animals, nature, food, games).\n" +
    "- The Lesson Note must be friendly, conversational, and broken into 3 clear steps.\n" +
    "- The Summary must be 3 to 4 simple, memorable bullet points.\n" +
    "- The Class Exercise must be an active, hands-on visual or classroom activity.\n" +
    "- The Assignment must have 3 simple drawing or fill-in-the-blank questions.",
  primary_4_6:
    "TARGET AUDIENCE: Primary 4 to 6 (Upper Elementary, Ages 9–12).\n" +
    "PEDAGOGICAL RULES:\n" +
    "- Use clear step-by-step reasoning with introductory technical terms explained simply.\n" +
    "- Include real-world problem-solving examples.\n" +
    "- The Lesson Note must have clear sub-sections with bold headings.\n" +
    "- The Summary must highlight the core definition, rule, and 3 key takeaways.\n" +
    "- The Class Exercise must feature structured pair-work or small group problem sets.\n" +
    "- The Assignment must feature 4 short-answer questions plus 1 real-world scenario question.",
  secondary_1_3:
    "TARGET AUDIENCE: Junior Secondary 1 to 3 (Ages 12–15).\n" +
    "PEDAGOGICAL RULES:\n" +
    "- Use formal academic and scientific terminology with systematic definitions.\n" +
    "- Focus on cause-and-effect relationships, mechanisms, and analytical problem-solving.\n" +
    "- The Lesson Note must provide thorough conceptual coverage formatted in markdown.\n" +
    "- The Summary must be an executive review guide of formulas, theorems, and definitions.\n" +
    "- The Class Exercise must test critical thinking with multi-part comprehension questions.\n" +
    "- The Assignment must include curriculum-aligned homework problems with varying difficulty.",
  secondary_4_6:
    "TARGET AUDIENCE: Senior Secondary 1 to 3 (Ages 15–18).\n" +
    "PEDAGOGICAL RULES:\n" +
    "- Use rigorous academic prose aligned with senior secondary and exam standards.\n" +
    "- Incorporate deep theoretical explanations, derivations, and structured analysis.\n" +
    "- The Lesson Note must be thorough with detailed sub-modules and discussion prompts.\n" +
    "- The Summary must be a comprehensive syllabus revision guide.\n" +
    "- The Class Exercise must simulate timed exam-style evaluation tasks.\n" +
    "- The Assignment must feature challenging multi-step application problems and essay prompts.",
};

function buildFallbackModules(
  gradeLevel: string,
  customContext: string,
  fileName?: string | null
) {
  let rawTopic = (customContext || "").trim();
  if (!rawTopic && fileName) {
    rawTopic = fileName.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");
  }
  if (!rawTopic) {
    rawTopic = "Core Curriculum Lesson";
  }

  // Extract a clean title from the first sentence or line
  const firstLine = rawTopic.split(/[\n.!?]/)[0].trim();
  const cleanTitle =
    firstLine.replace(/^(topic|subject|title)\s*:\s*/i, "").slice(0, 75) ||
    "Structured Lesson Plan";
  const formattedGrade = gradeLevel.replace(/_/g, " ").toUpperCase();

  return {
    title: `${cleanTitle}`,
    lesson_note:
      `### Learning Objectives\n` +
      `- Define and explain the core concepts of **${cleanTitle}** appropriate for ${formattedGrade}.\n` +
      `- Identify practical, real-world applications and underlying principles of the topic.\n` +
      `- Demonstrate comprehension through guided classroom inquiry and structured exercises.\n\n` +
      `### Core Concept Explanation\n` +
      `**${cleanTitle}** is an essential curriculum topic designed to build foundational understanding and analytical skills. ` +
      (customContext
        ? `Based on the lesson focus (*${customContext}*), students will explore the key definitions, mechanisms, and step-by-step processes involved.\n\n`
        : `Students will explore the key definitions, mechanisms, and step-by-step processes involved in **${cleanTitle}**.\n\n`) +
      `### Step-by-Step Classroom Walkthrough\n` +
      `1. **Introduction & Hook (10 mins):** Begin with a relatable real-life example or visual demonstration of **${cleanTitle}** to activate prior knowledge.\n` +
      `2. **Direct Instruction & Guided Inquiry (15 mins):** Break down the primary terminology, core rules, and worked examples on the board while checking for student understanding.\n` +
      `3. **Collaborative Synthesis (10 mins):** Walk through common misconceptions and connect the lesson concepts to practical daily observations.`,
    summary:
      `• **Topic Focus:** ${cleanTitle}\n` +
      `• **Grade Tier:** ${formattedGrade}\n` +
      `• **Key Principle:** Understanding the core definitions, structure, and real-world applications of ${cleanTitle}.\n` +
      `• **Revision Tip:** Review the step-by-step walkthrough and key terminology before starting the independent assignment.\n` +
      `• **Source Material:** ${fileName || "Teacher Topic Notes"}`,
    class_exercise:
      `**In-Class Collaborative Activity (15 Minutes)**\n\n` +
      `1. **Group / Pair Task:** Divide students into pairs to summarize the main stages or concepts of **${cleanTitle}** in their own words and share one practical example with the class.\n` +
      `2. **Comprehension Check Questions:**\n` +
      `   - **Question 1:** State the primary definition and purpose of ${cleanTitle}.\n` +
      `   - **Question 2:** List two key factors or steps discussed during today's lesson walkthrough.\n` +
      `   - **Question 3 (Critical Thinking):** How does ${cleanTitle} apply to everyday life or our immediate environment?`,
    assignment:
      `**Take-Home Assignment (Due Next Class)**\n\n` +
      `1. Write a clear 3-sentence explanation of **${cleanTitle}** using your own words.\n` +
      `2. Identify and describe two real-world examples that illustrate how **${cleanTitle}** works in practice.\n` +
      `3. Complete a short reflection or diagram in your notebook showing the key components covered in today's lesson.`,
  };
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const gradeLevel = (formData.get("grade_level") as string) || "primary_4_6";
    const inputType = (formData.get("input_type") as string) || "text";
    const customContext = ((formData.get("custom_context") as string) || "").trim();
    const file = formData.get("file") as File | null;

    const hasFile = Boolean(file && file.name);
    const hasText = customContext.length >= 5;

    if (!hasFile && !hasText) {
      return NextResponse.json(
        {
          status: "error",
          data: null,
          error:
            "Must provide an input source: either an uploaded document or topic notes of at least 5 characters.",
        },
        { status: 422 }
      );
    }

    let fileBytes: Buffer | null = null;
    let fileMimeType: string | null = null;
    let fileName: string | null = null;
    let inputMetadata: Record<string, unknown> = {};

    if (hasFile && file) {
      fileName = file.name;
      fileMimeType = file.type || "application/octet-stream";
      const arrayBuffer = await file.arrayBuffer();
      fileBytes = Buffer.from(arrayBuffer);
      inputMetadata = {
        filename: fileName,
        mime_type: fileMimeType,
        size_bytes: fileBytes.length,
      };
    }

    const guidelines =
      PEDAGOGICAL_GUIDELINES[gradeLevel] || PEDAGOGICAL_GUIDELINES.primary_4_6;

    const systemPrompt = `You are PrepMate, a master curriculum architect and expert pedagogical assistant for primary and secondary educators.
Your task is to analyze curriculum input and generate a complete, classroom-ready 4-module lesson plan.

You MUST respond strictly with a valid JSON object with EXACTLY these five keys:
1. "title": A concise, engaging topic title for the lesson (string).
2. "lesson_note": The complete, structured teaching note in clean Markdown (including learning objectives, concept explanation, worked examples, and teaching tips).
3. "summary": Concise, high-retention takeaway points for student notes and whiteboard handouts.
4. "class_exercise": Interactive, engaging in-class activities, pair challenges, or comprehension questions with clear teacher guidelines.
5. "assignment": Differentiated take-home homework problem sets.

${guidelines}

CRITICAL: Return ONLY raw, parseable JSON. Do NOT include markdown code fences around the JSON output.`;

    const contextPrompt = `Target Grade Tier: ${gradeLevel}\nTeacher Instructions & Topic Context: ${
      customContext ||
      `Extract topic and key concepts from attached curriculum material (${fileName || "document"}).`
    }`;

    let userContent: unknown = contextPrompt;
    if (fileBytes && fileMimeType && fileMimeType.startsWith("image/")) {
      const base64Image = fileBytes.toString("base64");
      userContent = [
        { type: "text", text: contextPrompt },
        {
          type: "image_url",
          image_url: {
            url: `data:${fileMimeType};base64,${base64Image}`,
            detail: "high",
          },
        },
      ];
    }

    const apiKey =
      process.env.OPENROUTER_API_KEY ||
      process.env.NEXT_PUBLIC_OPENROUTER_API_KEY ||
      "";
    const model =
      process.env.OPENROUTER_MODEL || "meta-llama/llama-3.3-70b-instruct";

    let modules = null;

    if (apiKey && !apiKey.includes("placeholder")) {
      const modelsToTry = [model, "openrouter/free"];
      for (const candidateModel of modelsToTry) {
        try {
          const response = await fetch(
            "https://openrouter.ai/api/v1/chat/completions",
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
                "HTTP-Referer": "https://prepmate-jxmm.vercel.app",
                "X-Title": "PrepMate",
              },
              body: JSON.stringify({
                model: candidateModel,
                messages: [
                  { role: "system", content: systemPrompt },
                  { role: "user", content: userContent },
                ],
                response_format: { type: "json_object" },
                temperature: 0.3,
                max_tokens: 2500,
              }),
            }
          );

          if (response.ok) {
            const data = await response.json();
            const messageObj = data?.choices?.[0]?.message || {};
            let rawContent = (
              messageObj.content ||
              messageObj.reasoning ||
              ""
            ).trim();

            if (rawContent.includes("```")) {
              rawContent = rawContent
                .split("\n")
                .filter((line: string) => !line.trim().startsWith("```"))
                .join("\n")
                .trim();
            }

            const parsed = JSON.parse(rawContent);
            if (parsed && parsed.lesson_note) {
              modules = {
                title: parsed.title || "Untitled Lesson Plan",
                lesson_note: parsed.lesson_note,
                summary: parsed.summary || "",
                class_exercise: parsed.class_exercise || "",
                assignment: parsed.assignment || "",
              };
              break;
            }
          }
        } catch (err) {
          console.warn(
            `[API Generate] OpenRouter candidate ${candidateModel} notice:`,
            err
          );
        }
      }
    }

    if (!modules) {
      modules = buildFallbackModules(gradeLevel, customContext, fileName);
    }

    const nowIso = new Date().toISOString();
    const planId = crypto.randomUUID();

    const planResponse = {
      id: planId,
      user_id: "00000000-0000-0000-0000-000000000000",
      title: modules.title,
      grade_level: gradeLevel,
      input_type: inputType,
      input_metadata: inputMetadata,
      lesson_note: modules.lesson_note,
      summary: modules.summary,
      class_exercise: modules.class_exercise,
      assignment: modules.assignment,
      created_at: nowIso,
      updated_at: nowIso,
    };

    return NextResponse.json({
      status: "success",
      data: planResponse,
      error: null,
    });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to generate lesson plan.";
    return NextResponse.json(
      {
        status: "error",
        data: null,
        error: msg,
      },
      { status: 500 }
    );
  }
}

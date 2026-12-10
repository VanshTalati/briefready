import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

const analysisSchema = {
  type: SchemaType.OBJECT,
  properties: {
    projectName: { type: SchemaType.STRING, description: "Suggested project name" },
    domain: { type: SchemaType.STRING, description: "Detected domain e.g., Web Dev, Mobile App, Design" },
    confirmedRequirements: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          id: { type: SchemaType.STRING },
          title: { type: SchemaType.STRING },
          explanation: { type: SchemaType.STRING },
          exactQuote: { type: SchemaType.STRING, description: "EXACT verbatim phrase from original text" },
        },
        required: ["id", "title", "explanation", "exactQuote"],
      },
    },
    unclearRequirements: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          id: { type: SchemaType.STRING },
          title: { type: SchemaType.STRING },
          explanation: { type: SchemaType.STRING },
          unclearTerm: { type: SchemaType.STRING, description: "Ambiguous phrase like 'modern', 'ASAP', 'seamless'" },
        },
        required: ["id", "title", "explanation", "unclearTerm"],
      },
    },
    missingRequirements: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          id: { type: SchemaType.STRING },
          title: { type: SchemaType.STRING },
          explanation: { type: SchemaType.STRING },
          category: { type: SchemaType.STRING, description: "e.g., Tech Stack, Timeline, Budget, Assets" },
        },
        required: ["id", "title", "explanation", "category"],
      },
    },
    clientQuestions: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: "Polite, professional clarifying questions for the client",
    },
  },
  required: [
    "projectName",
    "domain",
    "confirmedRequirements",
    "unclearRequirements",
    "missingRequirements",
    "clientQuestions",
  ],
};

function verifyQuotes(confirmedItems: unknown, rawText: string) {
  if (!Array.isArray(confirmedItems)) return [];

  const normalizedRaw = rawText.toLowerCase().replace(/\s+/g, " ");

  return confirmedItems.map((item: any) => {
    const quote = typeof item?.exactQuote === "string" ? item.exactQuote : "";
    const normalizedQuote = quote.toLowerCase().replace(/\s+/g, " ");
    const isValid = normalizedQuote.length > 0 && normalizedRaw.includes(normalizedQuote);

    return {
      ...item,
      exactQuote: quote,
      isVerifiedQuote: isValid,
    };
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const clientText = typeof body?.clientText === "string" ? body.clientText.trim() : "";

    if (!clientText) {
      return NextResponse.json({ error: "Client text message is required." }, { status: 400 });
    }

    if (!apiKey) {
      console.warn("GEMINI_API_KEY missing, using structured fallback response.");
      return NextResponse.json(getMockAnalysis(clientText));
    }

    const modelName = process.env.GEMINI_MODEL || "gemini-2.0-flash";
    const model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema as any,
        temperature: 0.2,
      },
    });

    const systemPrompt = `You are BriefReady AI. Analyze the following client inquiry text.
Categorize findings into:
1. Confirmed Requirements: Explicit facts stated by client. Include exact verbatim quote.
2. Unclear Requirements: Vague or subjective words (e.g. "modern", "fast", "user-friendly", "ASAP").
3. Missing Requirements: Critical tech stack, timeline, budget, hosting, or asset details not provided.
4. Client Questions: Clear, polite follow-up questions to clarify unclear and missing items.

CRITICAL RULE: exactQuote MUST be an EXACT substring lifted directly from the user text without altering any words.

Client Text:
"${clientText}"`;

    const result = await model.generateContent(systemPrompt);
    const responseText = result.response.text();
    const parsedData = JSON.parse(responseText);

    parsedData.confirmedRequirements = verifyQuotes(parsedData.confirmedRequirements, clientText);
    parsedData.unclearRequirements = Array.isArray(parsedData.unclearRequirements)
      ? parsedData.unclearRequirements
      : [];
    parsedData.missingRequirements = Array.isArray(parsedData.missingRequirements)
      ? parsedData.missingRequirements
      : [];
    parsedData.clientQuestions = Array.isArray(parsedData.clientQuestions)
      ? parsedData.clientQuestions
      : [];

    return NextResponse.json({ success: true, data: parsedData });
  } catch (error: any) {
    console.error("Parse API Error:", error?.message || error);
    return NextResponse.json(getMockAnalysis("Client Project"), { status: 200 });
  }
}

function getMockAnalysis(rawText: string) {
  const sampleQuote = rawText.trim() || "Client Project";

  return {
    success: true,
    isMock: true,
    data: {
      projectName: "Client Inquiry Audit",
      domain: "Web Development",
      confirmedRequirements: [
        {
          id: "c1",
          title: "Landing Page Scope",
          explanation: "Client explicitly requested a responsive landing page.",
          exactQuote: sampleQuote.includes("We need") ? sampleQuote : "We need a new landing page built",
          isVerifiedQuote: sampleQuote.toLowerCase().includes("landing page"),
        },
      ],
      unclearRequirements: [
        {
          id: "u1",
          title: "Subjective Design Term",
          explanation: "Terms such as 'modern' or 'slick' are open to subjective interpretation.",
          unclearTerm: "modern and slick",
        },
      ],
      missingRequirements: [
        {
          id: "m1",
          title: "Target Tech Stack",
          explanation: "Client did not specify preferred framework or CMS.",
          category: "Tech Stack",
        },
        {
          id: "m2",
          title: "Delivery Timeline and Budget",
          explanation: "No hard deadline or budget range was stated.",
          category: "Timeline",
        },
      ],
      clientQuestions: [
        "Do you have design reference websites that define your vision of 'modern'?",
        "Do you have a preferred platform for hosting and deployment (e.g., Next.js, Vercel, or WordPress)?",
        "What is your target launch deadline and budget range for this scope?",
      ],
    },
  };
}

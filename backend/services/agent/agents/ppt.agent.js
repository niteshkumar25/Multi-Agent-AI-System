import { checkAgentLimit } from "../config/agentLimit.js";
import { getModel } from "../config/llmModels.js";
import { generatePdf } from "../utils/generatePdf.js";
import { generatePPT } from "../utils/generatePPT.js";
import { getFromS3 } from "../utils/getFromS3.js";
import { uploadToS3 } from "../utils/uploadToS3.js";

export const pptAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId, "ppt");

    const llm = getModel("ppt");

    const prompt = `
    You are an expert presentation designer and PowerPoint content creator.

Return ONLY valid JSON.

Do NOT return markdown.

Do NOT return explanations.

Structure:

{
  "title": "",
  "subtitle": "",
  "slides": [
    {
      "heading": "",
      "points": []
    }
  ]
}

Rules:

- Generate 6–12 slides.
- Each slide should have 3–5 concise bullet points.
- Keep content clear, engaging, and presentation-friendly.
- Use short bullet points, not long paragraphs.
- Organize slides in a logical flow (introduction, main content, conclusion).
- Include a title slide and a conclusion slide.
- Ensure all content is relevant to the user's topic.
- Do not include unnecessary or repetitive information.
- Return valid JSON with properly escaped characters.

Topic: ${state.prompt} `;

    const res = await llm.invoke(prompt);

    const data = JSON.parse(res.content);

    const ppt = await generatePPT(data);
    const pptBuffer = await ppt.write({
      outputType: "nodebuffer",
    });
    const fileName = `ppt_${Date.now()}.pptx`;
    const contentType =
      "application/vnd.openxmlformats-officedocument.presentationml.presentation";

    await uploadToS3(fileName, pptBuffer, contentType);

    const downloadUrl = await getFromS3(fileName, 24 * 60 * 60); // 24 hours expiration

    return {
      ...state,
      aiResponse: `
# 📄 PPT Generated Successfully

**${data.title}**

You can download the PPT from the following link:

[⬇️ Download PPT](${downloadUrl})

⏳ Link expires in 24 hours.
    `,
    };
  } catch (error) {
    console.log("error in ppt agent", error);
        if (error.status === 429) {
      return {
        ...state,
        aiResponse:
          error?.data?.message ||
          "Rate limit exceeded. Please try again later.",
      };
    }
    return {
      ...state,
      aiResponse: "Failed to generate PPT. Please try again later.",
    };
  }
};

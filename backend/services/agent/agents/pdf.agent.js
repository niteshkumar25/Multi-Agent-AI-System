import { checkAgentLimit } from "../config/agentLimit.js";
import { getModel } from "../config/llmModels.js";
import { generatePdf } from "../utils/generatePdf.js";
import { getFromS3 } from "../utils/getFromS3.js";
import { uploadToS3 } from "../utils/uploadToS3.js";

export const pdfAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId, "pdf");

    const llm = getModel("pdf");

    const prompt = `
    You are an expert document writer.

Return ONLY valid JSON.

Do NOT return markdown.

Do NOT return explanations.

Structure:

{

"title":"",

"subtitle":"",

"sections":[{['heading":"","points":[]}]

}

1

Generate 4-8 sections.

Each section should have 3-6 concise bullet points.

Topic: ${state.prompt} `;

    const res = await llm.invoke(prompt);

    const data = JSON.parse(res.content);

    const pdfBuffer = await generatePdf(data);
    const fileName = `pdf_${Date.now()}.pdf`;
    const contentType = "application/pdf";

    await uploadToS3(fileName, pdfBuffer, contentType);

    const downloadUrl = await getFromS3(fileName, 24 * 60 * 60); // 24 hours expiration

    return {
      ...state,
      aiResponse: `
# 📄 PDF Generated Successfully

**${data.title}**

You can download the PDF from the following link:

[⬇️ Download PDF](${downloadUrl})

⏳ Link expires in 24 hours.
    `,
    };
  } catch (error) {
    console.log("error in pdf agent", error);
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
      aiResponse: "Failed to generate PDF. Please try again later.",
    };
  }
};

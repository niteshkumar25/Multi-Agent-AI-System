import { getModel } from "../config/llmModels.js";
import fs from "fs/promises";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { checkAgentLimit } from "../config/agentLimit.js";

export const imageAnalyzerAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId, "imageAnalyzer");
    const llm = getModel("imageAnalyzer");
    const imageBuffer = await fs.readFile(state.file.path);
    const base64Image = await imageBuffer.toString("base64");

    const messages = [
      new SystemMessage(`
            Your a Multi Agent image Analyzer agent.

            Rules:
            - Analyze the image and provide a detailed description of its content.
            - If the image contains text, extract and provide the text content.
            - If the image is a chart or graph, describe the data and trends shown.
            - If the image is a photograph, describe the scene, objects, and any notable features.
            - Provide your response in a clear and concise manner, using Markdown formatting where appropriate.
            - Do not make assumptions about the image content; only describe what is visible.
            - If the image is not clear or is ambiguous, state that you cannot provide a detailed analysis.
            - Do not Hallucinate.
            `),
      new HumanMessage({
        content: [
          {
            type: "text",

            text:
              state.prompt ||
              `Analyze the following image and provide a detailed description of its content.`,
          },

          {
            type: "image_url",
            image_url: {
              url: `data:${state.file.mimetype};base64,${base64Image}`,
            },
          },
        ],
      }),
    ];

    const response = await llm.invoke(messages);

    return {
      ...state,
      aiResponse: response.content,
    };
  } catch (error) {
    console.error("Error in imageAnalyzerAgent:", error);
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
      aiResponse:
        "Failed to analyze the image. Please try again or provide a different image.",
    };
  } finally {
    await fs.unlink(state.file.path);
  }
};

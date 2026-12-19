import axios from "axios";
import { getFromS3 } from "../utils/getFromS3.js";
const { uploadToS3 } = await import("../utils/uploadToS3.js");
import { getModel } from "../config/llmModels.js";
import generateImage from "../utils/imageApi.js";
import { checkAgentLimit } from "../config/agentLimit.js";

export const vision = async (state) => {
  try {
    await checkAgentLimit(state.userId, "vision");
    const llm = getModel("vision");
    const res = await llm.invoke(`
        You are an elite AI image prompt engineer.

Convert the user request into a highly detailed image generation prompt.

Requirements:

- Cinematic lighting

Professional composition

Ultra realistic

- High detail

Beautiful color palette

Sharp focus

8K quality

Photorealistic

- Depth of field

Professional photography

Stunning visuals

Return only the image prompt.

User Request: ${state.prompt}
        
        
        `);

    const prompt = res.content.trim();
    const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}`;

    // const ImageResponse = await generateImage(imageUrl)
    const ImageResponse = await axios.get(imageUrl, {
      responseType: "arraybuffer",
    });

    const imageBuffer = Buffer.from(ImageResponse.data);
    const fileName = `image_${Date.now()}.png`;
    const contentType = "image/png";

    const uploadedFileName = await uploadToS3(
      fileName,
      imageBuffer,
      contentType,
    );
    const downloadUrl = await getFromS3(uploadedFileName, 24 * 60 * 60); // 24 hours expiration

    return {
      ...state,
      aiResponse: `
# 🖼️ Image Generated Successfully

![Generated Image](${downloadUrl})

[⬇️ Download Image](${downloadUrl})

⏳ Link expires in 10 minutes.
`,
    };
  } catch (error) {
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
      aiResponse: "Failed to generate image. Please try again later.",
    };
  }
};

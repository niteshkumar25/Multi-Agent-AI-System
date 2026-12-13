import axios from "axios";

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export default async function generateImage(imageUrl, maxRetries = 3) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await axios.get(imageUrl, {
        responseType: "arraybuffer",
        timeout: 120000,
      });

      return response.data;

    } catch (error) {
      const status = error.response?.status;

      if (
        (status === 503 || status === 429) &&
        attempt < maxRetries - 1
      ) {
        const retryAfter = Number(
          error.response.headers["retry-after"]
        );

        const delay = retryAfter
          ? retryAfter * 1000
          : 2000 * (attempt + 1);

        console.log(`Retrying image generation in ${delay}ms`);

        await sleep(delay);
        continue;
      }

      throw error;
    }
  }
}
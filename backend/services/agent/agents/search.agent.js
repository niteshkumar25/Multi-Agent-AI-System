import { checkAgentLimit } from "../config/agentLimit.js";
import { searchTool } from "../config/tavily.js";

export const searchAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId, "search");

    const results = await searchTool.invoke({
      query: state.prompt,
    });

    return {
      ...state,
      searchResults: results,
      images: results.images,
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
    console.log("error in search agent", error);
    return {
      ...state,
      searchResults: [],
      images: [],
    };
  }
};

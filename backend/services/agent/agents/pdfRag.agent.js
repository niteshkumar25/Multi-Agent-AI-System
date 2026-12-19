import fs from "fs/promises";
import { getModel } from "../config/llmModels.js";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";

import vectorStore from "../config/vectorDb.js";

import { PDFParse } from "pdf-parse";
import { checkAgentLimit } from "../config/agentLimit.js";
export const pdfRagAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId, "pdfRag");
    const buffer = await fs.readFile(state.file.path);
    const pdfData = new PDFParse({
      data: buffer,
    });

    const resultText = (await pdfData.getText()).text;

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });
    const docs = await splitter.createDocuments([resultText]);

    const collectionName = `pdf_${Date.now()}`;

    const store = await vectorStore.createDocuments(docs, collectionName);

    const relaventDocs = await store.similaritySearch(state.prompt, 5);

    const context = relaventDocs.map((doc) => doc.pageContent).join("\n\n");

    const llm = getModel("pdfRag");

    const messages = [
      new SystemMessage(`
        You are a Multi Agent PDF RAG agent.

        Rules:
        - Use the provided context to answer the user's question.
        - If the context does not contain the answer, respond with "I don't know."
        - Provide your response in a clear and concise manner, using Markdown formatting where appropriate.
        - Do not make assumptions about the context; only use the information provided.
        - If the context is not clear or is ambiguous, state that you cannot provide a detailed answer.
        `),
      new HumanMessage(
        `
            Context: 

            ${context}

            Question: ${state.prompt}    
            
            `,
      ),
    ];

    const response = await llm.invoke(messages);

    return {
      ...state,
      aiResponse: response.content,
    };
  } catch (error) {
    console.error("Error in pdfRagAgent:", error);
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
        "Failed to process the PDF. Please try again or provide a different PDF.",
    };
  } finally {
    await fs.unlink(state.file.path);
  }
};

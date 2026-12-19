import { ChatGroq } from "@langchain/groq"
import { ChatGoogleGenerativeAI } from "@langchain/google-genai"
import { ChatOpenRouter } from "@langchain/openrouter"
import dotenv from "dotenv";
dotenv.config();


const groq = new ChatGroq({
    model: "openai/gpt-oss-120b",
    apiKey:process.env.GROQ_API_KEY,
    temperature: 0.7,
    // maxTokens: 2048,                     // ← Critical: enough for reasoning + output
    // reasoningEffort: "low",
})


const gemini = new ChatGoogleGenerativeAI({
    model: "gemini-3.8-flash",
    apiKey:process.env.GOOGLE_API_KEY
})



const openRouter = new ChatOpenRouter({
    model: "deepseek/deepseek-chat",
    temperature: 0,
    maxTokens: 2048,


})


export const getModel = (agent) =>{
    switch (agent) {
        case "chat":
            return groq
        case "search":
            return groq
        case "coding":
            return openRouter  
        case "imageAnalyzer":
            return gemini  
        default:
            return groq;
    }
}

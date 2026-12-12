import axios from "axios"
import { graph } from "../graph/graph.js"
import { addMessage } from "../config/memory.js"
export const agent = async (req,res)=>{
    try {
        const {prompt, conversationId,agent} = req.body

        console.log("agent", agent)

      
       let data =  await axios.post(`${process.env.CHATSERVICE_URL}/save-message`,{
            conversationId,
            role:"user",
            content:prompt
        })        

        const result = await graph.invoke({
            prompt,conversationId,agent

        })

        const response = result.aiResponse
        const images = result.images || []

         await addMessage(conversationId,"user", prompt) 

         await addMessage(conversationId,"assistant", response)

        await axios.post(`${process.env.CHATSERVICE_URL}/save-message`,{
            conversationId,
            role:"assistant",
            content:response,
            images:images,
            artifacts:result?.artifacts
        })


        return res.status(200).json({
            answer:response,
            images:images,
            artifacts:result?.artifacts
        })

    } catch (error) {
        console.log(error);
        
        return res.status(500).json({message:"internal error"})
    }
}
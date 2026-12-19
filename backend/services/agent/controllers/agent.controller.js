import axios from "axios"
import { graph } from "../graph/graph.js"
import { addMessage } from "../config/memory.js"
export const agent = async (req,res,next)=>{
    try {
        const {prompt, conversationId,agent} = req.body

        console.log("file", req?.file)
        // console.log("request", req)


        const file = req.file

        console.log("agent", agent)

      
       let data =  await axios.post(`${process.env.CHATSERVICE_URL}/save-message`,{
            conversationId,
            role:"user",
            content:prompt
        })        

        const result = await graph.invoke({
            prompt,conversationId,agent,file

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
        console.log("Error in agent controller:", error);
        next(error)
    }
}
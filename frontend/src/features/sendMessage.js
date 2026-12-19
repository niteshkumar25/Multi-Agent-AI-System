import api from "../../utils/axios";

// const sendMessage = async (payload) => {
//   try {
//     const { data } = await api.post(
//       "/agent/chat",
//       payload
//     );


//     console.log("data", data);
    

//     return data;
//   } catch (error) {
//     console.error(
//       "Error sending message:",
//       error
//     );

//     throw error;
//   }
// };

// export default sendMessage;

const sendMessage = async ({ conversationId, prompt, agent, file }) => {
  const formData = new FormData();

  formData.append("conversationId", conversationId);
  formData.append("prompt", prompt);

  if (agent) {
    formData.append("agent", agent);
  }

  if(file){
    formData.append("file", file);
  }

  const response = await api.post(
    "/agent/chat",
    formData
  );

  return response.data;
};

export default sendMessage;
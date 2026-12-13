import { s3 } from "../config/s3.js";
import { PutObjectCommand } from "@aws-sdk/client-s3";



export const uploadToS3 = async (fileName, buffer, contentType) => {
try{
    await s3.send(
       new PutObjectCommand({
       Bucket: process.env.AWS_BUCKET_NAME,
       Body:buffer,
       Key:fileName,
       ContentType:contentType,
    })
    )


    return fileName

}catch(error){
    console.log("Error uploading to S3:", error);
    throw error;    
}

}



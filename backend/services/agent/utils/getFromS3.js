
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3 } from "../config/s3.js";
import { GetObjectCommand } from "@aws-sdk/client-s3";

export const getFromS3 = async (fileName) => {
    try {
        const command = new GetObjectCommand({
            Bucket: process.env.AWS_BUCKET_NAME,
            Key: fileName
        });

        const url = await getSignedUrl(s3, command, { expiresIn: 3600 });

        return url;
    }
    catch (error) {
        console.log("Error getting from S3:", error);
        throw error;
    }   

}
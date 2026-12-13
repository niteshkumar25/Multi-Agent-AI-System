import { S3Client } from "@aws-sdk/client-s3";

console.log("process.env.AWS_ACCESS_KEY_ID",  process.env.AWS_ACCESS_KEY_ID)

export const s3 = new S3Client({
  region: process.env.AWS_REGION,
  endpoint: process.env.AWS_ENDPOINT,
  creadentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});


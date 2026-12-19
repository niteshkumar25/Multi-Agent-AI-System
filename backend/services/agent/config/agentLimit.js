import redis from "../../../shared/redis/redis.js";

const Limits = {
    chat: 30,
    cosing: 30,
    search: 30,
    ppt: 5,
    pdf: 5,
    image:3
}


export const checkAgentLimit = async(userId, agent) => {
const limits = Limits[agent] || Limits["chat"]; // Default limit if agent not found
const key = `rate:${userId}:${agent}`;

const currentCount = await redis.incr(key);

if (currentCount == 1) {
    await redis.expire(key, 60); // Set expiration to 1 hours
}


const ttl = await redis.ttl(key); // Get the remaining time to live for the key

if (currentCount > limits) {
    const minutes = Math.floor(ttl / 60);
    const seconds = ttl % 60;
    const time = minutes > 0 ? `${minutes} minutes and ${seconds} seconds` : `${seconds} seconds`;

    const error = new Error(`You have exceeded the limit for ${agent} requests. Please wait ${time} before trying again.`);
    error.status = 429; // Too Many Requests
    error.data = {
        success: false,
        agent,
        limit: limits,
        remainingTime: ttl,
        retryAfter: time,
        message: `You have exceeded the limit for ${agent} requests. Please wait ${time} before trying again.`
    }
    throw error;

}

return {
    remaining: limits - currentCount,
    limit: limits,
}

}

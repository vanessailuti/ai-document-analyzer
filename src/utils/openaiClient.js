const OpenAI = require('openai');

let client;

function getOpenAIClient() {
    if (client) return client;
    client = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
    });
    return client;
}

module.exports = { getOpenAIClient };
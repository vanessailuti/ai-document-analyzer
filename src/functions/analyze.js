const { app } = require('@azure/functions');
const { extractText } = require('../utils/extractText');
const { getOpenAIClient } = require('../utils/openaiClient');

app.http('analyzeDocument', {
    methods: ['POST'],
    authLevel: 'anonymous',
    route: 'analyze',
    handler: async (request, context) => {
        try {
            const contentType = request.headers.get('content-type') || '';

            if (!contentType.includes('multipart/form-data') && !contentType.includes('text/plain') && !contentType.includes('application/pdf')) {
                return {
                    status: 400,
                    jsonBody: { error: 'Supported formats: PDF, TXT, plain text' }
                };
            }

            let text = '';

            if (contentType.includes('text/plain')) {
                const body = await request.text();
                text = body;
            } else if (contentType.includes('application/pdf')) {
                const buffer = Buffer.from(await request.arrayBuffer());
                text = await extractText(buffer, 'application/pdf');
            } else {
                return {
                    status: 400,
                    jsonBody: { error: 'Please send text/plain or application/pdf' }
                };
            }

            if (!text || text.trim().length < 10) {
                return {
                    status: 400,
                    jsonBody: { error: 'Document is empty or too short' }
                };
            }

            const truncatedText = text.slice(0, 4000);

            const openai = getOpenAIClient();

            const completion = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    {
                        role: 'system',
                        content: `You are a document analysis assistant. Analyze the provided document and return a JSON response with exactly this structure:
{
    "summary": "A concise 2-3 sentence summary of the document",
    "keyPoints": ["point 1", "point 2", "point 3"],
    "sentiment": "positive | neutral | negative",
    "language": "detected language",
    "wordCount": estimated word count as number,
    "topics": ["topic 1", "topic 2", "topic 3"]
}
Return only valid JSON, no markdown, no extra text.`
                    },
                    {
                        role: 'user',
                        content: `Analyze this document:\n\n${truncatedText}`
                    }
                ],
                temperature: 0.3
            });

            const raw = completion.choices[0].message.content;

            let analysis;
            try {
                analysis = JSON.parse(raw);
            } catch {
                return {
                    status: 500,
                    jsonBody: { error: 'Failed to parse AI response', raw }
                };
            }

            return {
                jsonBody: {
                    success: true,
                    analysis,
                    meta: {
                        charactersProcessed: truncatedText.length,
                        model: 'gpt-4o-mini',
                        timestamp: new Date().toISOString()
                    }
                }
            };

        } catch (error) {
            context.log('Error:', error);
            return {
                status: 500,
                jsonBody: { error: error.message }
            };
        }
    }
});    

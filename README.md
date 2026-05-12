# AI Document Analyzer API

A REST API built with Azure Functions and Node.js that analyzes documents using OpenAI GPT-4o-mini. Upload a PDF or plain text and get back a structured analysis.

## Tech Stack

- **Runtime:** Node.js 20+
- **Framework:** Azure Functions v4
- **AI Model:** OpenAI GPT-4o-mini
- **Language:** JavaScript

## Installation

```bash
git clone https://github.com/YOUR_USERNAME/ai-document-analyzer
cd ai-document-analyzer
npm install
```

Add your OpenAI API key to `local.settings.json`:
```json
{
  "Values": {
    "OPENAI_API_KEY": "your-key-here"
  }
}
```

Then start:
```bash
func start
```

## API Endpoint

### POST /api/analyze

Accepts `text/plain` or `application/pdf` content.

#### Example Request

```bash
curl -X POST http://localhost:7071/api/analyze \
  -H "Content-Type: text/plain" \
  -d "Your document text here"
```

#### Example Response

```json
{
    "success": true,
    "analysis": {
        "summary": "Concise summary of the document",
        "keyPoints": ["point 1", "point 2", "point 3"],
        "sentiment": "positive",
        "language": "English",
        "wordCount": 61,
        "topics": ["topic 1", "topic 2"]
    },
    "meta": {
        "charactersProcessed": 296,
        "model": "gpt-4o-mini",
        "timestamp": "2026-05-12T11:26:29.694Z"
    }
}
```

## Supported Formats

- Plain text (`text/plain`)
- PDF documents (`application/pdf`)
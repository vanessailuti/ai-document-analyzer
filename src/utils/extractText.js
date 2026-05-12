const pdfParse = require('pdf-parse');

async function extractTextFromPDF(buffer) {
    const data = await pdfParse(buffer);
    return data.text;
}

function extractTextFromPlain(buffer) {
    return buffer.toString('utf8');
}

async function extractText(buffer, mimeType) {
    if (mimeType === 'application/pdf') {
        return await extractTextFromPDF(buffer);
    }
    return extractTextFromPlain(buffer);
}

module.exports = { extractText };
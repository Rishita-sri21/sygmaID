import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

let aiInstance: GoogleGenAI | null = null;

function getGeminiAI(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is missing. Please set it in AI Studio Secrets.');
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API Endpoints
  
  // 1. Ingest and Analyze academic/professional documents
  app.post('/api/analyze-document', async (req, res) => {
    try {
      const { text, fileName, existingItems = [] } = req.body;
      if (!text) {
        return res.status(400).json({ error: 'Text content is required for analysis.' });
      }

      const ai = getGeminiAI();
      const existingItemsSummary = existingItems.map((item: any) => ({
        id: item.id,
        title: item.title,
        category: item.category,
        organization: item.organization,
        skills: item.skills || [],
      }));

      const prompt = `
You are an expert AI Career and Document Intelligence system.
Analyze the following document text content (which may be a certificate, resume, project report, internship letter, achievement, or academic record) and optionally its file name:
File Name: ${fileName || 'N/A'}
Document Text:
"""
${text}
"""

Also, consider the user's existing portfolio items to find connections:
Existing Items:
${JSON.stringify(existingItemsSummary, null, 2)}

Provide a highly accurate, structured JSON analysis representing this document's place in the user's digital identity.
You MUST output your response in EXACTLY the following JSON format. Do not wrap the JSON in markdown code blocks like \`\`\`json. Output ONLY the raw JSON string.

{
  "title": "A short, professional title for this item (e.g., 'React Frontend Developer Internship' or 'AWS Certified Cloud Practitioner')",
  "category": "Must be exactly one of: 'Projects', 'Skills', 'Certifications', 'Internships', 'Achievements', 'Academics'",
  "organization": "The school, company, issuer, or platform (e.g., 'Google', 'Stanford University', 'Udemy', 'HackerRank')",
  "date": "Estimate the date of completion/issuance/period in YYYY-MM format (or YYYY if month cannot be estimated). Fallback to today's date format 2026-06 if not found.",
  "description": "A high-quality 2-3 sentence professional summary highlighting what was done, learned, or achieved.",
  "skills": ["A list of 3-5 specific technical or professional skills demonstrated or gained (e.g., 'Python', 'React', 'Project Management', 'Technical Writing')"],
  "suggestedConnections": [
    {
      "targetId": "The 'id' of an existing item that is related to this new document",
      "type": "Must be one of: 'teaches', 'requires', 'applies', 'leads_to', 'validates', 'part_of', 'other'",
      "description": "A detailed 1-sentence reason explaining how they connect (e.g., 'This AWS Certification validates the cloud skills applied in my Serverless Chatbot Project')"
    }
  ]
}

Ensure accuracy and professional terminology. If no relevant connections to existing items can be reasonably made, suggestedConnections should be an empty list [].
`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        }
      });

      const responseText = response.text || '{}';
      const parsedData = JSON.parse(responseText.trim());
      res.json(parsedData);
    } catch (error: any) {
      console.error('Error analyzing document:', error);
      res.status(500).json({ error: error.message || 'Failed to analyze document.' });
    }
  });

  // 2. Chat Search and Retrieval (Semantic RAG engine over portfolio items)
  app.post('/api/chat-query', async (req, res) => {
    try {
      const { query, existingItems = [] } = req.body;
      if (!query) {
        return res.status(400).json({ error: 'Query is required.' });
      }

      const ai = getGeminiAI();
      const prompt = `
You are an advanced Semantic Search & Digital Identity Navigator.
Your job is to search the student's digital portfolio, answer their natural language question, retrieve matches, and trace how their credentials connect.

Student's Query: "${query}"

Student's Entire Digital Portfolio Items:
${JSON.stringify(existingItems, null, 2)}

Provide your response in EXACTLY the following JSON format. Output ONLY the raw JSON string. Do not wrap the JSON in markdown code blocks like \`\`\`json.

{
  "answer": "A highly professional, encouraging, and clear conversational answer (formatted in Markdown if needed) explaining how the retrieved items address their query. Mention specific achievements, project connections, or learning paths to make the student feel understood.",
  "matchedItemIds": ["A list of item IDs from the provided portfolio that are semantically relevant to the query. Empty list if none match."],
  "keyConnectionsHighlighted": [
    {
      "sourceTitle": "Title of Item A",
      "targetTitle": "Title of Item B",
      "reason": "Explain the semantic career connection between A and B relevant to this query (e.g., 'AWS Course built the foundation applied in your Serverless API Project')"
    }
  ]
}
`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        }
      });

      const responseText = response.text || '{}';
      const parsedData = JSON.parse(responseText.trim());
      res.json(parsedData);
    } catch (error: any) {
      console.error('Error serving search query:', error);
      res.status(500).json({ error: error.message || 'Failed to search portfolio.' });
    }
  });

  // Vite Dev Server middleware or static files for Production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();


// @google/genai guidelines:
// Use `import { GoogleGenAI, Type } from "@google/genai";`
import { GoogleGenAI, Type } from "@google/genai";
import type { CaseDetails, AnalysisResult, GeneratedDocumentTemplate } from '../types.ts';

// Use `new GoogleGenAI({ apiKey: process.env.API_KEY });`
// The API key MUST be obtained from `process.env.API_KEY`.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Define the response schema for structured JSON output, matching the AnalysisResult type.
const analysisResultSchema = {
    type: Type.OBJECT,
    properties: {
        keywords: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of relevant legal keywords extracted from the case facts."
        },
        issues: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of key legal issues identified in the case."
        },
        suggestedSections: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    sectionNumber: { type: Type.STRING, description: "The section number, e.g., '101' or '302'." },
                    act: { type: Type.STRING, description: "The relevant act: 'BNS', 'BNSS', or 'BSA'." },
                    title: { type: Type.STRING, description: "The title of the section." },
                    rationale: { type: Type.STRING, description: "A brief explanation of why this section is relevant." },
                    confidence: { type: Type.NUMBER, description: "A confidence score from 0 to 1 on the relevance of the suggestion." }
                },
                required: ['sectionNumber', 'act', 'title', 'rationale', 'confidence']
            }
        },
        samplePlea: {
            type: Type.STRING,
            description: "A sample plea or argument that can be used, based on the case details and suggested sections."
        },
        precedentCases: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING, description: "The name of the precedent case, e.g., 'Kesavananda Bharati v. State of Kerala'." },
                    year: { type: Type.INTEGER, description: "The year the case was decided." }
                },
                required: ['title', 'year']
            }
        },
        caseComparisons: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    oldLawSection: { type: Type.STRING, description: "The corresponding section from the old law (e.g., 'IPC Section 302')." },
                    newLawSection: { type: Type.STRING, description: "The new section from BNS, BNSS, or BSA (e.g., 'BNS Section 101')." },
                    keyChanges: { type: Type.STRING, description: "A summary of the key changes, implications, or differences between the old and new sections relevant to the case." }
                },
                required: ['oldLawSection', 'newLawSection', 'keyChanges']
            },
            description: "A comparison of relevant old law sections with their new law counterparts."
        }
    },
    required: ['keywords', 'issues', 'suggestedSections', 'samplePlea', 'precedentCases', 'caseComparisons']
};

/**
 * Analyzes case details using the Gemini API to provide legal suggestions.
 * @param details - The details of the case to analyze.
 * @returns A promise that resolves to an AnalysisResult object.
 */
export async function analyzeCase(details: CaseDetails): Promise<AnalysisResult> {
    // Construct a detailed prompt for the AI model.
    let prompt = `Analyze the following legal case based on the new Indian Acts: Bhartiya Nyaya Sanhita (BNS), Bhartiya Nagrik Suraksha Sanhita (BNSS), and Bhartiya Sakshya Adhiniyam (BSA).
Case Title: ${details.title}
Case Type: ${details.caseType}
Jurisdiction: ${details.jurisdiction || 'Not specified'}
Parties Involved: ${details.parties || 'Not specified'}
Facts of the case:
${details.facts}
`;
    if (details.evidence && details.evidence.length > 0) {
        prompt += `\nEvidence presented:\n- ${details.evidence.join('\n- ')}\n`;
    }
    prompt += `\nPlease provide a detailed analysis. Identify key issues, relevant sections from BNS, BNSS, and BSA with rationale, suggest relevant precedent cases, and draft a sample plea. Additionally, where applicable, provide a comparison of relevant sections from the old laws (Indian Penal Code, Code of Criminal Procedure, Indian Evidence Act) with the new sections in BNS, BNSS, and BSA, highlighting the key changes and their potential impact on this case. Return the response in JSON format according to the provided schema.`;

    try {
        // Use ai.models.generateContent for complex text tasks.
        // For advanced reasoning, 'gemini-2.5-pro' is recommended.
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: analysisResultSchema,
            },
        });

        // The response.text property provides the direct string output.
        // Fix: Parse the JSON string from response.text to get the AnalysisResult object.
        const text = response.text;
        const result: AnalysisResult = JSON.parse(text);
        return result;

    } catch (error) {
        console.error("Error analyzing case with Gemini API:", error);
        // Implement robust error handling.
        throw new Error("Failed to get analysis from AI. Please check the API configuration and input details.");
    }
}


/**
 * Continues a conversation with the AI based on the initial case and chat history.
 * @param caseDetails - The original case details for context.
 * @param history - The history of the conversation so far.
 * @param newMessage - The new message from the user.
 * @returns A promise that resolves to the AI's text response.
 */
export async function continueChatWithGemini(
    caseDetails: CaseDetails,
    history: { sender: 'user' | 'ai'; message: string }[],
    newMessage: string
): Promise<string> {
    // Construct a prompt that includes the original context and the conversation history.
    let prompt = `You are an AI legal assistant. The user has provided the following case for analysis:
---
**Original Case Summary:**
**Title:** ${caseDetails.title}
**Type:** ${caseDetails.caseType}
**Facts:** ${caseDetails.facts}
---
Now, continue the conversation based on the chat history below. Provide a helpful and concise answer to the user's latest question.

**Conversation History:**
${history.map(entry => `${entry.sender === 'user' ? 'User' : 'AI Assistant'}: ${entry.message}`).join('\n')}
**User:** ${newMessage}
**AI Assistant:**`;

    try {
        // For basic text tasks like chat, 'gemini-2.5-flash' is efficient.
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error continuing chat with Gemini API:", error);
        throw new Error("Failed to get a response from the AI assistant.");
    }
}

/**
 * Provides an AI-powered suggestion for legal documents based on a conversation.
 * @param history - The history of the conversation so far.
 * @param newMessage - The new message from the user.
 * @param documentSummary - A string summarizing the available documents.
 * @returns A promise that resolves to the AI's text response.
 */
export async function getDocumentSuggestion(
    history: { sender: 'user' | 'ai'; message: string }[],
    newMessage: string,
    documentSummary: string
): Promise<string> {
    let prompt = `You are an AI legal assistant for Aviyana Legal. Your goal is to help users find the correct legal document template for their needs in India.
The available document templates are: ${documentSummary}.

Based on the user's request and the conversation history below, guide them to the most appropriate document. Ask clarifying questions if needed (e.g., "Which state are you in?"). Do not suggest documents or states that are not on the provided list.

**Conversation History:**
${history.map(entry => `${entry.sender === 'user' ? 'User' : 'AI Assistant'}: ${entry.message}`).join('\n')}
**User:** ${newMessage}
**AI Assistant:`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error getting document suggestion from Gemini API:", error);
        throw new Error("Failed to get a response from the AI assistant.");
    }
}


const generatedDocumentSchema = {
    type: Type.OBJECT,
    properties: {
        document_name: { type: Type.STRING },
        category: { type: Type.STRING, description: "A category like 'Agreement', 'Notice', 'Deed', etc." },
        description: { type: Type.STRING, description: "A short summary of what this document is used for." },
        placeholders: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of all placeholders used in the template, e.g., '{{Party_A}}'."
        },
        template_text: { type: Type.STRING, description: "The full, formatted legal text of the document template." }
    },
    required: ['document_name', 'category', 'description', 'placeholders', 'template_text']
};

/**
 * Generates a legal document template using the Gemini API.
 * @param documentType - The type of document to generate (e.g., "Rent Agreement").
 * @returns A promise that resolves to a GeneratedDocumentTemplate object.
 */
export async function generateDocumentTemplate(documentType: string): Promise<GeneratedDocumentTemplate> {
    const prompt = `You are an expert Indian legal draftsman and document automation designer.
Generate a professional legal document template in English for the document type: **${documentType}**.

### Requirements:
1. The template must be valid under Indian law.
2. Use placeholders in double curly braces (e.g., {{Party_A}}, {{Date}}, {{Address}}) wherever user-specific data is needed.
3. Include all key sections generally found in this type of document.
4. Keep formatting clean with headings, clauses, and numbered sections.
5. Output must be in JSON format according to the provided schema.
`;

    try {
        // Use gemini-2.5-pro for this complex generation and formatting task.
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: generatedDocumentSchema,
            },
        });

        const text = response.text;
        const result: GeneratedDocumentTemplate = JSON.parse(text);
        return result;

    } catch (error) {
        console.error("Error generating document template with Gemini API:", error);
        throw new Error("Failed to generate document from AI. The model may be unable to process this request.");
    }
}
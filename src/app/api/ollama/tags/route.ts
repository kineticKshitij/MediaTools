import { NextResponse } from 'next/server';

export async function GET() {
    try {
        // Use 127.0.0.1 instead of localhost for better Windows compatibility
        const ollamaUrl = process.env.OLLAMA_URL || 'http://127.0.0.1:11434';

        const response = await fetch(`${ollamaUrl}/api/tags`);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Ollama tags API error:', response.status, errorText);
            throw new Error(`Ollama API error: ${response.statusText}`);
        }

        const data = await response.json();
        return NextResponse.json(data);
    } catch (error) {
        console.error('Ollama tags error:', error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to connect to Ollama' },
            { status: 500 }
        );
    }
}

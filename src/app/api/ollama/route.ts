import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        // Use 127.0.0.1 instead of localhost for better Windows compatibility
        const ollamaUrl = process.env.OLLAMA_URL || 'http://127.0.0.1:11434';

        console.log('Attempting to connect to Ollama at:', ollamaUrl);
        console.log('Request body model:', body.model);

        const response = await fetch(`${ollamaUrl}/api/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        console.log('Ollama response status:', response.status);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Ollama API error:', response.status, errorText);
            throw new Error(`Ollama API error: ${response.statusText} - ${errorText}`);
        }

        const data = await response.json();
        console.log('Ollama response received successfully');
        return NextResponse.json(data);
    } catch (error) {
        console.error('Ollama proxy error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to connect to Ollama';
        console.error('Error details:', errorMessage);
        return NextResponse.json(
            { error: errorMessage },
            { status: 500 }
        );
    }
}

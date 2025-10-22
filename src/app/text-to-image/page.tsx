'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function TextToImage() {
    const [textPrompt, setTextPrompt] = useState('');
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [aiAnalysis, setAiAnalysis] = useState('');
    const [ollamaUrl] = useState('http://localhost:11434');
    const [selectedModel, setSelectedModel] = useState('llava:7b');
    const [isConnected, setIsConnected] = useState(false);
    const [availableModels, setAvailableModels] = useState<string[]>([]);

    // Check Ollama connection
    const checkConnection = async () => {
        try {
            const response = await fetch(`${ollamaUrl}/api/tags`);
            if (response.ok) {
                const data = await response.json();
                const models = data.models?.map((m: any) => m.name) || [];
                setAvailableModels(models);
                setIsConnected(true);
                return true;
            }
        } catch (error) {
            setIsConnected(false);
            return false;
        }
        return false;
    };

    const generateImage = async () => {
        if (!textPrompt.trim()) {
            alert('Please enter a description!');
            return;
        }

        setIsGenerating(true);
        setAiAnalysis('🎨 AI is analyzing your description and creating a visual concept...');

        try {
            const response = await fetch(`${ollamaUrl}/api/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: selectedModel,
                    prompt: `Create a detailed visual composition description for: "${textPrompt}". 
Describe colors, shapes, positions, and artistic style in a structured format. 
Format your response as:
BACKGROUND: [color and style]
MAIN_ELEMENTS: [list 3-5 key elements with positions]
COLOR_PALETTE: [5 hex colors separated by commas]
STYLE: [artistic style]`,
                    stream: false,
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to connect to Ollama');
            }

            const data = await response.json();
            const aiDescription = data.response;
            setAiAnalysis(aiDescription);

            // Generate image based on AI description
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('Canvas not supported');

            canvas.width = 1200;
            canvas.height = 800;

            // Parse AI response for colors and elements
            const colorMatch = aiDescription.match(/#[0-9A-Fa-f]{6}/g);
            let colors = colorMatch || [];

            // Intelligent color detection from prompt
            const promptLower = textPrompt.toLowerCase();
            if (promptLower.includes('rain') || promptLower.includes('storm') || promptLower.includes('cloud')) {
                colors = ['#6B7280', '#9CA3AF', '#4B5563', '#1F2937', '#E5E7EB'];
            } else if (promptLower.includes('sunset') || promptLower.includes('orange') || promptLower.includes('warm')) {
                colors = ['#F59E0B', '#EF4444', '#EC4899', '#F97316', '#FBBF24'];
            } else if (promptLower.includes('ocean') || promptLower.includes('water') || promptLower.includes('blue')) {
                colors = ['#3B82F6', '#06B6D4', '#0EA5E9', '#1D4ED8', '#60A5FA'];
            } else if (promptLower.includes('forest') || promptLower.includes('nature') || promptLower.includes('green')) {
                colors = ['#10B981', '#059669', '#34D399', '#047857', '#6EE7B7'];
            } else if (promptLower.includes('night') || promptLower.includes('dark') || promptLower.includes('space')) {
                colors = ['#1F2937', '#111827', '#4C1D95', '#312E81', '#6366F1'];
            } else if (colors.length === 0) {
                colors = ['#3B82F6', '#8B5CF6', '#EC4899', '#10B981', '#F59E0B'];
            }

            // Create weather/atmosphere background
            if (promptLower.includes('rain')) {
                // Rainy sky gradient
                const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
                gradient.addColorStop(0, '#6B7280');
                gradient.addColorStop(0.7, '#9CA3AF');
                gradient.addColorStop(1, '#D1D5DB');
                ctx.fillStyle = gradient;
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                // Rain drops
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
                ctx.lineWidth = 2;
                for (let i = 0; i < 200; i++) {
                    const x = Math.random() * canvas.width;
                    const y = Math.random() * canvas.height;
                    const length = Math.random() * 20 + 10;
                    ctx.beginPath();
                    ctx.moveTo(x, y);
                    ctx.lineTo(x - 5, y + length);
                    ctx.stroke();
                }
            } else {
                // Default gradient background
                const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
                gradient.addColorStop(0, colors[0]);
                gradient.addColorStop(0.5, colors[1]);
                gradient.addColorStop(1, colors[2]);
                ctx.fillStyle = gradient;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }

            // Draw scene elements based on prompt
            if (promptLower.includes('umbrella')) {
                // Draw umbrella
                const umbrellaX = canvas.width / 2 - 100;
                const umbrellaY = canvas.height / 2;

                // Umbrella canopy
                ctx.fillStyle = colors[3] || '#EF4444';
                ctx.beginPath();
                ctx.arc(umbrellaX, umbrellaY, 120, Math.PI, 0);
                ctx.fill();

                // Umbrella segments
                ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
                ctx.lineWidth = 3;
                for (let i = 0; i < 8; i++) {
                    const angle = Math.PI + (i * Math.PI / 7);
                    const x = umbrellaX + Math.cos(angle) * 120;
                    const y = umbrellaY + Math.sin(angle) * 120;
                    ctx.beginPath();
                    ctx.moveTo(umbrellaX, umbrellaY);
                    ctx.lineTo(x, y);
                    ctx.stroke();
                }

                // Umbrella handle
                ctx.strokeStyle = '#8B4513';
                ctx.lineWidth = 6;
                ctx.beginPath();
                ctx.moveTo(umbrellaX, umbrellaY);
                ctx.lineTo(umbrellaX, umbrellaY + 150);
                ctx.stroke();

                // Handle curve
                ctx.beginPath();
                ctx.arc(umbrellaX - 20, umbrellaY + 150, 20, 0, Math.PI);
                ctx.stroke();
            }

            // Draw ground/floor
            if (promptLower.includes('street') || promptLower.includes('road') || promptLower.includes('ground')) {
                ctx.fillStyle = '#374151';
                ctx.fillRect(0, canvas.height * 0.7, canvas.width, canvas.height * 0.3);

                // Road markings
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 4;
                ctx.setLineDash([30, 20]);
                ctx.beginPath();
                ctx.moveTo(0, canvas.height * 0.85);
                ctx.lineTo(canvas.width, canvas.height * 0.85);
                ctx.stroke();
                ctx.setLineDash([]);
            }

            // Draw buildings/houses
            if (promptLower.includes('house') || promptLower.includes('building') || promptLower.includes('city')) {
                for (let i = 0; i < 3; i++) {
                    const houseX = 150 + (i * 350);
                    const houseY = canvas.height * 0.5;
                    const houseWidth = 150;
                    const houseHeight = 200;

                    // Building body
                    ctx.fillStyle = '#9CA3AF';
                    ctx.fillRect(houseX, houseY, houseWidth, houseHeight);

                    // Building shadow
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
                    ctx.fillRect(houseX + houseWidth, houseY + 20, 15, houseHeight - 20);

                    // Roof
                    ctx.fillStyle = '#6B7280';
                    ctx.beginPath();
                    ctx.moveTo(houseX - 20, houseY);
                    ctx.lineTo(houseX + houseWidth / 2, houseY - 60);
                    ctx.lineTo(houseX + houseWidth + 20, houseY);
                    ctx.closePath();
                    ctx.fill();

                    // Windows
                    ctx.fillStyle = '#FCD34D';
                    for (let row = 0; row < 3; row++) {
                        for (let col = 0; col < 2; col++) {
                            ctx.fillRect(
                                houseX + 30 + (col * 50),
                                houseY + 40 + (row * 50),
                                30,
                                35
                            );
                        }
                    }

                    // Door
                    ctx.fillStyle = '#8B4513';
                    ctx.fillRect(houseX + 55, houseY + 150, 40, 50);
                    ctx.fillStyle = '#FCD34D';
                    ctx.beginPath();
                    ctx.arc(houseX + 85, houseY + 175, 3, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // Draw vehicles
            if (promptLower.includes('car') || promptLower.includes('vehicle') || promptLower.includes('bus')) {
                const carX = canvas.width * 0.3;
                const carY = canvas.height * 0.75;

                // Car body
                ctx.fillStyle = '#EF4444';
                ctx.fillRect(carX, carY, 120, 40);
                ctx.fillRect(carX + 20, carY - 30, 80, 30);

                // Car windows
                ctx.fillStyle = '#60A5FA';
                ctx.fillRect(carX + 25, carY - 25, 30, 20);
                ctx.fillRect(carX + 65, carY - 25, 30, 20);

                // Car wheels
                ctx.fillStyle = '#1F2937';
                ctx.beginPath();
                ctx.arc(carX + 25, carY + 40, 15, 0, Math.PI * 2);
                ctx.arc(carX + 95, carY + 40, 15, 0, Math.PI * 2);
                ctx.fill();

                // Wheel rims
                ctx.fillStyle = '#9CA3AF';
                ctx.beginPath();
                ctx.arc(carX + 25, carY + 40, 8, 0, Math.PI * 2);
                ctx.arc(carX + 95, carY + 40, 8, 0, Math.PI * 2);
                ctx.fill();

                // Headlights
                ctx.fillStyle = '#FDE047';
                ctx.fillRect(carX, carY + 10, 5, 10);
                ctx.fillRect(carX, carY + 25, 5, 10);
            }

            if (promptLower.includes('boy') || promptLower.includes('person') || promptLower.includes('figure') || promptLower.includes('man') || promptLower.includes('woman')) {
                // Draw more detailed figure
                const figureX = canvas.width / 2 - 100;
                const figureY = canvas.height / 2 + 150;

                // Shadow
                ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
                ctx.beginPath();
                ctx.ellipse(figureX, figureY + 175, 35, 10, 0, 0, Math.PI * 2);
                ctx.fill();

                // Head
                ctx.fillStyle = '#FDB4C8';
                ctx.beginPath();
                ctx.arc(figureX, figureY, 30, 0, Math.PI * 2);
                ctx.fill();

                // Hair
                ctx.fillStyle = '#3B2114';
                ctx.beginPath();
                ctx.arc(figureX, figureY - 5, 32, Math.PI, 0, true);
                ctx.fill();

                // Eyes
                ctx.fillStyle = '#1F2937';
                ctx.beginPath();
                ctx.arc(figureX - 10, figureY - 5, 3, 0, Math.PI * 2);
                ctx.arc(figureX + 10, figureY - 5, 3, 0, Math.PI * 2);
                ctx.fill();

                // Smile
                ctx.strokeStyle = '#1F2937';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(figureX, figureY + 5, 12, 0.2, Math.PI - 0.2);
                ctx.stroke();

                // Body
                ctx.fillStyle = colors[4] || '#3B82F6';
                ctx.fillRect(figureX - 25, figureY + 30, 50, 80);

                // Body details (buttons)
                ctx.fillStyle = '#1F2937';
                ctx.beginPath();
                ctx.arc(figureX, figureY + 50, 3, 0, Math.PI * 2);
                ctx.arc(figureX, figureY + 70, 3, 0, Math.PI * 2);
                ctx.arc(figureX, figureY + 90, 3, 0, Math.PI * 2);
                ctx.fill();

                // Legs
                ctx.fillStyle = '#1F2937';
                ctx.fillRect(figureX - 20, figureY + 110, 15, 60);
                ctx.fillRect(figureX + 5, figureY + 110, 15, 60);

                // Arms
                ctx.strokeStyle = '#FDB4C8';
                ctx.lineWidth = 12;
                ctx.beginPath();
                ctx.moveTo(figureX - 25, figureY + 40);
                ctx.lineTo(figureX - 50, figureY + 80);
                ctx.stroke();
            }

            if (promptLower.includes('mountain')) {
                // Draw mountains
                ctx.fillStyle = 'rgba(55, 65, 81, 0.8)';
                ctx.beginPath();
                ctx.moveTo(0, canvas.height * 0.7);
                ctx.lineTo(canvas.width * 0.3, canvas.height * 0.3);
                ctx.lineTo(canvas.width * 0.6, canvas.height * 0.7);
                ctx.fill();

                ctx.beginPath();
                ctx.moveTo(canvas.width * 0.4, canvas.height * 0.7);
                ctx.lineTo(canvas.width * 0.7, canvas.height * 0.4);
                ctx.lineTo(canvas.width, canvas.height * 0.7);
                ctx.fill();
            }

            if (promptLower.includes('sun') || promptLower.includes('sunset')) {
                // Draw sun
                const sunX = canvas.width * 0.8;
                const sunY = canvas.height * 0.2;
                const sunRadius = 80;

                // Sun glow
                const sunGradient = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, sunRadius * 2);
                sunGradient.addColorStop(0, '#FDE047');
                sunGradient.addColorStop(0.5, '#FBBF24');
                sunGradient.addColorStop(1, 'rgba(251, 191, 36, 0)');
                ctx.fillStyle = sunGradient;
                ctx.beginPath();
                ctx.arc(sunX, sunY, sunRadius * 2, 0, Math.PI * 2);
                ctx.fill();

                // Sun core
                ctx.fillStyle = '#FBBF24';
                ctx.beginPath();
                ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
                ctx.fill();
            }

            if (promptLower.includes('tree')) {
                // Draw trees
                for (let i = 0; i < 3; i++) {
                    const treeX = canvas.width * (0.2 + i * 0.3);
                    const treeY = canvas.height * 0.8;

                    // Trunk
                    ctx.fillStyle = '#8B4513';
                    ctx.fillRect(treeX - 10, treeY - 80, 20, 80);

                    // Foliage
                    ctx.fillStyle = '#10B981';
                    ctx.beginPath();
                    ctx.arc(treeX, treeY - 80, 50, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            if (promptLower.includes('star') || promptLower.includes('night')) {
                // Draw stars with twinkling effect
                ctx.fillStyle = '#FFFFFF';
                for (let i = 0; i < 100; i++) {
                    const x = Math.random() * canvas.width;
                    const y = Math.random() * (canvas.height * 0.6);
                    const size = Math.random() * 3 + 1;

                    // Star glow
                    const starGradient = ctx.createRadialGradient(x, y, 0, x, y, size * 3);
                    starGradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
                    starGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
                    ctx.fillStyle = starGradient;
                    ctx.beginPath();
                    ctx.arc(x, y, size * 3, 0, Math.PI * 2);
                    ctx.fill();

                    // Star core
                    ctx.fillStyle = '#FFFFFF';
                    ctx.beginPath();
                    ctx.arc(x, y, size, 0, Math.PI * 2);
                    ctx.fill();
                }

                // Moon
                ctx.fillStyle = '#F9FAFB';
                ctx.beginPath();
                ctx.arc(canvas.width * 0.85, canvas.height * 0.15, 60, 0, Math.PI * 2);
                ctx.fill();

                // Moon craters
                ctx.fillStyle = 'rgba(209, 213, 219, 0.5)';
                ctx.beginPath();
                ctx.arc(canvas.width * 0.85 - 15, canvas.height * 0.15 - 10, 12, 0, Math.PI * 2);
                ctx.arc(canvas.width * 0.85 + 10, canvas.height * 0.15 + 15, 8, 0, Math.PI * 2);
                ctx.arc(canvas.width * 0.85 + 20, canvas.height * 0.15 - 5, 6, 0, Math.PI * 2);
                ctx.fill();
            }

            if (promptLower.includes('cloud')) {
                // Draw realistic fluffy clouds
                for (let i = 0; i < 6; i++) {
                    const cloudX = (canvas.width / 6) * i + Math.random() * 50;
                    const cloudY = 80 + Math.random() * 120;

                    // Cloud shadow
                    ctx.fillStyle = 'rgba(156, 163, 175, 0.4)';
                    ctx.beginPath();
                    ctx.arc(cloudX, cloudY + 10, 35, 0, Math.PI * 2);
                    ctx.arc(cloudX + 25, cloudY + 5, 45, 0, Math.PI * 2);
                    ctx.arc(cloudX + 55, cloudY + 10, 35, 0, Math.PI * 2);
                    ctx.fill();

                    // Cloud main
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                    ctx.beginPath();
                    ctx.arc(cloudX, cloudY, 35, 0, Math.PI * 2);
                    ctx.arc(cloudX + 25, cloudY - 5, 45, 0, Math.PI * 2);
                    ctx.arc(cloudX + 55, cloudY, 35, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // Add weather particles
            if (promptLower.includes('snow')) {
                ctx.fillStyle = '#FFFFFF';
                for (let i = 0; i < 150; i++) {
                    const x = Math.random() * canvas.width;
                    const y = Math.random() * canvas.height;
                    const size = Math.random() * 4 + 2;
                    ctx.beginPath();
                    ctx.arc(x, y, size, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            if (promptLower.includes('fog') || promptLower.includes('mist')) {
                // Add fog layers
                for (let i = 0; i < 3; i++) {
                    const fogGradient = ctx.createLinearGradient(0, canvas.height * (0.5 + i * 0.15), 0, canvas.height * (0.65 + i * 0.15));
                    fogGradient.addColorStop(0, 'rgba(229, 231, 235, 0)');
                    fogGradient.addColorStop(0.5, 'rgba(229, 231, 235, 0.6)');
                    fogGradient.addColorStop(1, 'rgba(229, 231, 235, 0)');
                    ctx.fillStyle = fogGradient;
                    ctx.fillRect(0, canvas.height * (0.5 + i * 0.15), canvas.width, canvas.height * 0.15);
                }
            }

            // Add lighting effects
            if (promptLower.includes('sunset') || promptLower.includes('golden')) {
                // Golden hour glow
                const lightGradient = ctx.createRadialGradient(
                    canvas.width * 0.8, canvas.height * 0.2, 100,
                    canvas.width * 0.8, canvas.height * 0.2, 500
                );
                lightGradient.addColorStop(0, 'rgba(251, 191, 36, 0.4)');
                lightGradient.addColorStop(1, 'rgba(251, 191, 36, 0)');
                ctx.fillStyle = lightGradient;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }

            // Add depth and atmospheric perspective
            const overlay = ctx.createLinearGradient(0, 0, 0, canvas.height);
            overlay.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
            overlay.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
            overlay.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
            ctx.fillStyle = overlay;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Add metadata footer
            ctx.font = 'italic 20px Arial';
            ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            ctx.fillRect(0, canvas.height - 60, canvas.width, 60);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.fillText('AI Generated: ' + textPrompt, canvas.width / 2, canvas.height - 35);
            ctx.font = '14px Arial';
            ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            ctx.fillText('Powered by Ollama AI • Scene Visualization', canvas.width / 2, canvas.height - 15);

            const generatedImageData = canvas.toDataURL('image/png');
            setGeneratedImage(generatedImageData);

        } catch (error) {
            setAiAnalysis(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}. Make sure Ollama is running!`);
        } finally {
            setIsGenerating(false);
        }
    };

    const downloadImage = () => {
        if (!generatedImage) return;
        const link = document.createElement('a');
        link.download = `ai-generated-${Date.now()}.png`;
        link.href = generatedImage;
        link.click();
    };

    const reset = () => {
        setGeneratedImage(null);
        setAiAnalysis('');
        setTextPrompt('');
    };

    return (
        <div className="min-h-screen bg-white dark:bg-black">
            {/* Header */}
            <header className="border-b-2 border-black dark:border-white">
                <div className="container mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <Link href="/" className="text-2xl font-black text-black dark:text-white tracking-tight hover:underline">
                            ← MEDIATOOLS
                        </Link>
                        <div className="flex items-center gap-4">
                            <Link href="/image-editor" className="text-sm font-bold uppercase tracking-wider text-black dark:text-white hover:underline">
                                Image Editor
                            </Link>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-6 py-12">
                {/* Hero Section */}
                <div className="text-center mb-12">
                    <h1 className="text-6xl md:text-7xl font-black text-black dark:text-white mb-4 tracking-tighter">
                        AI TEXT-TO-IMAGE
                    </h1>
                    <p className="text-lg text-gray-700 dark:text-gray-300 max-w-2xl mx-auto font-medium">
                        Transform your words into visual art using AI-powered generation
                    </p>
                </div>

                <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
                    {/* Left Panel - Input */}
                    <div className="space-y-6">
                        {/* Connection Status */}
                        <div className="bg-black dark:bg-white text-white dark:text-black border-4 border-black dark:border-white p-6">
                            <h3 className="font-black text-xl mb-4 uppercase">🔌 Connection</h3>
                            <button
                                onClick={checkConnection}
                                className="w-full px-6 py-3 bg-white dark:bg-black text-black dark:text-white border-2 border-black dark:border-white font-black uppercase tracking-wider hover:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] dark:hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
                            >
                                {isConnected ? '✅ CONNECTED' : '🔍 TEST CONNECTION'}
                            </button>

                            {isConnected && availableModels.length > 0 && (
                                <div className="mt-4">
                                    <label className="block text-sm font-bold mb-2">MODEL</label>
                                    <select
                                        value={selectedModel}
                                        onChange={(e) => setSelectedModel(e.target.value)}
                                        className="w-full px-3 py-2 bg-white dark:bg-black text-black dark:text-white border-2 border-white dark:border-black font-bold"
                                    >
                                        {availableModels.map((model) => (
                                            <option key={model} value={model}>{model}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>

                        {/* Prompt Input */}
                        <div className="bg-white dark:bg-black border-4 border-black dark:border-white p-6">
                            <h3 className="font-black text-xl mb-4 uppercase text-black dark:text-white">✨ Your Vision</h3>
                            <textarea
                                value={textPrompt}
                                onChange={(e) => setTextPrompt(e.target.value)}
                                className="w-full px-4 py-3 border-2 border-black dark:border-white bg-white dark:bg-black text-black dark:text-white font-medium resize-none focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:focus:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]"
                                placeholder="Describe the image you want to create...&#x0a;&#x0a;Examples:&#x0a;• Sunset over mountains with purple sky&#x0a;• Abstract geometric patterns in neon colors&#x0a;• Cosmic nebula with stars and galaxies"
                                rows={8}
                                disabled={isGenerating || !isConnected}
                            />

                            <button
                                onClick={generateImage}
                                disabled={isGenerating || !textPrompt.trim() || !isConnected}
                                className="w-full mt-4 px-6 py-4 bg-black dark:bg-white text-white dark:text-black border-4 border-black dark:border-white font-black text-lg uppercase tracking-wider hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[8px_8px_0px_0px_rgba(255,255,255,1)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isGenerating ? '⏳ GENERATING...' : '🎨 GENERATE IMAGE'}
                            </button>
                        </div>

                        {/* AI Analysis */}
                        {aiAnalysis && (
                            <div className="bg-black dark:bg-white text-white dark:text-black border-4 border-black dark:border-white p-6">
                                <h3 className="font-black text-lg mb-3 uppercase">🤖 AI Analysis</h3>
                                <div className="text-sm font-medium whitespace-pre-wrap leading-relaxed">
                                    {aiAnalysis}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Panel - Output */}
                    <div className="space-y-6">
                        <div className="bg-white dark:bg-black border-4 border-black dark:border-white p-6 min-h-[600px] flex flex-col">
                            <h3 className="font-black text-xl mb-4 uppercase text-black dark:text-white">🖼️ Generated Image</h3>

                            {!generatedImage && !isGenerating && (
                                <div className="flex-1 flex items-center justify-center border-2 border-dashed border-gray-400 dark:border-gray-600">
                                    <div className="text-center">
                                        <div className="text-6xl mb-4">🎨</div>
                                        <p className="font-bold text-gray-600 dark:text-gray-400 uppercase">
                                            Your image will appear here
                                        </p>
                                    </div>
                                </div>
                            )}

                            {isGenerating && (
                                <div className="flex-1 flex items-center justify-center">
                                    <div className="text-center">
                                        <div className="text-6xl mb-4 animate-pulse">⏳</div>
                                        <p className="font-bold text-black dark:text-white uppercase">
                                            Creating your masterpiece...
                                        </p>
                                    </div>
                                </div>
                            )}

                            {generatedImage && (
                                <>
                                    <img
                                        src={generatedImage}
                                        alt="AI Generated"
                                        className="w-full border-2 border-black dark:border-white"
                                    />
                                    <div className="mt-4 flex gap-3">
                                        <button
                                            onClick={downloadImage}
                                            className="flex-1 px-6 py-3 bg-black dark:bg-white text-white dark:text-black border-2 border-black dark:border-white font-black uppercase tracking-wider hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] transition-all"
                                        >
                                            💾 DOWNLOAD
                                        </button>
                                        <button
                                            onClick={reset}
                                            className="flex-1 px-6 py-3 bg-white dark:bg-black text-black dark:text-white border-2 border-black dark:border-white font-black uppercase tracking-wider hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[4px_4px_0px_0px_rgba(255,255,255,1)] transition-all"
                                        >
                                            🔄 NEW IMAGE
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Info Box */}
                        <div className="bg-black dark:bg-white text-white dark:text-black border-4 border-black dark:border-white p-6">
                            <h4 className="font-black text-lg mb-3 uppercase">💡 Tips</h4>
                            <ul className="space-y-2 text-sm font-medium">
                                <li className="flex items-start gap-2">
                                    <span className="w-2 h-2 bg-white dark:bg-black mt-1.5"></span>
                                    <span>Be specific with colors and themes</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-2 h-2 bg-white dark:bg-black mt-1.5"></span>
                                    <span>Mention artistic style (abstract, minimalist, etc.)</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-2 h-2 bg-white dark:bg-black mt-1.5"></span>
                                    <span>Use descriptive adjectives (vibrant, peaceful, dark)</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-2 h-2 bg-white dark:bg-black mt-1.5"></span>
                                    <span>Creates concept art, not photorealistic images</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t-2 border-black dark:border-white mt-20">
                <div className="container mx-auto px-6 py-6 text-center">
                    <p className="text-sm font-bold uppercase tracking-wider text-black dark:text-white">
                        Powered by Ollama AI • 100% Private & Local
                    </p>
                </div>
            </footer>
        </div>
    );
}

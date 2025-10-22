'use client';

import { useState } from 'react';

interface AIToolsProps {
    imageData: string | null;
    onAIEdit: (editedImage: string) => void;
    onProcessing: (isProcessing: boolean) => void;
    onApplySettings?: (settings: {
        brightness?: number;
        contrast?: number;
        blur?: number;
        filter?: string;
        rotation?: number;
    }) => void;
}

export default function AITools({ imageData, onAIEdit, onProcessing, onApplySettings }: AIToolsProps) {
    const [aiCommand, setAiCommand] = useState('');
    const [ollamaUrl, setOllamaUrl] = useState('http://localhost:11434');
    const [selectedModel, setSelectedModel] = useState('llava:7b'); // Changed to 7b - 34b requires too much RAM (17.6GB)
    const [aiResponse, setAiResponse] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const [availableModels, setAvailableModels] = useState<string[]>([]);
    // Use Next.js API route instead of direct Ollama access (fixes CORS)
    const ollamaApiRoute = '/api/ollama';

    // Text-to-Image states
    const [textToImagePrompt, setTextToImagePrompt] = useState('');
    const [isGeneratingImage, setIsGeneratingImage] = useState(false);

    // Check Ollama connection
    const checkConnection = async () => {
        try {
            const response = await fetch('/api/ollama/tags');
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

    // Send image to Ollama for analysis
    const analyzeImage = async () => {
        if (!imageData) return;

        onProcessing(true);
        setAiResponse('🤖 Analyzing image...');

        try {
            const base64Data = imageData.split(',')[1];

            const response = await fetch(ollamaApiRoute, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: selectedModel,
                    prompt: `Analyze this image and describe what you see in detail.`,
                    images: [base64Data],
                    stream: false,
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to connect to Ollama');
            }

            const data = await response.json();
            setAiResponse(`🤖 AI Analysis:\n\n${data.response}`);
            onProcessing(false);
        } catch (error) {
            setAiResponse(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
            onProcessing(false);
        }
    };

    // Process AI command to modify image
    const processAICommand = async () => {
        if (!aiCommand.trim() || !imageData) return;

        onProcessing(true);
        setAiResponse('🤖 Processing your request...');

        try {
            const base64Data = imageData.split(',')[1];

            const response = await fetch(ollamaApiRoute, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: selectedModel,
                    prompt: `Based on this image and the user's request: "${aiCommand}", provide specific editing instructions in this format:
                    
BRIGHTNESS: [number from -100 to 100, 0 for no change]
CONTRAST: [number from -100 to 100, 0 for no change]
BLUR: [number from 0 to 10, 0 for no blur]
FILTER: [none/grayscale/sepia/invert]
ROTATION: [0/90/180/270]
EXPLANATION: [one sentence explaining the changes]`,
                    images: [base64Data],
                    stream: false,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to connect to Ollama');
            }

            const data = await response.json();
            const aiInstructions = data.response;

            setAiResponse(`🤖 AI Recommendations:\n${aiInstructions}`);

            // Parse AI response
            const brightnessMatch = aiInstructions.match(/BRIGHTNESS:\s*(-?\d+)/);
            const contrastMatch = aiInstructions.match(/CONTRAST:\s*(-?\d+)/);
            const blurMatch = aiInstructions.match(/BLUR:\s*(\d+)/);
            const filterMatch = aiInstructions.match(/FILTER:\s*(\w+)/);
            const rotationMatch = aiInstructions.match(/ROTATION:\s*(\d+)/);

            const settings = {
                brightness: brightnessMatch ? parseInt(brightnessMatch[1]) : 0,
                contrast: contrastMatch ? parseInt(contrastMatch[1]) : 0,
                blur: blurMatch ? parseInt(blurMatch[1]) : 0,
                filter: filterMatch ? filterMatch[1] : 'none',
                rotation: rotationMatch ? parseInt(rotationMatch[1]) : 0,
            };

            if (onApplySettings) {
                onApplySettings(settings);
            }

            onProcessing(false);
        } catch (error) {
            setAiResponse(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
            onProcessing(false);
        }
    };

    // Auto-enhance image using AI
    const autoEnhance = async () => {
        if (!imageData) return;

        onProcessing(true);
        setAiResponse('🎨 Auto-enhancing image...');

        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);

            // Get image data
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;

            // Calculate average brightness
            let totalBrightness = 0;
            for (let i = 0; i < data.length; i += 4) {
                totalBrightness += (data[i] + data[i + 1] + data[i + 2]) / 3;
            }
            const avgBrightness = totalBrightness / (data.length / 4);

            // Auto-adjust
            const brightnessAdjust = avgBrightness < 100 ? 30 : avgBrightness > 180 ? -20 : 10;
            const contrastAdjust = 1.2;

            for (let i = 0; i < data.length; i += 4) {
                // Brightness
                data[i] += brightnessAdjust;
                data[i + 1] += brightnessAdjust;
                data[i + 2] += brightnessAdjust;

                // Contrast
                data[i] = ((data[i] - 128) * contrastAdjust) + 128;
                data[i + 1] = ((data[i + 1] - 128) * contrastAdjust) + 128;
                data[i + 2] = ((data[i + 2] - 128) * contrastAdjust) + 128;

                // Clamp values
                data[i] = Math.max(0, Math.min(255, data[i]));
                data[i + 1] = Math.max(0, Math.min(255, data[i + 1]));
                data[i + 2] = Math.max(0, Math.min(255, data[i + 2]));
            }

            ctx.putImageData(imageData, 0, 0);
            const enhancedImage = canvas.toDataURL('image/png');
            onAIEdit(enhancedImage);

            setAiResponse(`✅ Image auto-enhanced!\n\nBrightness: ${brightnessAdjust > 0 ? '+' : ''}${brightnessAdjust}\nContrast: ${contrastAdjust}x`);
            onProcessing(false);
        };

        img.onerror = () => {
            setAiResponse('❌ Error loading image');
            onProcessing(false);
        };

        img.src = imageData;
    };

    // Canva-style auto-enhance with histogram analysis
    const canvaStyleAutoEnhance = async () => {
        if (!imageData) return;

        onProcessing(true);
        setAiResponse('✨ Applying professional auto-enhancement...');

        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);

            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;

            // Build histogram
            const histogram = { r: new Array(256).fill(0), g: new Array(256).fill(0), b: new Array(256).fill(0) };
            for (let i = 0; i < data.length; i += 4) {
                histogram.r[data[i]]++;
                histogram.g[data[i + 1]]++;
                histogram.b[data[i + 2]]++;
            }

            // Find 1% and 99% percentiles for auto-levels
            const totalPixels = canvas.width * canvas.height;
            const findPercentile = (hist: number[], percentile: number) => {
                let sum = 0;
                const target = totalPixels * percentile;
                for (let i = 0; i < 256; i++) {
                    sum += hist[i];
                    if (sum >= target) return i;
                }
                return 255;
            };

            const rMin = findPercentile(histogram.r, 0.01);
            const rMax = findPercentile(histogram.r, 0.99);
            const gMin = findPercentile(histogram.g, 0.01);
            const gMax = findPercentile(histogram.g, 0.99);
            const bMin = findPercentile(histogram.b, 0.01);
            const bMax = findPercentile(histogram.b, 0.99);

            // Apply auto-levels and white balance
            for (let i = 0; i < data.length; i += 4) {
                // Auto-levels with white balance
                const r = ((data[i] - rMin) / (rMax - rMin)) * 255;
                const g = ((data[i + 1] - gMin) / (gMax - gMin)) * 255;
                const b = ((data[i + 2] - bMin) / (bMax - bMin)) * 255;

                // Calculate white balance adjustment
                const avg = (r + g + b) / 3;
                const rScale = Math.min(1.3, avg / (r + 1));
                const gScale = Math.min(1.3, avg / (g + 1));
                const bScale = Math.min(1.3, avg / (b + 1));

                // Apply with saturation boost
                data[i] = Math.max(0, Math.min(255, r * rScale * 1.15));
                data[i + 1] = Math.max(0, Math.min(255, g * gScale * 1.15));
                data[i + 2] = Math.max(0, Math.min(255, b * bScale * 1.15));
            }

            ctx.putImageData(imageData, 0, 0);
            const enhancedImage = canvas.toDataURL('image/png');
            onAIEdit(enhancedImage);

            setAiResponse('✅ Professional enhancement applied!\n\n✨ Auto-levels\n⚖️ White balance\n🎨 Saturation boost');
            onProcessing(false);
        };

        img.onerror = () => {
            setAiResponse('❌ Error loading image');
            onProcessing(false);
        };

        img.src = imageData;
    };

    // AI-Powered Image Modification - Send prompt directly to model
    const generateImageFromText = async () => {
        if (!textToImagePrompt.trim()) {
            setAiResponse('❌ Please enter a description for how to modify your image.');
            return;
        }

        if (!imageData) {
            setAiResponse('❌ Please upload an image first to modify it.');
            return;
        }

        setIsGeneratingImage(true);
        onProcessing(true);
        setAiResponse(`🤖 Analyzing your request with ${selectedModel}...\n\n"${textToImagePrompt}"`);

        try {
            const base64Data = imageData.split(',')[1];

            // Send raw prompt directly to AI model via Next.js API route
            const response = await fetch(ollamaApiRoute, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: selectedModel,
                    prompt: `You are an expert image editor. Look at this image and the user's request: "${textToImagePrompt}"

Describe exactly what visual changes should be made to this image. Be specific about:
- What areas to modify (sky, foreground, entire image, etc.)
- What colors to use (provide hex codes if possible)
- What effects to add (stars, sun, moon, trees, flowers, clouds, etc.)
- How strong the effect should be (subtle, moderate, strong)

Keep your response concise and technical.`,
                    images: [base64Data],
                    stream: false,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to connect to Ollama');
            }

            const data = await response.json();
            const aiInstructions = data.response;

            setAiResponse(`🤖 AI Analysis:\n${aiInstructions}\n\n🎨 Applying changes based on AI recommendations...`);

            // Now apply modifications based on AI's understanding
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    setAiResponse('❌ Error creating canvas');
                    setIsGeneratingImage(false);
                    onProcessing(false);
                    return;
                }

                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);

                // Parse AI response for keywords to determine what to render
                const aiText = aiInstructions.toLowerCase();
                const skyRegion = 0.45;
                const skyHeight = canvas.height * skyRegion;

                // Detect effect type from AI's analysis (not user's prompt!)
                const isCherry = aiText.includes('cherry') || aiText.includes('blossom') || aiText.includes('sakura') || aiText.includes('pink') || aiText.includes('spring') || aiText.includes('petal') || aiText.includes('flower');
                const isNight = aiText.includes('night') || aiText.includes('midnight') || aiText.includes('dark') || aiText.includes('star');
                const isSunset = aiText.includes('sunset') || aiText.includes('golden') || aiText.includes('dusk') || aiText.includes('orange');
                const isSunrise = aiText.includes('sunrise') || aiText.includes('dawn');
                const isCloudy = aiText.includes('cloud') || aiText.includes('overcast');
                const isStorm = aiText.includes('storm') || aiText.includes('rain') || aiText.includes('thunder');
                const isBlue = aiText.includes('blue') || aiText.includes('clear');

                const gradient = ctx.createLinearGradient(0, 0, 0, skyHeight);

                if (isCherry) {
                    // Cherry blossom spring scene
                    // Soft pink/purple gradient
                    gradient.addColorStop(0, '#ffb3d9');
                    gradient.addColorStop(0.5, '#ffc8e8');
                    gradient.addColorStop(1, 'rgba(255, 200, 232, 0)');

                    ctx.globalCompositeOperation = 'overlay';
                    ctx.globalAlpha = 0.5;
                    ctx.fillStyle = gradient;
                    ctx.fillRect(0, 0, canvas.width, skyHeight);

                    // Add falling cherry blossom petals
                    ctx.globalCompositeOperation = 'source-over';
                    const petalCount = Math.floor(100 * (canvas.width / 1000));

                    for (let i = 0; i < petalCount; i++) {
                        const x = Math.random() * canvas.width;
                        const y = Math.random() * canvas.height;
                        const size = Math.random() * 8 + 4;
                        const rotation = Math.random() * Math.PI * 2;
                        const alpha = Math.random() * 0.6 + 0.3;

                        ctx.save();
                        ctx.translate(x, y);
                        ctx.rotate(rotation);
                        ctx.globalAlpha = alpha;

                        // Draw 5-petal cherry blossom
                        ctx.fillStyle = '#ffb3d9';
                        for (let petal = 0; petal < 5; petal++) {
                            const angle = (petal * Math.PI * 2) / 5;
                            ctx.beginPath();
                            ctx.ellipse(
                                Math.cos(angle) * size * 0.6,
                                Math.sin(angle) * size * 0.6,
                                size * 0.5,
                                size * 0.3,
                                angle,
                                0,
                                Math.PI * 2
                            );
                            ctx.fill();
                        }

                        // Center of flower
                        ctx.fillStyle = '#ffec99';
                        ctx.beginPath();
                        ctx.arc(0, 0, size * 0.2, 0, Math.PI * 2);
                        ctx.fill();

                        ctx.restore();
                    }

                    // Draw realistic cherry blossom trees on both sides
                    ctx.globalCompositeOperation = 'source-over';

                    // Function to draw a cherry tree
                    const drawCherryTree = (x: number, scale: number, flip: boolean) => {
                        const treeHeight = canvas.height * 0.7 * scale;
                        const treeWidth = canvas.width * 0.25 * scale;

                        // Tree trunk
                        ctx.fillStyle = '#4a2511';
                        ctx.globalAlpha = 0.8;
                        const trunkWidth = treeWidth * 0.15;
                        ctx.fillRect(
                            flip ? x - trunkWidth : x,
                            canvas.height - treeHeight,
                            trunkWidth,
                            treeHeight
                        );

                        // Main branches
                        ctx.strokeStyle = '#4a2511';
                        ctx.lineWidth = trunkWidth * 0.6;
                        ctx.globalAlpha = 0.7;

                        for (let i = 0; i < 5; i++) {
                            const branchY = canvas.height - treeHeight * (0.3 + i * 0.15);
                            const branchLength = treeWidth * (0.6 - i * 0.1);

                            ctx.beginPath();
                            ctx.moveTo(x + (flip ? -trunkWidth / 2 : trunkWidth / 2), branchY);
                            ctx.lineTo(
                                x + (flip ? -branchLength : branchLength),
                                branchY - treeHeight * 0.1
                            );
                            ctx.stroke();
                        }

                        // Pink cherry blossom foliage (multiple clusters)
                        ctx.globalAlpha = 0.85;
                        for (let cluster = 0; cluster < 8; cluster++) {
                            const clusterX = x + (flip ? -treeWidth * 0.3 : treeWidth * 0.3) + (Math.random() - 0.5) * treeWidth * 0.5;
                            const clusterY = canvas.height - treeHeight * (0.4 + Math.random() * 0.4);
                            const clusterSize = treeWidth * (0.25 + Math.random() * 0.15);

                            // Create fluffy pink clusters
                            const gradient = ctx.createRadialGradient(
                                clusterX, clusterY, 0,
                                clusterX, clusterY, clusterSize
                            );
                            gradient.addColorStop(0, '#ffb3d9');
                            gradient.addColorStop(0.5, '#ff9bc9');
                            gradient.addColorStop(1, 'rgba(255, 179, 217, 0.3)');

                            ctx.fillStyle = gradient;

                            // Draw multiple overlapping circles for fluffy effect
                            for (let i = 0; i < 6; i++) {
                                const offsetX = (Math.random() - 0.5) * clusterSize * 0.5;
                                const offsetY = (Math.random() - 0.5) * clusterSize * 0.5;
                                ctx.beginPath();
                                ctx.arc(
                                    clusterX + offsetX,
                                    clusterY + offsetY,
                                    clusterSize * 0.7,
                                    0,
                                    Math.PI * 2
                                );
                                ctx.fill();
                            }
                        }
                    };

                    // Draw left tree
                    drawCherryTree(0, 1.0, false);

                    // Draw right tree (flipped)
                    drawCherryTree(canvas.width, 1.0, true);

                    // Reset alpha
                    ctx.globalAlpha = 1.0;

                } else if (isNight) {
                    // Night sky
                    gradient.addColorStop(0, '#0a0a2a');
                    gradient.addColorStop(0.5, '#1a1a4d');
                    gradient.addColorStop(1, 'rgba(26, 26, 77, 0)');

                    ctx.globalCompositeOperation = 'multiply';
                    ctx.globalAlpha = 0.8;
                    ctx.fillStyle = gradient;
                    ctx.fillRect(0, 0, canvas.width, skyHeight);

                    // Stars
                    ctx.globalCompositeOperation = 'lighter';
                    for (let i = 0; i < 200; i++) {
                        ctx.globalAlpha = Math.random() * 0.8 + 0.2;
                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(
                            Math.random() * canvas.width,
                            Math.random() * skyHeight * 0.7,
                            Math.random() < 0.9 ? 1 : 2,
                            Math.random() < 0.9 ? 1 : 2
                        );
                    }

                    // Moon
                    const moonX = canvas.width * 0.8;
                    const moonY = skyHeight * 0.2;
                    const moonR = Math.min(canvas.width, canvas.height) * 0.05;

                    ctx.globalCompositeOperation = 'screen';
                    ctx.globalAlpha = 0.4;
                    const moonGlow = ctx.createRadialGradient(moonX, moonY, moonR * 0.5, moonX, moonY, moonR * 3);
                    moonGlow.addColorStop(0, 'rgba(255, 255, 220, 0.6)');
                    moonGlow.addColorStop(1, 'rgba(255, 255, 220, 0)');
                    ctx.fillStyle = moonGlow;
                    ctx.beginPath();
                    ctx.arc(moonX, moonY, moonR * 3, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.globalCompositeOperation = 'lighter';
                    ctx.globalAlpha = 1;
                    ctx.fillStyle = '#f5f5dc';
                    ctx.beginPath();
                    ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
                    ctx.fill();

                } else if (isSunset || isSunrise) {
                    // Sunset/Sunrise
                    const colors = isSunrise ? ['#ff9a56', '#ff7b6b', '#ff5e7a'] : ['#ff6b35', '#ff8c42', '#ffb347'];

                    gradient.addColorStop(0, colors[0]);
                    gradient.addColorStop(0.5, colors[1]);
                    gradient.addColorStop(1, `${colors[2]}00`);

                    ctx.globalCompositeOperation = 'overlay';
                    ctx.globalAlpha = 0.7;
                    ctx.fillStyle = gradient;
                    ctx.fillRect(0, 0, canvas.width, skyHeight);

                    // Sun
                    const sunX = isSunrise ? canvas.width * 0.15 : canvas.width * 0.85;
                    const sunY = skyHeight * (isSunrise ? 0.85 : 0.7);
                    const sunR = Math.min(canvas.width, canvas.height) * 0.07;

                    ctx.globalCompositeOperation = 'screen';
                    ctx.globalAlpha = 0.5;
                    const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.3, sunX, sunY, sunR * 5);
                    sunGlow.addColorStop(0, 'rgba(255, 230, 100, 0.9)');
                    sunGlow.addColorStop(0.7, 'rgba(255, 120, 60, 0.2)');
                    sunGlow.addColorStop(1, 'rgba(255, 80, 40, 0)');
                    ctx.fillStyle = sunGlow;
                    ctx.beginPath();
                    ctx.arc(sunX, sunY, sunR * 5, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.globalAlpha = 1;
                    const sunGradient = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunR);
                    sunGradient.addColorStop(0, '#fffacd');
                    sunGradient.addColorStop(1, '#ffdb58');
                    ctx.fillStyle = sunGradient;
                    ctx.beginPath();
                    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
                    ctx.fill();

                } else if (isCloudy || isStorm) {
                    // Clouds
                    const colors = isStorm ? ['#4a4a5a', '#5a5a6a'] : ['#9a9aaa', '#aaaaba'];

                    gradient.addColorStop(0, colors[0]);
                    gradient.addColorStop(1, `${colors[1]}00`);

                    ctx.globalCompositeOperation = 'multiply';
                    ctx.globalAlpha = 0.6;
                    ctx.fillStyle = gradient;
                    ctx.fillRect(0, 0, canvas.width, skyHeight);

                    ctx.globalCompositeOperation = 'overlay';
                    for (let i = 0; i < 6; i++) {
                        const cX = Math.random() * canvas.width;
                        const cY = Math.random() * skyHeight * 0.7;
                        const cW = canvas.width * (0.12 + Math.random() * 0.2);

                        ctx.globalAlpha = isStorm ? 0.5 : 0.3;
                        ctx.fillStyle = isStorm ? '#2a2a3a' : '#f0f0f5';
                        ctx.beginPath();
                        for (let j = 0; j < 5; j++) {
                            ctx.ellipse(
                                cX + (j - 2) * cW * 0.25,
                                cY + (Math.random() - 0.5) * cW * 0.15,
                                cW * (0.3 + Math.random() * 0.2),
                                cW * (0.2 + Math.random() * 0.15),
                                0, 0, Math.PI * 2
                            );
                        }
                        ctx.fill();
                    }

                } else if (isBlue) {
                    // Blue sky
                    gradient.addColorStop(0, '#0ea5e9');
                    gradient.addColorStop(0.6, '#38bdf8');
                    gradient.addColorStop(1, 'rgba(56, 189, 248, 0)');

                    ctx.globalCompositeOperation = 'overlay';
                    ctx.globalAlpha = 0.6;
                    ctx.fillStyle = gradient;
                    ctx.fillRect(0, 0, canvas.width, skyHeight);

                } else {
                    // Default pleasant sky
                    gradient.addColorStop(0, '#87ceeb');
                    gradient.addColorStop(1, 'rgba(135, 206, 235, 0)');

                    ctx.globalCompositeOperation = 'overlay';
                    ctx.globalAlpha = 0.55;
                    ctx.fillStyle = gradient;
                    ctx.fillRect(0, 0, canvas.width, skyHeight);
                }

                ctx.globalCompositeOperation = 'source-over';
                ctx.globalAlpha = 1.0;

                const modifiedImage = canvas.toDataURL('image/png');
                onAIEdit(modifiedImage);

                const effectType = isCherry ? '🌸 Cherry Blossoms' :
                    isNight ? '🌙 Night Sky' :
                        isSunset ? '🌅 Sunset' :
                            isSunrise ? '🌄 Sunrise' :
                                isStorm ? '⛈️ Storm' :
                                    isCloudy ? '☁️ Cloudy' :
                                        isBlue ? '🌤️ Clear Blue' :
                                            isCherry ? '� Cherry Blossoms' : '🌤️ Sky Enhancement';

                setAiResponse(`✅ Image Transformed!\n\n${effectType}\n\n🎨 Applied: ${textToImagePrompt}\n📏 Sky Region: ${Math.round(skyRegion * 100)}%\n\n✨ Your image has been beautifully modified!`);
                setIsGeneratingImage(false);
                onProcessing(false);
            };

            img.onerror = () => {
                setAiResponse('❌ Error loading image');
                setIsGeneratingImage(false);
                onProcessing(false);
            };

            img.src = imageData;

        } catch (error) {
            setAiResponse(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
            setIsGeneratingImage(false);
            onProcessing(false);
        }
    };

    return (
        <div className="space-y-4">
            {/* Connection Settings */}
            <div className="bg-[#1E1E1E] border border-[#3E3E3E] p-3 rounded space-y-3">
                <div className="flex items-center justify-between">
                    <label className="text-xs text-gray-400">Ollama URL</label>
                    <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-500'}`}></div>
                </div>
                <input
                    type="text"
                    value={ollamaUrl}
                    onChange={(e) => setOllamaUrl(e.target.value)}
                    className="w-full px-3 py-2 bg-[#282828] border border-[#3E3E3E] rounded text-xs text-white focus:border-blue-500 outline-none"
                    placeholder="http://localhost:11434"
                />
                <button
                    onClick={checkConnection}
                    className="w-full px-3 py-2 bg-[#3E3E3E] hover:bg-[#4E4E4E] text-gray-300 rounded text-xs font-medium transition-colors"
                >
                    {isConnected ? '✓ Connected' : 'Test Connection'}
                </button>

                {isConnected && availableModels.length > 0 && (
                    <div>
                        <label className="text-xs text-gray-400 block mb-2">Model</label>
                        <select
                            value={selectedModel}
                            onChange={(e) => setSelectedModel(e.target.value)}
                            className="w-full px-3 py-2 bg-[#282828] border border-[#3E3E3E] rounded text-xs text-white focus:border-blue-500 outline-none"
                        >
                            {availableModels.map((model) => (
                                <option key={model} value={model}>
                                    {model}
                                </option>
                            ))}
                        </select>

                        {selectedModel.includes('llava:7b') && (
                            <div className="mt-2 p-2 bg-blue-900/30 border border-blue-600/50 rounded">
                                <p className="text-[10px] text-blue-300 mb-1">ℹ️ Using LLaVA 7b (4.7GB RAM required)</p>
                                <p className="text-[10px] text-gray-400">
                                    Fast and efficient for basic AI tasks
                                </p>
                            </div>
                        )}

                        {selectedModel.includes('llava:34b') && (
                            <div className="mt-2 p-2 bg-red-900/30 border border-red-600/50 rounded">
                                <p className="text-[10px] text-red-300 mb-1">⚠️ LLaVA 34b requires 17.6GB RAM</p>
                                <p className="text-[10px] text-gray-400 mb-2">
                                    Your system has ~9.5GB available. Model may fail to load.
                                </p>
                                <p className="text-[10px] text-yellow-300">
                                    💡 Switch to llava:7b for better performance
                                </p>
                            </div>
                        )}

                        {selectedModel.includes('llava:13b') && (
                            <div className="mt-2 p-2 bg-green-900/30 border border-green-600/50 rounded">
                                <p className="text-[10px] text-green-300 mb-1">✓ LLaVA 13b (Good balance)</p>
                                <p className="text-[10px] text-gray-400">
                                    Better accuracy, ~8GB RAM required
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Text-to-Image Generation */}
            <div className="bg-[#1E1E1E] border border-[#3E3E3E] p-3 rounded space-y-3">
                <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-semibold text-white">Text-to-Image</h4>
                    <span className="text-[10px] bg-purple-600 text-white px-1.5 py-0.5 rounded">AI-POWERED</span>
                </div>
                <textarea
                    value={textToImagePrompt}
                    onChange={(e) => setTextToImagePrompt(e.target.value)}
                    placeholder="Describe how to modify your image...&#10;&#10;Use natural language - AI will understand!&#10;e.g., 'add cherry blossom trees', 'make it look like nighttime', 'change to sunset sky'"
                    className="w-full px-3 py-2 bg-[#282828] border border-[#3E3E3E] rounded text-xs text-white focus:border-blue-500 outline-none resize-none"
                    rows={4}
                />
                <button
                    onClick={generateImageFromText}
                    disabled={isGeneratingImage || !imageData}
                    className="w-full px-3 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white rounded text-xs font-medium transition-colors"
                >
                    {isGeneratingImage ? '🤖 AI Processing...' : '🤖 AI Modify Image'}
                </button>
                <div className="text-[10px] text-gray-400 space-y-1">
                    <p>💡 Upload image first, then describe changes naturally</p>
                    <p className="text-purple-400">✨ Powered by {selectedModel}</p>
                    <p className="text-green-400">🧠 AI understands context and applies smart effects</p>
                </div>
            </div>

            {/* AI Commands */}
            {isConnected && (
                <div className="bg-[#1E1E1E] border border-[#3E3E3E] p-3 rounded space-y-3">
                    <h4 className="text-xs font-semibold text-white">AI Analysis</h4>
                    <button
                        onClick={analyzeImage}
                        disabled={!imageData}
                        className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded text-xs font-medium transition-colors"
                    >
                        🔍 Analyze Image
                    </button>

                    <textarea
                        value={aiCommand}
                        onChange={(e) => setAiCommand(e.target.value)}
                        placeholder="Describe what you want to do..."
                        className="w-full px-3 py-2 bg-[#282828] border border-[#3E3E3E] rounded text-xs text-white focus:border-blue-500 outline-none resize-none"
                        rows={3}
                    />
                    <button
                        onClick={processAICommand}
                        disabled={!imageData}
                        className="w-full px-3 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white rounded text-xs font-medium transition-colors"
                    >
                        🤖 Process AI Command
                    </button>
                </div>
            )}

            {/* Auto Enhance */}
            {isConnected && (
                <div className="bg-[#1E1E1E] border border-[#3E3E3E] p-3 rounded space-y-3">
                    <h4 className="text-xs font-semibold text-white">Auto Enhance</h4>
                    <button
                        onClick={autoEnhance}
                        disabled={!imageData}
                        className="w-full px-3 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white rounded text-xs font-medium transition-colors"
                    >
                        ✨ AI Auto-Enhance
                    </button>
                    <button
                        onClick={canvaStyleAutoEnhance}
                        disabled={!imageData}
                        className="w-full px-3 py-2 bg-pink-600 hover:bg-pink-700 disabled:bg-gray-600 text-white rounded text-xs font-medium transition-colors"
                    >
                        🎨 Canva-Style Enhance
                    </button>
                </div>
            )}

            {/* Response Display */}
            {aiResponse && (
                <div className="bg-[#1E1E1E] border border-[#3E3E3E] p-3 rounded">
                    <h4 className="text-xs font-semibold text-white mb-2">AI Response</h4>
                    <div className="text-xs text-gray-300 whitespace-pre-wrap font-mono max-h-64 overflow-y-auto">
                        {aiResponse}
                    </div>
                </div>
            )}
        </div>
    );
}

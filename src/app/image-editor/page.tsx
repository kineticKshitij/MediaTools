'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import AITools from './ai-tools';

type Tool = 'none' | 'crop' | 'resize' | 'rotate' | 'filter' | 'draw' | 'text' | 'shapes';
type FilterType = 'none' | 'grayscale' | 'sepia' | 'invert' | 'saturate' | 'hueRotate' | 'vintage' | 'cool' | 'warm';
type ShapeType = 'rectangle' | 'circle' | 'triangle' | 'star' | 'heart' | 'arrow' | 'line';

interface DrawLine {
    points: { x: number; y: number }[];
    color: string;
    width: number;
}

interface TextItem {
    x: number;
    y: number;
    text: string;
    color: string;
    fontSize: number;
    id: string;
}

interface Shape {
    type: ShapeType;
    x: number;
    y: number;
    width: number;
    height: number;
    fillColor: string;
    strokeColor: string;
    strokeWidth: number;
    opacity: number;
    id: string;
}

interface CropArea {
    x: number;
    y: number;
    width: number;
    height: number;
}

export default function ImageEditor() {
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [originalImage, setOriginalImage] = useState<string | null>(null); // Store original for reset
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [currentTool, setCurrentTool] = useState<Tool>('none');
    const [rotation, setRotation] = useState(0);
    const [filter, setFilter] = useState<FilterType>('none');
    const [brightness, setBrightness] = useState(100);
    const [contrast, setContrast] = useState(100);
    const [blur, setBlur] = useState(0);
    const [scale, setScale] = useState(100);
    const [flipH, setFlipH] = useState(false);
    const [flipV, setFlipV] = useState(false);

    // Drawing states
    const [lines, setLines] = useState<DrawLine[]>([]);
    const [drawColor, setDrawColor] = useState('#FF0000');
    const [drawWidth, setDrawWidth] = useState(3);
    const [isDrawing, setIsDrawing] = useState(false);

    // Text states
    const [texts, setTexts] = useState<TextItem[]>([]);
    const [textColor, setTextColor] = useState('#000000');
    const [fontSize, setFontSize] = useState(24);
    const [currentText, setCurrentText] = useState('Sample Text');

    // Shape states
    const [shapes, setShapes] = useState<Shape[]>([]);
    const [selectedShape, setSelectedShape] = useState<ShapeType>('rectangle');
    const [shapeFillColor, setShapeFillColor] = useState('#3B82F6');
    const [shapeStrokeColor, setShapeStrokeColor] = useState('#1F2937');
    const [shapeStrokeWidth, setShapeStrokeWidth] = useState(3);
    const [shapeOpacity, setShapeOpacity] = useState(1);
    const [isDrawingShape, setIsDrawingShape] = useState(false);
    const [shapeStart, setShapeStart] = useState<{ x: number; y: number } | null>(null);

    // Crop states
    const [cropArea, setCropArea] = useState<CropArea | null>(null);
    const [isCropping, setIsCropping] = useState(false);
    const [cropStart, setCropStart] = useState<{ x: number; y: number } | null>(null);

    // AI states
    const [isAIProcessing, setIsAIProcessing] = useState(false);

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && file.type.startsWith('image/')) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onload = (e) => {
                const imageData = e.target?.result as string;
                setSelectedImage(imageData);
                setOriginalImage(imageData); // Store original for reset
            };
            reader.readAsDataURL(file);
        }
    };

    useEffect(() => {
        if (selectedImage && canvasRef.current && imgRef.current && currentTool !== 'draw' && currentTool !== 'text' && currentTool !== 'crop' && currentTool !== 'shapes') {
            // Small delay to ensure smooth rendering
            const timer = setTimeout(() => applyEdits(), 50);
            return () => clearTimeout(timer);
        }
    }, [selectedImage, rotation, filter, brightness, contrast, blur, scale, flipH, flipV, lines, texts, shapes]);

    const applyEdits = () => {
        const canvas = canvasRef.current;
        const img = imgRef.current;
        if (!canvas || !img) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const targetWidth = (img.naturalWidth * scale) / 100;
        const targetHeight = (img.naturalHeight * scale) / 100;

        canvas.width = targetWidth;
        canvas.height = targetHeight;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.save();

        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

        let filterString = '';
        if (filter === 'grayscale') {
            filterString = 'grayscale(100%)';
        } else if (filter === 'sepia') {
            filterString = 'sepia(100%)';
        } else if (filter === 'invert') {
            filterString = 'invert(100%)';
        } else if (filter === 'saturate') {
            filterString = 'saturate(200%)';
        } else if (filter === 'hueRotate') {
            filterString = 'hue-rotate(90deg)';
        } else if (filter === 'vintage') {
            filterString = 'sepia(50%) contrast(120%) brightness(90%)';
        } else if (filter === 'cool') {
            filterString = 'saturate(120%) hue-rotate(-10deg) brightness(105%)';
        } else if (filter === 'warm') {
            filterString = 'saturate(120%) hue-rotate(10deg) brightness(105%)';
        } else {
            filterString = `brightness(${brightness}%) contrast(${contrast}%) blur(${blur}px)`;
        }
        ctx.filter = filterString;

        ctx.drawImage(img, -canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height);
        ctx.restore();

        // Draw lines
        lines.forEach(line => {
            ctx.beginPath();
            ctx.strokeStyle = line.color;
            ctx.lineWidth = line.width;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            line.points.forEach((point, index) => {
                if (index === 0) {
                    ctx.moveTo(point.x, point.y);
                } else {
                    ctx.lineTo(point.x, point.y);
                }
            });
            ctx.stroke();
        });

        // Draw texts
        texts.forEach(textItem => {
            ctx.font = `bold ${textItem.fontSize}px Arial`;
            ctx.fillStyle = textItem.color;
            ctx.fillText(textItem.text, textItem.x, textItem.y);
        });

        // Draw shapes
        shapes.forEach(shape => {
            ctx.save();
            ctx.globalAlpha = shape.opacity;
            ctx.fillStyle = shape.fillColor;
            ctx.strokeStyle = shape.strokeColor;
            ctx.lineWidth = shape.strokeWidth;

            const centerX = shape.x + shape.width / 2;
            const centerY = shape.y + shape.height / 2;

            switch (shape.type) {
                case 'rectangle':
                    ctx.fillRect(shape.x, shape.y, shape.width, shape.height);
                    ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
                    break;

                case 'circle':
                    ctx.beginPath();
                    const radius = Math.min(Math.abs(shape.width), Math.abs(shape.height)) / 2;
                    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                    break;

                case 'triangle':
                    ctx.beginPath();
                    ctx.moveTo(centerX, shape.y);
                    ctx.lineTo(shape.x + shape.width, shape.y + shape.height);
                    ctx.lineTo(shape.x, shape.y + shape.height);
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();
                    break;

                case 'star':
                    drawStar(ctx, centerX, centerY, 5, Math.abs(shape.width) / 2, Math.abs(shape.width) / 4);
                    ctx.fill();
                    ctx.stroke();
                    break;

                case 'heart':
                    drawHeart(ctx, centerX, centerY, Math.abs(shape.width) / 2);
                    ctx.fill();
                    ctx.stroke();
                    break;

                case 'arrow':
                    drawArrow(ctx, shape.x, centerY, shape.x + shape.width, centerY, Math.abs(shape.height) / 3);
                    ctx.fill();
                    ctx.stroke();
                    break;

                case 'line':
                    ctx.beginPath();
                    ctx.moveTo(shape.x, shape.y);
                    ctx.lineTo(shape.x + shape.width, shape.y + shape.height);
                    ctx.stroke();
                    break;
            }

            ctx.restore();
        });
    };

    // Helper functions for complex shapes
    const drawStar = (ctx: CanvasRenderingContext2D, cx: number, cy: number, spikes: number, outerRadius: number, innerRadius: number) => {
        let rot = Math.PI / 2 * 3;
        let x = cx;
        let y = cy;
        const step = Math.PI / spikes;

        ctx.beginPath();
        ctx.moveTo(cx, cy - outerRadius);

        for (let i = 0; i < spikes; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;

            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
        }

        ctx.lineTo(cx, cy - outerRadius);
        ctx.closePath();
    };

    const drawHeart = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
        ctx.beginPath();
        ctx.moveTo(x, y + size / 4);
        ctx.bezierCurveTo(x, y, x - size / 2, y - size / 2, x - size, y + size / 4);
        ctx.bezierCurveTo(x - size, y + size / 2, x - size / 2, y + size, x, y + size * 1.3);
        ctx.bezierCurveTo(x + size / 2, y + size, x + size, y + size / 2, x + size, y + size / 4);
        ctx.bezierCurveTo(x + size, y - size / 2, x, y, x, y + size / 4);
        ctx.closePath();
    };

    const drawArrow = (ctx: CanvasRenderingContext2D, fromX: number, fromY: number, toX: number, toY: number, headSize: number) => {
        const angle = Math.atan2(toY - fromY, toX - fromX);

        ctx.beginPath();
        ctx.moveTo(fromX, fromY);
        ctx.lineTo(toX, toY);
        ctx.lineTo(toX - headSize * Math.cos(angle - Math.PI / 6), toY - headSize * Math.sin(angle - Math.PI / 6));
        ctx.moveTo(toX, toY);
        ctx.lineTo(toX - headSize * Math.cos(angle + Math.PI / 6), toY - headSize * Math.sin(angle + Math.PI / 6));
    };

    // Drawing functions with better mouse coordinate handling
    const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };

        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        return { x, y };
    };

    const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const { x, y } = getCanvasCoordinates(e);

        if (currentTool === 'draw') {
            setIsDrawing(true);
            setLines([...lines, { points: [{ x, y }], color: drawColor, width: drawWidth }]);
        } else if (currentTool === 'text') {
            const newText: TextItem = {
                x,
                y,
                text: currentText,
                color: textColor,
                fontSize: fontSize,
                id: Date.now().toString()
            };
            setTexts([...texts, newText]);
            setTimeout(() => applyEdits(), 10);
        } else if (currentTool === 'shapes') {
            setIsDrawingShape(true);
            setShapeStart({ x, y });
        } else if (currentTool === 'crop') {
            setIsCropping(true);
            setCropStart({ x, y });
            setCropArea({ x, y, width: 0, height: 0 });
        }
    };

    const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const { x, y } = getCanvasCoordinates(e);

        if (isDrawing && currentTool === 'draw') {
            const newLines = [...lines];
            const currentLine = newLines[newLines.length - 1];
            currentLine.points.push({ x, y });
            setLines(newLines);

            const ctx = canvas.getContext('2d');
            if (ctx && currentLine.points.length > 1) {
                const lastPoint = currentLine.points[currentLine.points.length - 2];
                ctx.beginPath();
                ctx.strokeStyle = currentLine.color;
                ctx.lineWidth = currentLine.width;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.moveTo(lastPoint.x, lastPoint.y);
                ctx.lineTo(x, y);
                ctx.stroke();
            }
        } else if (isDrawingShape && currentTool === 'shapes' && shapeStart) {
            const width = x - shapeStart.x;
            const height = y - shapeStart.y;

            // Redraw everything first
            applyEdits();

            // Preview shape
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.save();
                ctx.globalAlpha = shapeOpacity;
                ctx.fillStyle = shapeFillColor;
                ctx.strokeStyle = shapeStrokeColor;
                ctx.lineWidth = shapeStrokeWidth;

                const centerX = shapeStart.x + width / 2;
                const centerY = shapeStart.y + height / 2;

                switch (selectedShape) {
                    case 'rectangle':
                        ctx.fillRect(shapeStart.x, shapeStart.y, width, height);
                        ctx.strokeRect(shapeStart.x, shapeStart.y, width, height);
                        break;
                    case 'circle':
                        ctx.beginPath();
                        const radius = Math.min(Math.abs(width), Math.abs(height)) / 2;
                        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.stroke();
                        break;
                    case 'triangle':
                        ctx.beginPath();
                        ctx.moveTo(centerX, shapeStart.y);
                        ctx.lineTo(shapeStart.x + width, shapeStart.y + height);
                        ctx.lineTo(shapeStart.x, shapeStart.y + height);
                        ctx.closePath();
                        ctx.fill();
                        ctx.stroke();
                        break;
                    case 'star':
                        drawStar(ctx, centerX, centerY, 5, Math.abs(width) / 2, Math.abs(width) / 4);
                        ctx.fill();
                        ctx.stroke();
                        break;
                    case 'heart':
                        drawHeart(ctx, centerX, centerY, Math.abs(width) / 2);
                        ctx.fill();
                        ctx.stroke();
                        break;
                    case 'arrow':
                        drawArrow(ctx, shapeStart.x, centerY, shapeStart.x + width, centerY, Math.abs(height) / 3);
                        ctx.fill();
                        ctx.stroke();
                        break;
                    case 'line':
                        ctx.beginPath();
                        ctx.moveTo(shapeStart.x, shapeStart.y);
                        ctx.lineTo(x, y);
                        ctx.stroke();
                        break;
                }

                ctx.restore();
            }
        } else if (isCropping && currentTool === 'crop' && cropStart) {
            const width = x - cropStart.x;
            const height = y - cropStart.y;
            setCropArea({ x: cropStart.x, y: cropStart.y, width, height });

            // Redraw the image first
            applyEdits();

            const ctx = canvas.getContext('2d');
            if (ctx) {
                // Draw rectangle handling negative dimensions
                const rectX = width < 0 ? cropStart.x + width : cropStart.x;
                const rectY = height < 0 ? cropStart.y + height : cropStart.y;
                const rectWidth = Math.abs(width);
                const rectHeight = Math.abs(height);

                // Draw bright blue selection rectangle
                ctx.strokeStyle = '#3B82F6';
                ctx.lineWidth = 3;
                ctx.setLineDash([10, 5]);
                ctx.strokeRect(rectX, rectY, rectWidth, rectHeight);
                ctx.setLineDash([]);

                // Draw corner handles for better visibility
                const handleSize = 8;
                ctx.fillStyle = '#3B82F6';
                // Top-left
                ctx.fillRect(rectX - handleSize / 2, rectY - handleSize / 2, handleSize, handleSize);
                // Top-right
                ctx.fillRect(rectX + rectWidth - handleSize / 2, rectY - handleSize / 2, handleSize, handleSize);
                // Bottom-left
                ctx.fillRect(rectX - handleSize / 2, rectY + rectHeight - handleSize / 2, handleSize, handleSize);
                // Bottom-right
                ctx.fillRect(rectX + rectWidth - handleSize / 2, rectY + rectHeight - handleSize / 2, handleSize, handleSize);
            }
        }
    };

    const handleCanvasMouseUp = () => {
        if (isDrawingShape && shapeStart && currentTool === 'shapes') {
            const canvas = canvasRef.current;
            if (canvas) {
                const rect = canvas.getBoundingClientRect();
                const x = (window.event as MouseEvent).clientX;
                const y = (window.event as MouseEvent).clientY;
                const scaleX = canvas.width / rect.width;
                const scaleY = canvas.height / rect.height;
                const endX = (x - rect.left) * scaleX;
                const endY = (y - rect.top) * scaleY;

                const width = endX - shapeStart.x;
                const height = endY - shapeStart.y;

                // Only add shape if it has reasonable size
                if (Math.abs(width) > 10 && Math.abs(height) > 10) {
                    const newShape: Shape = {
                        type: selectedShape,
                        x: shapeStart.x,
                        y: shapeStart.y,
                        width,
                        height,
                        fillColor: shapeFillColor,
                        strokeColor: shapeStrokeColor,
                        strokeWidth: shapeStrokeWidth,
                        opacity: shapeOpacity,
                        id: Date.now().toString()
                    };
                    setShapes([...shapes, newShape]);
                }
            }
            setIsDrawingShape(false);
            setShapeStart(null);
            setTimeout(() => applyEdits(), 10);
        }

        setIsDrawing(false);
        setIsCropping(false);
        if (currentTool === 'draw') {
            applyEdits();
        }
    };

    const applyCrop = () => {
        if (!cropArea || Math.abs(cropArea.width) <= 0 || Math.abs(cropArea.height) <= 0) return;

        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        // Handle negative dimensions (dragging from right to left or bottom to top)
        const cropX = cropArea.width < 0 ? cropArea.x + cropArea.width : cropArea.x;
        const cropY = cropArea.height < 0 ? cropArea.y + cropArea.height : cropArea.y;
        const cropWidth = Math.abs(cropArea.width);
        const cropHeight = Math.abs(cropArea.height);

        // Get the cropped image data
        const imageData = ctx.getImageData(cropX, cropY, cropWidth, cropHeight);

        // Resize canvas to cropped dimensions
        canvas.width = cropWidth;
        canvas.height = cropHeight;

        // Put the cropped image data
        ctx.putImageData(imageData, 0, 0);

        // Convert canvas to data URL and update the base image
        const croppedDataUrl = canvas.toDataURL();
        setSelectedImage(croppedDataUrl);

        // Clear crop area and annotations since we're starting fresh with cropped image
        setCropArea(null);
        setLines([]);
        setTexts([]);
        setShapes([]);
        setCurrentTool('none');

        // Reset transformations for the new cropped image
        setScale(100);
        setRotation(0);
        setFlipH(false);
        setFlipV(false);
    };

    const clearAnnotations = () => {
        setLines([]);
        setTexts([]);
        setShapes([]);
        applyEdits();
    };

    const downloadImage = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        canvas.toBlob((blob) => {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `edited-${imageFile?.name || 'image.png'}`;
            a.click();
            URL.revokeObjectURL(url);
        });
    };

    const resetImage = () => {
        // Restore original image if it exists
        if (originalImage) {
            setSelectedImage(originalImage);
        }
        setRotation(0);
        setFilter('none');
        setBrightness(100);
        setContrast(100);
        setBlur(0);
        setScale(100);
        setFlipH(false);
        setFlipV(false);
        setCurrentTool('none');
        setLines([]);
        setTexts([]);
        setShapes([]);
        setCropArea(null);
    };

    return (
        <div className="h-screen flex flex-col bg-[#1E1E1E] text-white overflow-hidden">
            {/* Figma-style Top Toolbar */}
            <header className="h-12 bg-[#2C2C2C] border-b border-[#3E3E3E] flex items-center justify-between px-4 shrink-0">
                {/* Left - Logo & Menu */}
                <div className="flex items-center gap-4">
                    <Link href="/" className="text-sm font-semibold hover:text-blue-400 transition-colors flex items-center gap-2">
                        <span className="text-lg">←</span> MediaTools
                    </Link>
                    <div className="h-6 w-px bg-[#3E3E3E]"></div>
                    <span className="text-xs text-gray-400 font-medium">
                        {imageFile?.name || 'Untitled'}
                    </span>
                </div>

                {/* Center - View Controls */}
                <div className="flex items-center gap-2">
                    <button className="px-3 py-1 text-xs text-gray-300 hover:bg-[#3E3E3E] rounded transition-colors">
                        100%
                    </button>
                    <div className="h-6 w-px bg-[#3E3E3E]"></div>
                    <Link href="/text-to-image" className="px-3 py-1 text-xs text-gray-300 hover:bg-[#3E3E3E] rounded transition-colors">
                        Text-to-Image
                    </Link>
                </div>

                {/* Right - Actions */}
                <div className="flex items-center gap-2">
                    {selectedImage && (
                        <>
                            <button
                                onClick={resetImage}
                                className="px-3 py-1.5 text-xs font-medium text-gray-300 hover:bg-[#3E3E3E] rounded transition-colors"
                            >
                                Reset
                            </button>
                            <button
                                onClick={downloadImage}
                                className="px-3 py-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 rounded transition-colors"
                            >
                                Export
                            </button>
                        </>
                    )}
                </div>
            </header>

            {!selectedImage ? (
                <main className="flex-1 flex items-center justify-center p-8">
                    <div className="max-w-4xl w-full">
                        {/* Upload Card */}
                        <div className="bg-[#2C2C2C] border border-[#3E3E3E] rounded-lg p-12 mb-8">
                            <h2 className="text-2xl font-semibold text-white mb-8 text-center">
                                Upload Image
                            </h2>

                            <label className="flex flex-col items-center justify-center w-full h-80 border-2 border-dashed border-[#5E5E5E] rounded-lg cursor-pointer hover:border-blue-500 hover:bg-[#3E3E3E]/30 transition-all">
                                <div className="flex flex-col items-center justify-center">
                                    <div className="text-6xl mb-6">📁</div>
                                    <p className="mb-3 text-lg font-medium text-white">
                                        Drop image here
                                    </p>
                                    <p className="text-sm text-gray-400">
                                        or click to browse
                                    </p>
                                    <p className="text-xs text-gray-500 mt-4">
                                        PNG, JPG, WEBP - Max 10MB
                                    </p>
                                </div>
                                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                            </label>
                        </div>

                        {/* Features Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {[
                                { icon: '✂️', label: 'Crop & Resize' },
                                { icon: '🎨', label: 'Filters & Effects' },
                                { icon: '✏️', label: 'Draw & Annotate' },
                                { icon: '🔄', label: 'Transform & Rotate' },
                                { icon: '💬', label: 'Add Text' },
                                { icon: '🤖', label: 'AI Enhancement' },
                            ].map((feature, i) => (
                                <div key={i} className="bg-[#2C2C2C] border border-[#3E3E3E] rounded-lg p-6 text-center hover:border-blue-500 transition-all">
                                    <div className="text-3xl mb-3">{feature.icon}</div>
                                    <h3 className="text-sm font-medium text-gray-300">{feature.label}</h3>
                                </div>
                            ))}
                        </div>
                    </div>
                </main>
            ) : (
                <div className="flex-1 flex overflow-hidden">
                    {/* Left Toolbar - Figma Style */}
                    <div className="w-12 bg-[#2C2C2C] border-r border-[#3E3E3E] flex flex-col items-center py-4 gap-1 shrink-0">
                        {[
                            { id: 'none', icon: '🔍', label: 'Select', shortcut: 'V' },
                            { id: 'crop', icon: '✂️', label: 'Crop', shortcut: 'C' },
                            { id: 'draw', icon: '✏️', label: 'Pen', shortcut: 'P' },
                            { id: 'shapes', icon: '⬛', label: 'Shape', shortcut: 'R' },
                            { id: 'text', icon: 'T', label: 'Text', shortcut: 'T' },
                        ].map((tool) => (
                            <button
                                key={tool.id}
                                onClick={() => setCurrentTool(currentTool === tool.id as Tool ? 'none' : tool.id as Tool)}
                                className={`w-10 h-10 flex items-center justify-center rounded transition-all text-lg ${currentTool === tool.id
                                    ? 'bg-[#3E3E3E] text-white'
                                    : 'text-gray-400 hover:bg-[#3E3E3E] hover:text-white'
                                    }`}
                                title={`${tool.label} (${tool.shortcut})`}
                            >
                                {tool.icon}
                            </button>
                        ))}
                        <div className="h-px w-8 bg-[#3E3E3E] my-2"></div>
                        {[
                            { id: 'resize', icon: '📏', label: 'Scale' },
                            { id: 'rotate', icon: '🔄', label: 'Rotate' },
                            { id: 'filter', icon: '🎨', label: 'Filter' },
                        ].map((tool) => (
                            <button
                                key={tool.id}
                                onClick={() => setCurrentTool(currentTool === tool.id as Tool ? 'none' : tool.id as Tool)}
                                className={`w-10 h-10 flex items-center justify-center rounded transition-all text-lg ${currentTool === tool.id
                                    ? 'bg-[#3E3E3E] text-white'
                                    : 'text-gray-400 hover:bg-[#3E3E3E] hover:text-white'
                                    }`}
                                title={tool.label}
                            >
                                {tool.icon}
                            </button>
                        ))}
                    </div>

                    {/* Center Canvas Area */}
                    <div className="flex-1 flex flex-col bg-[#1E1E1E]">
                        {/* Canvas Toolbar */}
                        <div className="h-10 bg-[#2C2C2C] border-b border-[#3E3E3E] flex items-center justify-between px-4">
                            <div className="flex items-center gap-2">
                                {(lines.length > 0 || texts.length > 0 || shapes.length > 0) && (
                                    <button
                                        onClick={clearAnnotations}
                                        className="px-2 py-1 text-xs text-gray-300 hover:bg-[#3E3E3E] rounded transition-colors"
                                    >
                                        Clear Annotations
                                    </button>
                                )}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                                <span>{currentTool === 'none' ? 'Select Tool' : currentTool.charAt(0).toUpperCase() + currentTool.slice(1)}</span>
                            </div>
                        </div>

                        {/* Canvas */}
                        <div className="flex-1 overflow-auto bg-[#282828] flex items-center justify-center p-8">
                            <div className="relative max-w-full max-h-full flex items-center justify-center">
                                <img ref={imgRef} src={selectedImage} alt="Source" className="hidden" onLoad={applyEdits} />
                                <canvas
                                    ref={canvasRef}
                                    onMouseDown={handleCanvasMouseDown}
                                    onMouseMove={handleCanvasMouseMove}
                                    onMouseUp={handleCanvasMouseUp}
                                    onMouseLeave={handleCanvasMouseUp}
                                    style={{
                                        cursor: currentTool === 'draw' ? 'crosshair' :
                                            currentTool === 'text' ? 'text' :
                                                currentTool === 'crop' ? 'crosshair' :
                                                    currentTool === 'shapes' ? 'crosshair' : 'default',
                                        maxWidth: 'calc(100vw - 400px)',
                                        maxHeight: 'calc(100vh - 150px)',
                                        width: 'auto',
                                        height: 'auto',
                                        display: 'block',
                                        boxShadow: '0 8px 32px rgba(0,0,0,0.4)'
                                    }}
                                    className="rounded"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Right Properties Panel - Figma Style */}
                    <div className="w-64 bg-[#2C2C2C] border-l border-[#3E3E3E] shrink-0 overflow-y-auto">
                        <div className="p-4 space-y-6">
                            {/* Tool-specific controls */}
                            {currentTool === 'none' && (
                                <div className="text-center py-8">
                                    <div className="text-4xl mb-3">🎨</div>
                                    <p className="text-sm text-gray-400">Select a tool to start editing</p>
                                </div>
                            )}

                            {currentTool === 'crop' && (
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-white">Crop</h3>
                                    <div className="bg-[#1E1E1E] rounded p-3 text-xs text-gray-400 space-y-2">
                                        <p>1. Click and drag on canvas</p>
                                        <p>2. Adjust selection area</p>
                                        <p>3. Click Apply to crop</p>
                                    </div>
                                    {cropArea && Math.abs(cropArea.width) > 10 && (
                                        <>
                                            <div className="bg-[#1E1E1E] rounded p-3 text-xs space-y-1">
                                                <div className="flex justify-between">
                                                    <span className="text-gray-400">Width</span>
                                                    <span className="text-white">{Math.abs(Math.round(cropArea.width))}px</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-400">Height</span>
                                                    <span className="text-white">{Math.abs(Math.round(cropArea.height))}px</span>
                                                </div>
                                            </div>
                                            <button
                                                onClick={applyCrop}
                                                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded transition-colors"
                                            >
                                                Apply Crop
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setCropArea(null);
                                                    setCropStart(null);
                                                    applyEdits();
                                                }}
                                                className="w-full px-4 py-2 bg-[#3E3E3E] hover:bg-[#4E4E4E] text-gray-300 text-sm font-medium rounded transition-colors"
                                            >
                                                Cancel
                                            </button>
                                        </>
                                    )}
                                </div>
                            )}

                            {currentTool === 'draw' && (
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-white">Pen Tool</h3>
                                    <div>
                                        <label className="text-xs text-gray-400 block mb-2">Color</label>
                                        <input
                                            type="color"
                                            value={drawColor}
                                            onChange={(e) => setDrawColor(e.target.value)}
                                            className="w-full h-10 rounded cursor-pointer bg-[#1E1E1E] border border-[#3E3E3E]"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-400 block mb-2">Stroke Width</label>
                                        <input
                                            type="range"
                                            min="1"
                                            max="20"
                                            value={drawWidth}
                                            onChange={(e) => setDrawWidth(Number(e.target.value))}
                                            className="w-full"
                                        />
                                        <div className="text-xs text-gray-400 mt-1">{drawWidth}px</div>
                                    </div>
                                </div>
                            )}

                            {currentTool === 'text' && (
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-white">Text</h3>
                                    <div>
                                        <label className="text-xs text-gray-400 block mb-2">Content</label>
                                        <input
                                            type="text"
                                            value={currentText}
                                            onChange={(e) => setCurrentText(e.target.value)}
                                            className="w-full px-3 py-2 bg-[#1E1E1E] border border-[#3E3E3E] rounded text-sm text-white focus:border-blue-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-400 block mb-2">Color</label>
                                        <input
                                            type="color"
                                            value={textColor}
                                            onChange={(e) => setTextColor(e.target.value)}
                                            className="w-full h-10 rounded cursor-pointer bg-[#1E1E1E] border border-[#3E3E3E]"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-400 block mb-2">Font Size</label>
                                        <input
                                            type="range"
                                            min="12"
                                            max="72"
                                            value={fontSize}
                                            onChange={(e) => setFontSize(Number(e.target.value))}
                                            className="w-full"
                                        />
                                        <div className="text-xs text-gray-400 mt-1">{fontSize}px</div>
                                    </div>
                                    <p className="text-xs text-gray-400 italic">Click on canvas to add text</p>
                                </div>
                            )}

                            {currentTool === 'resize' && (
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-white">Scale</h3>
                                    <div>
                                        <label className="text-xs text-gray-400 block mb-2">Size</label>
                                        <input
                                            type="range"
                                            min="10"
                                            max="200"
                                            value={scale}
                                            onChange={(e) => setScale(Number(e.target.value))}
                                            className="w-full"
                                        />
                                        <div className="text-xs text-gray-400 mt-1">{scale}%</div>
                                    </div>
                                </div>
                            )}

                            {currentTool === 'shapes' && (
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-white">Shapes</h3>
                                    <div className="grid grid-cols-4 gap-2">
                                        {[
                                            { type: 'rectangle' as ShapeType, icon: '⬛' },
                                            { type: 'circle' as ShapeType, icon: '⭕' },
                                            { type: 'triangle' as ShapeType, icon: '🔺' },
                                            { type: 'star' as ShapeType, icon: '⭐' },
                                            { type: 'heart' as ShapeType, icon: '❤️' },
                                            { type: 'arrow' as ShapeType, icon: '➡️' },
                                            { type: 'line' as ShapeType, icon: '━' },
                                        ].map((shape) => (
                                            <button
                                                key={shape.type}
                                                onClick={() => setSelectedShape(shape.type)}
                                                className={`w-10 h-10 flex items-center justify-center text-xl rounded transition-all ${selectedShape === shape.type
                                                    ? 'bg-blue-600 text-white'
                                                    : 'bg-[#1E1E1E] text-gray-400 hover:bg-[#3E3E3E] hover:text-white'
                                                    }`}
                                            >
                                                {shape.icon}
                                            </button>
                                        ))}
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-400 block mb-2">Fill Color</label>
                                        <input
                                            type="color"
                                            value={shapeFillColor}
                                            onChange={(e) => setShapeFillColor(e.target.value)}
                                            className="w-full h-10 rounded cursor-pointer bg-[#1E1E1E] border border-[#3E3E3E]"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-400 block mb-2">Stroke Color</label>
                                        <input
                                            type="color"
                                            value={shapeStrokeColor}
                                            onChange={(e) => setShapeStrokeColor(e.target.value)}
                                            className="w-full h-10 rounded cursor-pointer bg-[#1E1E1E] border border-[#3E3E3E]"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-400 block mb-2">Stroke Width</label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="10"
                                            value={shapeStrokeWidth}
                                            onChange={(e) => setShapeStrokeWidth(Number(e.target.value))}
                                            className="w-full"
                                        />
                                        <div className="text-xs text-gray-400 mt-1">{shapeStrokeWidth}px</div>
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-400 block mb-2">Opacity</label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="100"
                                            value={shapeOpacity * 100}
                                            onChange={(e) => setShapeOpacity(Number(e.target.value) / 100)}
                                            className="w-full"
                                        />
                                        <div className="text-xs text-gray-400 mt-1">{Math.round(shapeOpacity * 100)}%</div>
                                    </div>
                                </div>
                            )}

                            {currentTool === 'rotate' && (
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-white">Transform</h3>
                                    <div>
                                        <label className="text-xs text-gray-400 block mb-2">Rotation</label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="360"
                                            value={rotation}
                                            onChange={(e) => setRotation(Number(e.target.value))}
                                            className="w-full"
                                        />
                                        <div className="text-xs text-gray-400 mt-1">{rotation}°</div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button
                                            onClick={() => setFlipH(!flipH)}
                                            className={`px-3 py-2 text-xs font-medium rounded transition-all ${flipH
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-[#1E1E1E] text-gray-400 hover:bg-[#3E3E3E]'
                                                }`}
                                        >
                                            ↔️ Flip H
                                        </button>
                                        <button
                                            onClick={() => setFlipV(!flipV)}
                                            className={`px-3 py-2 text-xs font-medium rounded transition-all ${flipV
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-[#1E1E1E] text-gray-400 hover:bg-[#3E3E3E]'
                                                }`}
                                        >
                                            ↕️ Flip V
                                        </button>
                                    </div>
                                </div>
                            )}

                            {currentTool === 'filter' && (
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-white">Filters</h3>
                                    <div>
                                        <label className="text-xs text-gray-400 block mb-2">Preset</label>
                                        <select
                                            value={filter}
                                            onChange={(e) => setFilter(e.target.value as FilterType)}
                                            className="w-full px-3 py-2 bg-[#1E1E1E] border border-[#3E3E3E] rounded text-sm text-white focus:border-blue-500 outline-none"
                                        >
                                            <option value="none">None</option>
                                            <option value="grayscale">Grayscale</option>
                                            <option value="sepia">Sepia</option>
                                            <option value="invert">Invert</option>
                                            <option value="saturate">Saturate</option>
                                            <option value="hueRotate">Hue Rotate</option>
                                            <option value="vintage">Vintage</option>
                                            <option value="cool">Cool</option>
                                            <option value="warm">Warm</option>
                                        </select>
                                    </div>

                                    {filter === 'none' && (
                                        <>
                                            <div>
                                                <label className="text-xs text-gray-400 block mb-2">Brightness</label>
                                                <input
                                                    type="range"
                                                    min="0"
                                                    max="200"
                                                    value={brightness}
                                                    onChange={(e) => setBrightness(Number(e.target.value))}
                                                    className="w-full"
                                                />
                                                <div className="text-xs text-gray-400 mt-1">{brightness}%</div>
                                            </div>
                                            <div>
                                                <label className="text-xs text-gray-400 block mb-2">Contrast</label>
                                                <input
                                                    type="range"
                                                    min="0"
                                                    max="200"
                                                    value={contrast}
                                                    onChange={(e) => setContrast(Number(e.target.value))}
                                                    className="w-full"
                                                />
                                                <div className="text-xs text-gray-400 mt-1">{contrast}%</div>
                                            </div>
                                            <div>
                                                <label className="text-xs text-gray-400 block mb-2">Blur</label>
                                                <input
                                                    type="range"
                                                    min="0"
                                                    max="10"
                                                    value={blur}
                                                    onChange={(e) => setBlur(Number(e.target.value))}
                                                    className="w-full"
                                                />
                                                <div className="text-xs text-gray-400 mt-1">{blur}px</div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            {/* AI Tools Panel */}
                            <div className="border-t border-[#3E3E3E] pt-4">
                                <h3 className="text-sm font-semibold text-white mb-4">AI Tools</h3>
                                <AITools
                                    imageData={selectedImage}
                                    onAIEdit={(editedImage) => setSelectedImage(editedImage)}
                                    onProcessing={setIsAIProcessing}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

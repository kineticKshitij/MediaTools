'use client';

import { useState } from 'react';
import Link from 'next/link';

type ToolType = 'lock' | 'unlock' | 'merge' | 'split' | null;

export default function PDFTools() {
    const [selectedTool, setSelectedTool] = useState<ToolType>(null);
    const [pdfFile, setPdfFile] = useState<File | null>(null);
    const [password, setPassword] = useState('');

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && file.type === 'application/pdf') {
            setPdfFile(file);
        }
    };

    const tools = [
        {
            id: 'lock' as ToolType,
            icon: '🔒',
            title: 'Lock PDF',
            description: 'Add password protection to your PDF',
            color: 'purple'
        },
        {
            id: 'unlock' as ToolType,
            icon: '🔓',
            title: 'Unlock PDF',
            description: 'Remove password from PDF',
            color: 'green'
        },
        {
            id: 'merge' as ToolType,
            icon: '🔗',
            title: 'Merge PDFs',
            description: 'Combine multiple PDFs into one',
            color: 'blue'
        },
        {
            id: 'split' as ToolType,
            icon: '✂️',
            title: 'Split PDF',
            description: 'Extract pages from PDF',
            color: 'orange'
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 dark:from-gray-900 dark:to-gray-800">
            {/* Header */}
            <header className="border-b border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
                <div className="container mx-auto px-4 py-4">
                    <Link href="/" className="text-purple-600 hover:text-purple-700 text-sm mb-1 block">
                        ← Back to Home
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                        🔒 PDF Security Tools
                    </h1>
                </div>
            </header>

            <main className="container mx-auto px-4 py-8">
                {!selectedTool ? (
                    /* Tool Selection */
                    <div className="max-w-4xl mx-auto">
                        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-8 text-center">
                            Choose a Tool
                        </h2>

                        <div className="grid md:grid-cols-2 gap-6">
                            {tools.map((tool) => (
                                <button
                                    key={tool.id}
                                    onClick={() => setSelectedTool(tool.id)}
                                    className="group bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-8 text-left border-2 border-transparent hover:border-purple-500"
                                >
                                    <div className="text-5xl mb-4">{tool.icon}</div>
                                    <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                                        {tool.title}
                                    </h3>
                                    <p className="text-gray-600 dark:text-gray-300">
                                        {tool.description}
                                    </p>
                                    <div className="mt-4 text-purple-600 dark:text-purple-400 font-semibold group-hover:translate-x-2 transition-transform">
                                        Get Started →
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    /* Tool Interface */
                    <div className="max-w-2xl mx-auto">
                        <button
                            onClick={() => {
                                setSelectedTool(null);
                                setPdfFile(null);
                                setPassword('');
                            }}
                            className="text-purple-600 hover:text-purple-700 text-sm mb-4 flex items-center gap-1"
                        >
                            ← Back to tools
                        </button>

                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
                            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">
                                {tools.find(t => t.id === selectedTool)?.icon}{' '}
                                {tools.find(t => t.id === selectedTool)?.title}
                            </h2>

                            {/* File Upload */}
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Upload PDF File
                                </label>
                                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-purple-500 dark:hover:border-purple-400 transition-colors bg-gray-50 dark:bg-gray-700/50">
                                    <div className="flex flex-col items-center justify-center">
                                        <svg className="w-8 h-8 mb-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                        </svg>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            {pdfFile ? pdfFile.name : 'Click to upload PDF'}
                                        </p>
                                    </div>
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept="application/pdf"
                                        onChange={handleFileUpload}
                                    />
                                </label>
                            </div>

                            {/* Password Field for Lock/Unlock */}
                            {(selectedTool === 'lock' || selectedTool === 'unlock') && (
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        {selectedTool === 'lock' ? 'Set Password' : 'Enter Password'}
                                    </label>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter password"
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                                    />
                                </div>
                            )}

                            {/* Additional Files for Merge */}
                            {selectedTool === 'merge' && pdfFile && (
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Add More PDFs
                                    </label>
                                    <button className="w-full px-4 py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-400 hover:border-purple-500 transition-colors">
                                        + Add Another PDF
                                    </button>
                                </div>
                            )}

                            {/* Page Range for Split */}
                            {selectedTool === 'split' && pdfFile && (
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Page Range
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g., 1-5, 8, 10-12"
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                                    />
                                </div>
                            )}

                            {/* Process Button */}
                            <button
                                disabled={!pdfFile}
                                className="w-full px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold"
                            >
                                {selectedTool === 'lock' && '🔒 Lock PDF'}
                                {selectedTool === 'unlock' && '🔓 Unlock PDF'}
                                {selectedTool === 'merge' && '🔗 Merge PDFs'}
                                {selectedTool === 'split' && '✂️ Split PDF'}
                            </button>

                            {/* Info Box */}
                            <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                                <p className="text-sm text-blue-800 dark:text-blue-300">
                                    <strong>Note:</strong> All PDF processing happens in your browser.
                                    Your files are never uploaded to any server.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

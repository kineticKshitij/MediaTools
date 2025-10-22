# 🎨 MediaTools Pro - AI-Powered Image Editor & PDF Security Suite

A modern, privacy-first web application for professional image editing and PDF security. Built with Next.js 15, React 19, and powered by **Ollama AI** for intelligent photo editing.

## ✨ Features

### 🖼️ Image Editor
- **✂️ Crop & Resize** - Precise cropping with drag-to-select
- **🔄 Rotate & Flip** - 360° rotation with horizontal/vertical flip
- **🎨 Filters** - 9 professional filters (grayscale, sepia, vintage, cool, warm, etc.)
- **✏️ Drawing Tools** - Freehand drawing with customizable colors and brush sizes
- **💬 Text Overlay** - Add text with custom fonts, sizes, and colors
- **⚙️ Manual Adjustments** - Fine-tune brightness, contrast, blur
- **🤖 AI-Powered Editing** - Intelligent suggestions using Ollama vision models ⭐ NEW!

### 🔒 PDF Security (Coming Soon)
- Password protection
- Unlock PDFs
- Merge & Split
- Compression

### 🤖 AI Features (NEW!)
- **Natural Language Queries** - Ask AI about your images
- **Smart Enhancement** - Get specific improvement recommendations
- **Subject Analysis** - AI identifies main objects and composition
- **Lighting Feedback** - Professional lighting suggestions
- **Privacy-First** - All AI processing runs locally on your machine

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### 3. (Optional) Enable AI Features

For AI-powered photo editing, install Ollama:

**macOS:**
```bash
brew install ollama
ollama pull llava:latest
ollama serve
```

**Windows:**
Download from [ollama.ai](https://ollama.ai)

**Linux:**
```bash
curl -fsSL https://ollama.ai/install.sh | sh
ollama pull llava:latest
ollama serve
```

**See [QUICK_START_AI.md](./QUICK_START_AI.md) for detailed setup instructions.**

## 📚 Documentation

- **[AI_PHOTO_EDITING.md](./AI_PHOTO_EDITING.md)** - Comprehensive AI features guide
- **[QUICK_START_AI.md](./QUICK_START_AI.md)** - 5-minute AI setup
- **[AI_VISUAL_GUIDE.md](./AI_VISUAL_GUIDE.md)** - Visual UI walkthrough
- **[AI_INTEGRATION_SUMMARY.md](./AI_INTEGRATION_SUMMARY.md)** - Technical implementation details
- **[IMAGE_EDITOR_FEATURES.md](./IMAGE_EDITOR_FEATURES.md)** - Complete feature list
- **[RESET_FIX.md](./RESET_FIX.md)** - Reset button fix documentation

## 🎯 How to Use

### Basic Image Editing
1. Navigate to **Image Editor** from homepage
2. Upload an image (drag & drop or click)
3. Select a tool from the sidebar (Crop, Draw, Text, etc.)
4. Make your edits
5. Download the result!

### AI-Powered Editing
1. Upload an image in the editor
2. Scroll to **"🤖 AI Photo Assistant"** panel
3. Click **"Test Connection"** (ensure Ollama is running)
4. Try quick actions:
   - **🎨 Analyze Subject** - Identify main objects
   - **✨ Smart Enhance** - Get improvement suggestions
5. Or ask custom questions:
   - "How can I improve this photo?"
   - "What colors dominate this image?"
   - "Suggest edits for better composition"
6. Apply AI recommendations using manual tools
7. Download your enhanced image!

## 🛠️ Tech Stack

- **Framework**: Next.js 15.5.6 with Turbopack
- **React**: 19.1.0
- **TypeScript**: Full type safety
- **Styling**: Tailwind CSS v4
- **Image Processing**: HTML5 Canvas API
- **PDF Tools**: pdf-lib
- **AI**: Ollama with LLaVA vision models
- **Client-Side**: 100% browser-based (no server uploads)

## 🔐 Privacy & Security

✅ **All processing happens in your browser**  
✅ **Images never leave your device**  
✅ **AI runs locally on your machine (via Ollama)**  
✅ **No cloud uploads or external APIs**  
✅ **No tracking or analytics**  
✅ **Your data stays private**

## 📦 Project Structure

```
my-app/
├── src/
│   └── app/
│       ├── page.tsx                 # Homepage
│       ├── image-editor/
│       │   ├── page.tsx             # Image editor main component
│       │   └── ai-tools.tsx         # AI features component (NEW!)
│       └── pdf-tools/
│           └── page.tsx             # PDF tools (coming soon)
├── public/                          # Static assets
├── AI_PHOTO_EDITING.md             # AI features documentation
├── QUICK_START_AI.md               # Quick AI setup guide
└── package.json
```

## 🎨 Features Showcase

### Image Editor Tools
- ✂️ **Crop**: Drag-to-select with visual feedback
- ✏️ **Draw**: Freehand drawing with color picker
- 💬 **Text**: Click-to-place text overlays
- 📏 **Resize**: Scale from 10% to 200%
- 🔄 **Rotate**: 0-360° with flip options
- 🎨 **Filters**: 9 professional filters + manual controls

### AI Capabilities
- 🤖 **Image Analysis**: Describe image content
- 🎨 **Composition Feedback**: Rule of thirds, framing suggestions
- ✨ **Enhancement Suggestions**: Specific brightness/contrast/saturation values
- 💡 **Lighting Analysis**: Identify over/underexposure
- 🖼️ **Subject Detection**: Identify main objects and positions
- 📝 **Natural Language**: Ask anything about your image

## 🌟 Highlights

### Why This Editor?
- 🚀 **Fast** - Client-side processing, instant results
- 🔐 **Private** - Your images never leave your computer
- 🤖 **Intelligent** - AI-powered suggestions
- 💰 **Free** - No subscriptions or hidden costs
- 🎨 **Professional** - Advanced editing tools
- 📱 **Responsive** - Works on desktop, tablet, mobile
- 🌙 **Dark Mode** - Easy on the eyes

### AI Advantages
- **Learn as you edit** - AI explains photography principles
- **Faster workflow** - Know what to adjust immediately
- **Professional results** - AI knows industry best practices
- **No guesswork** - Get specific values to use
- **Completely private** - AI runs on your machine

## 🔜 Roadmap

- [ ] PDF password protection
- [ ] PDF merge/split functionality
- [ ] One-click AI auto-enhance
- [ ] Batch image processing
- [ ] More AI models (style transfer, object removal)
- [ ] Export AI suggestions as presets
- [ ] History/undo for AI suggestions

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Improve documentation

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- **Next.js** - The React Framework
- **Ollama** - Local AI models
- **LLaVA** - Vision-language model
- **Tailwind CSS** - Styling framework
- **pdf-lib** - PDF manipulation

## 📞 Support

For issues or questions:
- Check the [documentation files](./AI_PHOTO_EDITING.md)
- Review [troubleshooting guide](./QUICK_START_AI.md#-common-issues)
- Open an issue on GitHub

---

**Built with ❤️ and AI** 🤖📸

Start editing with intelligence today! 🚀✨

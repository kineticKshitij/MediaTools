# 🚀 Quick Start: AI Photo Editing

## 📦 Installation (5 minutes)

### 1. Install Ollama
**macOS:**
```bash
brew install ollama
```

**Windows:**
Download from [ollama.ai](https://ollama.ai)

**Linux:**
```bash
curl -fsSL https://ollama.ai/install.sh | sh
```

### 2. Install Vision Model
```bash
# This downloads ~4.5GB
ollama pull llava:latest
```

### 3. Start Ollama
```bash
# Option 1: Run as service
ollama serve

# Option 2: Run model directly
ollama run llava
```

That's it! Ollama is now running on `http://localhost:11434`

## 🎯 Using AI in the Image Editor

### First Time Setup
1. Open your browser to `http://localhost:3000/image-editor`
2. Upload an image
3. Scroll down sidebar to **"🤖 AI Photo Assistant"**
4. Click **"Test Connection"** button
5. ✅ You should see "Connected"
6. Select **llava:latest** from dropdown

### Quick Test
1. Type in the text box: `"Describe this image"`
2. Click **"🤖 Ask AI"**
3. Wait 5-10 seconds
4. See AI's response below!

## 💡 Try These Commands

### Get Enhancement Suggestions
```
How can I improve this photo?
```

### Identify Main Subject
```
What is the main subject in this image?
```

### Check Composition
```
Analyze the composition and suggest improvements
```

### Color Analysis
```
What colors dominate this image?
```

### Lighting Feedback
```
Is the lighting good? How can I improve it?
```

## 🎨 Example Workflow

1. **Upload Photo** 📸
2. **Click "Smart Enhance"** ✨
3. **AI Suggests:** "Increase brightness by 20%, add contrast +10%"
4. **You Apply:**
   - Go to "Rotate" tool → Set Brightness to 120%
   - Go to "Filters" → Set Contrast to 110%
5. **Click "Download"** 💾
6. **Done!** ✅

## ⚡ Tips for Best Results

### ✅ DO:
- Be specific in your questions
- Upload clear, well-lit images
- Wait for AI to finish (5-15 seconds)
- Use AI suggestions with manual tools

### ❌ DON'T:
- Ask vague questions like "fix this"
- Upload extremely large images (resize first)
- Send multiple requests simultaneously
- Expect instant responses (AI needs time!)

## 🐛 Common Issues

### "Failed to connect"
```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# If not, start it
ollama serve
```

### "No models found"
```bash
# Install a vision model
ollama pull llava:latest

# Check installed models
ollama list
```

### Slow responses?
```bash
# Use the base model (faster)
ollama pull llava:latest

# Instead of larger models
# llava:13b (slower but better)
```

## 📊 System Requirements

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| **RAM** | 8 GB | 16 GB |
| **Storage** | 5 GB | 10 GB |
| **CPU** | 4 cores | 8 cores |
| **GPU** | None | NVIDIA/AMD |

## 🎉 You're Ready!

Now you can:
- ✨ Get AI enhancement suggestions
- 🎨 Analyze image composition
- 💡 Learn photography tips
- 🚀 Make professional edits

**Happy editing!** 📸

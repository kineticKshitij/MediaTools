# 🤖 AI-Powered Photo Editing with Ollama

## 🌟 Overview
Your image editor now has **AI-powered features** using Ollama's vision models! This enables intelligent photo analysis, enhancement suggestions, and natural language interactions.

## ✨ Features Added

### 1. **🤖 AI Photo Assistant**
- Natural language queries about your images
- Smart enhancement recommendations
- Subject detection and analysis
- Composition suggestions

### 2. **🎨 AI-Powered Tools**
- **Analyze Subject**: AI identifies the main subject, colors, and boundaries
- **Smart Enhance**: Get specific improvement recommendations (brightness, contrast, saturation)
- **Custom Queries**: Ask anything about your image in natural language

### 3. **💬 Natural Language Editing**
Ask questions like:
- "What's in this image?"
- "How can I improve this photo?"
- "Suggest edits for better composition"
- "What colors dominate this image?"
- "Is the lighting good?"

## 🔧 Setup Instructions

### Step 1: Install Ollama
```bash
# Download from https://ollama.ai
# Or use package manager:

# macOS
brew install ollama

# Windows
# Download installer from ollama.ai

# Linux
curl -fsSL https://ollama.ai/install.sh | sh
```

### Step 2: Install Vision Model
```bash
# LLaVA is recommended (7B parameters)
ollama pull llava:latest

# For better quality (13B parameters, requires more RAM)
ollama pull llava:13b

# Alternative: BakLLaVA (optimized for vision tasks)
ollama pull bakllava
```

### Step 3: Start Ollama
```bash
# Ollama runs as a service on port 11434
ollama serve

# Or just run a model (starts the service automatically)
ollama run llava
```

### Step 4: Connect in the Image Editor
1. Open the Image Editor
2. Upload an image
3. Scroll down in the sidebar to "🤖 AI Photo Assistant"
4. Click **"Test Connection"**
5. Select your vision model from the dropdown
6. Start using AI features!

## 🎯 Usage Examples

### Example 1: Analyze Your Photo
1. Upload an image
2. Click **"Analyze Subject"** button
3. AI will identify:
   - Main subject/object
   - Position and boundaries
   - Colors and composition
   - Useful for manual background removal

### Example 2: Get Enhancement Suggestions
1. Upload an image
2. Click **"Smart Enhance"** button
3. AI provides specific recommendations:
   - Brightness adjustments (e.g., "Increase by 15%")
   - Contrast improvements
   - Saturation tweaks
   - Sharpness suggestions
   - Color balance fixes

### Example 3: Custom AI Query
1. Upload an image
2. Type in the text box:
   ```
   What editing would make this photo more professional?
   ```
3. Click **"🤖 Ask AI"**
4. Get detailed suggestions!

### Example 4: Identify Issues
Ask:
```
What problems can you see in this image?
```

AI might respond:
- "The image is slightly underexposed"
- "The horizon is not level"
- "The subject is off-center"
- "Colors appear washed out"

## 🛠️ Technical Details

### Models Supported
| Model | Size | RAM | Best For |
|-------|------|-----|----------|
| `llava:latest` | 4.5GB | 8GB | General use, fast responses |
| `llava:13b` | 8GB | 16GB | Higher quality analysis |
| `llava:34b` | 20GB | 32GB | Professional-grade accuracy |
| `bakllava` | 4.5GB | 8GB | Vision-optimized tasks |

### API Endpoint
- **Default**: `http://localhost:11434`
- **Custom**: You can change this in the UI if Ollama runs elsewhere

### How It Works
```
Your Image (base64) → Ollama Vision Model → AI Analysis → Displayed in UI
```

1. **Image Encoding**: Canvas converts image to base64
2. **API Call**: Sent to Ollama's `/api/generate` endpoint
3. **Vision Processing**: Model analyzes the image
4. **Response**: Natural language suggestions returned
5. **Display**: Shows in the "AI Response" panel

## 🎨 Integration with Existing Tools

### AI Recommendations → Manual Edits
The AI suggests improvements, then you apply them manually:

**Example Workflow:**
1. AI suggests: "Increase brightness by 20%, add contrast +15%"
2. You use the **Rotate** tool → Adjust brightness slider to 120%
3. You use the **Filter** tool → Adjust contrast slider to 115%
4. Result: Professional-looking photo! ✨

### AI + Crop Tool
1. Click **"Analyze Subject"**
2. AI identifies: "Main subject is in the center, occupying 40% of frame"
3. Use **Crop** tool to focus on the subject
4. Download improved image!

### AI + Filters
1. Click **"Smart Enhance"**
2. AI suggests: "Apply a cool tone filter, increase saturation"
3. Use **Filters** tool → Select "Cool"
4. Adjust saturation manually
5. Perfect!

## 📊 Feature Comparison

| Feature | Traditional | With AI |
|---------|------------|---------|
| **Background Removal** | Manual crop/erase | AI identifies subject boundaries |
| **Enhancement** | Trial and error | Specific recommendations |
| **Composition** | Guesswork | AI-guided improvements |
| **Color Balance** | Manual adjustment | AI suggests optimal values |
| **Quality Check** | Visual inspection | AI identifies issues |

## 🔐 Privacy & Security

### ✅ Runs Locally
- All AI processing happens on **your computer**
- Images **never** leave your machine
- No cloud API calls
- No data collection

### 🔒 Data Flow
```
Browser → Local Ollama → Back to Browser
(No external servers involved!)
```

## ⚡ Performance Tips

### For Faster Responses:
1. **Use smaller models**: `llava:latest` is fastest
2. **Be specific**: Clear prompts get better results
3. **GPU acceleration**: Ollama uses GPU if available
4. **Close other apps**: Free up RAM for AI processing

### Optimize Ollama:
```bash
# Check available models
ollama list

# Remove unused models to free space
ollama rm model-name

# Update models
ollama pull llava:latest
```

## 🐛 Troubleshooting

### "Failed to connect to Ollama"
**Solution:**
1. Check if Ollama is running:
   ```bash
   curl http://localhost:11434/api/tags
   ```
2. Start Ollama:
   ```bash
   ollama serve
   ```

### "No models available"
**Solution:**
```bash
ollama pull llava:latest
```

### "Model too slow"
**Solutions:**
1. Use a smaller model: `llava:latest` instead of `llava:13b`
2. Close other applications
3. Reduce image size before uploading
4. Check GPU is being used: `nvidia-smi` (NVIDIA) or `ollama info`

### "Out of memory"
**Solutions:**
1. Use a smaller model
2. Close browser tabs
3. Restart Ollama:
   ```bash
   killall ollama
   ollama serve
   ```

## 💡 Advanced Usage

### Custom Prompts
Be specific for better results:

**Good Prompts:**
- "Analyze the lighting in this portrait and suggest improvements"
- "What composition rules apply to this landscape?"
- "Identify the dominant colors and suggest a color palette"

**Poor Prompts:**
- "Fix this"
- "Make it better"
- "What do you see?"

### Combining AI with Manual Tools

**Workflow 1: Portrait Enhancement**
1. AI: "Subject is well-lit, background is cluttered"
2. You: Use **Crop** to remove background
3. AI: "Now increase contrast by 10%"
4. You: Adjust in **Filters**
5. Result: Professional portrait! 📸

**Workflow 2: Landscape Improvement**
1. AI: "Horizon is tilted 3° clockwise, sky is overexposed"
2. You: Use **Rotate** to fix horizon
3. You: Adjust **Brightness** down 10%
4. AI: "Perfect! Consider adding saturation"
5. You: Apply **Saturate** filter
6. Result: Stunning landscape! 🏞️

## 🚀 Future Possibilities

With Ollama integration, you can extend this to:
- **Style Transfer**: Apply artistic styles (requires additional models)
- **Object Removal**: AI-guided inpainting
- **Auto-Enhancement**: One-click AI improvements
- **Batch Processing**: AI-powered batch edits
- **Content-Aware Fill**: Smart fill based on context

## 📚 Resources

- **Ollama Docs**: https://ollama.ai/docs
- **LLaVA Model**: https://ollama.ai/library/llava
- **Vision Models**: https://ollama.ai/library?q=vision
- **GitHub Issues**: Report bugs or request features

## ✨ Example AI Responses

### Query: "How can I improve this photo?"
**AI Response:**
```
This image shows good composition but could benefit from:
1. Brightness: Increase by 15-20% to reduce underexposure
2. Contrast: Boost by 10% to add depth
3. Saturation: Slightly increase (+5%) to make colors pop
4. Crop: Consider rule of thirds - move subject slightly right
5. Sharpness: Add subtle sharpening for clarity
```

### Query: "What's the main subject?"
**AI Response:**
```
The main subject is a person standing in the center of the frame,
wearing a blue jacket. They occupy approximately 30% of the image.
The background contains buildings and trees. The subject is well-
positioned but could benefit from being offset slightly for better
composition using the rule of thirds.
```

## 🎉 Benefits

✅ **Intelligent Editing**: AI-guided improvements  
✅ **Learning Tool**: Understand photo composition  
✅ **Time Saving**: Quick analysis instead of trial-error  
✅ **Professional Results**: AI knows best practices  
✅ **Privacy First**: All processing is local  
✅ **Free & Open Source**: Powered by Ollama  

---

**Ready to use AI for photo editing?** 🚀

1. Install Ollama
2. Pull a vision model
3. Upload an image
4. Click "Test Connection"
5. Start asking AI for help!

Your photos will never look the same! 📸✨

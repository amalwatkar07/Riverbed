# 🌊 Riverbed
**Where Stories Come Alive**

Riverbed is a next-generation professional writing and storytelling platform designed to give creators absolute control over their editorial layouts. Inspired by premium magazine aesthetics, Riverbed breaks free from rigid grid systems, offering a dynamic, physics-like text engine where words naturally wrap around visual elements.

---

## 💡 The Idea
Traditional web editors force content into strict blocks—text here, image there. Riverbed envisions a workspace where text and media interact organically. By treating images, stickers, and media objects as physical obstacles on a canvas, Riverbed allows text to flow seamlessly around them in real time.

Whether you're crafting an immersive blog post, a digital zine, or a visually rich article, Riverbed ensures your words and visuals harmonize beautifully without the constraints of standard text editors.

---

## ✨ Existing Features

### 🖋️ Dynamic Editorial Layout Engine
- **Pretext Integration**: Powered by `@chenglou/pretext`, Riverbed implements a sophisticated algorithm to calculate horizontal segments on the fly.
- **True Both-Side Wrapping**: Text isn't just pushed to one side; it actively fills all available space on both the left and right of an obstacle, moving to the next line only when full.
- **Real-Time Reflow**: Drag, drop, and resize objects. The text reacts and reshapes instantly as objects move across the document.

### 🎨 Rich Media & Canvas Controls
- **Interactive Obstacles**: Upload images or drop curated stickers directly onto the canvas. 
- **Full Formatting Toolbar**: Complete rich text formatting with Google Fonts support, custom colors, sizing, and alignment.
- **Smart Elements Insertion**: Quickly add structured elements like headings, blockquotes, code snippets, dividers, and multi-column layouts.

### ☁️ Robust Persistence
- **Supabase Backend**: Fully integrated with Supabase for user authentication, real-time database CRUD operations, and media storage.
- **Offline & Guest Mode Fallback**: Not logged in? No internet? No problem. Riverbed intelligently falls back to `localStorage`, even resizing and compressing images to base64 on-the-fly to ensure your drafts are safely saved without exceeding browser quotas.
- **Debounced Auto-Save**: Never lose a keystroke. The editor saves your project automatically in the background.

---

## 🚀 Future Features

We are constantly flowing forward. Here are the features planned for the future of Riverbed:

- **👥 Real-time Collaboration**: Multiplayer editing allowing multiple authors to write, edit, and place objects on the same canvas simultaneously (like Google Docs or Figma).
- **📖 Interactive Reader Mode**: "Drag-while-reading" capabilities. Let your audience interact with your published stories by dragging objects and watching the text reflow live.
- **📤 Advanced Export Options**: Export your beautifully crafted stories into PDF, EPUB, or clean static HTML.
- **🤖 AI Editorial Assistant**: Context-aware writing tools to suggest continuations, adjust tone, or recommend optimal object placement for maximum readability.
- **🎨 Custom Theming**: Allow creators to define custom CSS themes (dark mode, sepia, magazine styles) for their published articles.
- **🕰️ Version Control**: Complete revision history for your stories, allowing you to branch timelines and revert to past states.

---

## 🛠️ Technology Stack

- **Framework**: Next.js (App Router)
- **Styling**: Vanilla CSS Modules (Custom Design System)
- **Backend & Storage**: Supabase
- **Layout Engine**: `@chenglou/pretext` for advanced geometry-based text segment filling
- **Icons**: Font Awesome

---

## 💻 Running Locally

1. **Clone the repository**
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment variables**:
   Create a `.env.local` file with your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
4. **Run the development server**:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000)

---
*Built with ❤️ for storytellers.*

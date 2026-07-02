# 🧮 Calce — Premium Design Calculator

A beautiful, feature-rich scientific calculator with OCR math problem scanning.

## ✨ Features

- **Standard & Scientific modes** — full set of operations including sin, cos, tan, log, ln, sqrt, power, factorial, modulo
- **📸 Scan Mode (OCR)** — upload a photo of a math problem and it automatically recognizes and solves it using Tesseract.js
- **🎨 4 Premium Themes** — Glass Dark, Neon Cyberpunk, Pastel Sunrise, Forest Minimalist
- **🔊 Tactile Sound Feedback** — synthesised click sounds via Web Audio API
- **⌨️ Full Keyboard Support** — type expressions directly with keyboard shortcuts
- **📜 Calculation History** — stores last 30 calculations with one-click recall
- **📱 Responsive Design** — works on desktop and mobile

## 🚀 Getting Started

No build step required — just open `index.html` in your browser!

```bash
git clone https://github.com/shivasai1408/calce.git
cd calce
# Open index.html in your browser
```

## 🛠️ Tech Stack

- **HTML5 / CSS3 / Vanilla JavaScript** — zero dependencies
- **[Tesseract.js](https://tesseract.projectnaptha.com/)** — OCR engine for math scanning
- **[Font Awesome 6](https://fontawesome.com/)** — icons
- **[Google Fonts – Outfit](https://fonts.google.com/specimen/Outfit)** — typography
- **Web Audio API** — tactile click synthesis

## 📁 Project Structure

```
calce/
├── index.html      # Main HTML structure
├── styles.css      # Design system & all themes
└── app.js          # Calculator engine, OCR logic, UI interactions
```

## 📸 Scan Mode Usage

1. Click the **Scan** tab or the 📷 camera icon
2. Drag & drop or click to upload a photo of a math problem
3. Wait for OCR recognition
4. Hit **"Use in Calculator"** to load the expression

## 📄 License

MIT License — free to use and modify.

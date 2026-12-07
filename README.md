# R2-D2 Morse Code Translator

![Version](https://img.shields.io/badge/Version-1.0-blue.svg)
![License](https://img.shields.io/badge/License-MIT-green.svg)
![Web Audio API](https://img.shields.io/badge/Web%20Audio-API-orange.svg)

## Mission Briefing

A web-based Morse Code Translator designed to help **R2-D2** encode and decode secret Rebel Alliance messages with droid-like precision. Perfect for galactic communications!

![R2-D2 Morse Translator Interface](Screenshot%20(20).png)

## Key Features

| Feature | Description |
|---------|-------------|
| 🔤 **Text Encoding** | Converts letters, numbers, and punctuation to Morse code |
| 🔁 **Morse Decoding** | Translates Morse code back to readable text |
| 🔊 **Audio Playback** | Plays authentic R2-D2 style beeps for Morse code |
| 🚦 **Input Validation** | Handles invalid inputs gracefully with clear warnings |
| 🎨 **Immersive UI** | Cyberpunk galactic theme with intuitive controls |

## Quick Start

1. Clone the repository:

   ```bash
   git clone https://github.com/Onele-Nongindzi/r2d2-morse-translator.git
   ```

2. Open `index.html` in any modern browser.
3. Enter text or Morse code in the input field.
4. Click **Encode to Morse** or **Decode to Text**, or **Play Morse** to hear it.

## GitHub Pages Deployment

1. Push your changes to the `main` branch:

   ```bash
   git push origin main
   ```

2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then select `main` and `/ (root)`.

The app will be live at <https://onele-nongindzi.github.io/r2d2-morse-translator/>.

## Development

```bash
# Create a feature branch
git checkout -b feature/your-feature

# Commit changes
git add .
git commit -m "Add new feature"

# Push and open a pull request
git push origin feature/your-feature
```

## 📚 Morse Code Examples

| Type | Input | Output |
|------|-------|--------|
| Encode | `MAY THE FORCE BE WITH YOU` | `-- .- -.-- / - .... . / ..-. --- .-. -.-. . / -... . / .-- .. - .... / -.-- --- ..-` |
| Decode | `.... . .-.. .--. / -- .` | `HELP ME` |

## Technical Notes

- Requires a browser that supports the Web Audio API.
- Supported characters: A–Z, 0–9 and `. , ? ! ' " / - ( ) : ; = + @ & _ $`. Other characters are skipped, and the app lists them.
- Word separation: `/` in Morse code (spaces around it are optional); any spaces or line breaks in text.
- **Play Morse** plays the input as written when it is Morse code, and converts it first when it is text.

## License

MIT © Onele Nongindzi

This is the way! May the Force be with you.

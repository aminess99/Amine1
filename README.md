# Text-to-Speech Converter

A full-stack web application that converts text to natural-sounding speech using AI. Built with FastAPI backend and vanilla JavaScript frontend.

## Features

- 🎵 High-quality text-to-speech conversion using Coqui TTS (XTTS-v2 model)
- 🌍 Support for 16 languages (English, Spanish, French, German, Italian, Portuguese, Polish, Turkish, Russian, Dutch, Czech, Arabic, Chinese, Japanese, Hungarian, Korean)
- 🎙️ Voice cloning capability with custom voice samples
- 🎨 Modern, responsive web interface
- 🐳 Docker containerization
- 🚀 Automated deployment to GitHub Pages

## Architecture

### Backend (FastAPI + Coqui TTS)
- **Framework**: FastAPI for high-performance API
- **TTS Engine**: Coqui TTS with XTTS-v2 model for multilingual speech synthesis
- **Voice Cloning**: Optional voice sample upload for personalized speech
- **Containerization**: Docker for easy deployment

### Frontend (Static Website)
- **Technology**: Vanilla HTML, CSS, JavaScript
- **Features**: 
  - Text input with validation
  - Language selection dropdown
  - Voice sample file upload
  - Audio player with download capability
  - Responsive design for mobile and desktop

## Quick Start

### Option 1: Using Docker (Recommended)

1. **Clone the repository**:
   ```bash
   git clone https://github.com/aminess99/Amine1.git
   cd Amine1
   ```

2. **Build and run the backend**:
   ```bash
   cd backend
   docker build -t tts-backend .
   docker run -p 8000:8000 tts-backend
   ```

3. **Serve the frontend**:
   ```bash
   cd ../frontend
   # Using Python's built-in server
   python -m http.server 3000
   # OR using Node.js
   npx serve .
   ```

4. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000

### Option 2: Local Development

1. **Setup Backend**:
   ```bash
   cd backend
   pip install -r requirements.txt
   python main.py
   ```

2. **Setup Frontend**:
   ```bash
   cd frontend
   # Serve static files using any web server
   python -m http.server 3000
   ```

## API Endpoints

### POST /synthesize
Convert text to speech with optional voice cloning.

**Parameters**:
- `text` (required): Text to convert to speech
- `language` (required): Language code (e.g., 'en', 'es', 'fr')
- `voice_sample` (optional): WAV file for voice cloning

**Response**: Generated audio file (WAV format)

### GET /languages
Get list of supported languages.

**Response**: JSON array of supported languages with codes and names

### GET /
Health check endpoint.

## Supported Languages

| Code | Language |
|------|----------|
| en | English |
| es | Spanish |
| fr | French |
| de | German |
| it | Italian |
| pt | Portuguese |
| pl | Polish |
| tr | Turkish |
| ru | Russian |
| nl | Dutch |
| cs | Czech |
| ar | Arabic |
| zh-cn | Chinese (Simplified) |
| ja | Japanese |
| hu | Hungarian |
| ko | Korean |

## Deployment

### GitHub Pages (Frontend)
The frontend is automatically deployed to GitHub Pages when changes are pushed to the main branch. The deployment workflow is defined in `.github/workflows/deploy.yml`.

### Backend Deployment
The backend can be deployed to any cloud platform that supports Docker:

1. **Docker Hub/Registry**:
   ```bash
   docker build -t your-username/tts-backend .
   docker push your-username/tts-backend
   ```

2. **Cloud Platforms**:
   - Google Cloud Run
   - AWS ECS
   - Azure Container Instances
   - Railway
   - Render

## Configuration

### Backend Configuration
- Update CORS origins in `backend/main.py` for production
- Adjust TTS model parameters if needed
- Configure environment variables for cloud deployment

### Frontend Configuration
- Update `API_BASE_URL` in `frontend/main.js` to point to your backend

## Development

### Backend Development
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Development
The frontend uses vanilla JavaScript and requires no build process. Simply serve the static files:
```bash
cd frontend
python -m http.server 3000
```

## Requirements

### System Requirements
- Python 3.10+
- Docker (optional)
- Modern web browser

### Python Dependencies
See `backend/requirements.txt` for complete list:
- FastAPI
- Uvicorn
- Coqui TTS
- PyTorch
- Other audio processing libraries

## Troubleshooting

### Common Issues

1. **TTS Model Loading Issues**:
   - Ensure sufficient RAM (4GB+ recommended)
   - Check internet connection for model download

2. **CORS Errors**:
   - Update CORS configuration in backend
   - Ensure frontend and backend URLs are correctly configured

3. **Audio Playback Issues**:
   - Check browser audio policies
   - Ensure WAV format compatibility

4. **Voice Sample Upload Issues**:
   - Ensure file is in WAV format
   - Check file size (should be < 10MB)

## License

This project is open source and available under the [MIT License](LICENSE).

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Support

If you encounter any issues or have questions, please [open an issue](https://github.com/aminess99/Amine1/issues) on GitHub.
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
import tempfile
import os
import io
from TTS.api import TTS
import torch
import soundfile as sf
import numpy as np

app = FastAPI(title="Text-to-Speech API", description="Convert text to speech using Coqui TTS")

# Add CORS middleware to allow frontend to access the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize TTS model (XTTS-v2)
tts = None

@app.on_event("startup")
async def startup_event():
    global tts
    print("Loading TTS model...")
    # Initialize with XTTS-v2 model
    tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2", gpu=torch.cuda.is_available())
    print("TTS model loaded successfully!")

@app.get("/")
async def root():
    return {"message": "Text-to-Speech API is running!"}

@app.post("/synthesize")
async def synthesize_speech(
    text: str = Form(..., description="Text to convert to speech"),
    language: str = Form(..., description="Language code (e.g., 'en', 'es', 'fr', 'de', 'it', 'pt', 'pl', 'tr', 'ru', 'nl', 'cs', 'ar', 'zh-cn', 'ja', 'hu', 'ko')"),
    voice_sample: UploadFile = File(None, description="Optional reference voice sample (WAV file)")
):
    """
    Convert text to speech using Coqui TTS XTTS-v2 model.
    
    - **text**: Text to synthesize
    - **language**: Language code for synthesis
    - **voice_sample**: Optional WAV file for voice cloning
    """
    
    if not text or not text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    
    # Validate language code
    supported_languages = ["en", "es", "fr", "de", "it", "pt", "pl", "tr", "ru", "nl", "cs", "ar", "zh-cn", "ja", "hu", "ko"]
    if language not in supported_languages:
        raise HTTPException(
            status_code=400, 
            detail=f"Unsupported language: {language}. Supported languages: {', '.join(supported_languages)}"
        )
    
    try:
        # Create temporary directory for processing
        with tempfile.TemporaryDirectory() as temp_dir:
            output_path = os.path.join(temp_dir, "output.wav")
            
            if voice_sample:
                # Save uploaded voice sample
                voice_sample_path = os.path.join(temp_dir, "voice_sample.wav")
                with open(voice_sample_path, "wb") as f:
                    content = await voice_sample.read()
                    f.write(content)
                
                # Generate speech with voice cloning
                tts.tts_to_file(
                    text=text,
                    speaker_wav=voice_sample_path,
                    language=language,
                    file_path=output_path
                )
            else:
                # Generate speech without voice cloning (using default speaker)
                tts.tts_to_file(
                    text=text,
                    language=language,
                    file_path=output_path
                )
            
            # Read the generated audio file
            if os.path.exists(output_path):
                return FileResponse(
                    output_path,
                    media_type="audio/wav",
                    filename="synthesized_speech.wav"
                )
            else:
                raise HTTPException(status_code=500, detail="Failed to generate audio file")
                
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Speech synthesis failed: {str(e)}")

@app.get("/languages")
async def get_supported_languages():
    """Get list of supported languages for TTS synthesis."""
    return {
        "languages": [
            {"code": "en", "name": "English"},
            {"code": "es", "name": "Spanish"},
            {"code": "fr", "name": "French"},
            {"code": "de", "name": "German"},
            {"code": "it", "name": "Italian"},
            {"code": "pt", "name": "Portuguese"},
            {"code": "pl", "name": "Polish"},
            {"code": "tr", "name": "Turkish"},
            {"code": "ru", "name": "Russian"},
            {"code": "nl", "name": "Dutch"},
            {"code": "cs", "name": "Czech"},
            {"code": "ar", "name": "Arabic"},
            {"code": "zh-cn", "name": "Chinese (Simplified)"},
            {"code": "ja", "name": "Japanese"},
            {"code": "hu", "name": "Hungarian"},
            {"code": "ko", "name": "Korean"}
        ]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
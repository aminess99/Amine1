// Configuration
const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
    ? 'http://localhost:8000' 
    : 'https://your-backend-url.com'; // Replace with your actual backend URL

// DOM elements
const form = document.getElementById('ttsForm');
const textInput = document.getElementById('textInput');
const languageSelect = document.getElementById('languageSelect');
const voiceFile = document.getElementById('voiceFile');
const generateBtn = document.getElementById('generateBtn');
const btnText = document.querySelector('.btn-text');
const btnLoader = document.querySelector('.btn-loader');
const resultSection = document.getElementById('resultSection');
const audioPlayer = document.getElementById('audioPlayer');
const downloadBtn = document.getElementById('downloadBtn');
const errorMessage = document.getElementById('errorMessage');

// State
let currentAudioBlob = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadSupportedLanguages();
    setupEventListeners();
});

// Load supported languages from the API
async function loadSupportedLanguages() {
    try {
        const response = await fetch(`${API_BASE_URL}/languages`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch languages');
        }
        
        const data = await response.json();
        populateLanguageSelect(data.languages);
    } catch (error) {
        console.error('Error loading languages:', error);
        // Fallback to basic language list if API is not available
        const fallbackLanguages = [
            { code: 'en', name: 'English' },
            { code: 'es', name: 'Spanish' },
            { code: 'fr', name: 'French' },
            { code: 'de', name: 'German' },
            { code: 'it', name: 'Italian' },
            { code: 'pt', name: 'Portuguese' }
        ];
        populateLanguageSelect(fallbackLanguages);
    }
}

// Populate language select dropdown
function populateLanguageSelect(languages) {
    // Clear existing options except the first one
    languageSelect.innerHTML = '<option value="">Select a language...</option>';
    
    languages.forEach(lang => {
        const option = document.createElement('option');
        option.value = lang.code;
        option.textContent = lang.name;
        languageSelect.appendChild(option);
    });
}

// Set up event listeners
function setupEventListeners() {
    form.addEventListener('submit', handleFormSubmit);
    downloadBtn.addEventListener('click', downloadAudio);
    
    // Clear error message when user starts typing
    textInput.addEventListener('input', clearErrorMessage);
    languageSelect.addEventListener('change', clearErrorMessage);
}

// Handle form submission
async function handleFormSubmit(event) {
    event.preventDefault();
    
    const text = textInput.value.trim();
    const language = languageSelect.value;
    
    // Validation
    if (!text) {
        showError('Please enter some text to convert.');
        return;
    }
    
    if (!language) {
        showError('Please select a language.');
        return;
    }
    
    // Show loading state
    setLoadingState(true);
    clearErrorMessage();
    hideResultSection();
    
    try {
        // Prepare form data
        const formData = new FormData();
        formData.append('text', text);
        formData.append('language', language);
        
        if (voiceFile.files[0]) {
            formData.append('voice_sample', voiceFile.files[0]);
        }
        
        // Make API request
        const response = await fetch(`${API_BASE_URL}/synthesize`, {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ detail: 'Unknown error occurred' }));
            throw new Error(errorData.detail || `Server error: ${response.status}`);
        }
        
        // Get audio blob
        currentAudioBlob = await response.blob();
        
        // Create object URL and set up audio player
        const audioUrl = URL.createObjectURL(currentAudioBlob);
        audioPlayer.src = audioUrl;
        
        // Show result section
        showResultSection();
        
        // Auto-play the audio (some browsers may block this)
        try {
            await audioPlayer.play();
        } catch (playError) {
            console.log('Auto-play was prevented by the browser');
        }
        
    } catch (error) {
        console.error('Error generating speech:', error);
        showError(`Failed to generate speech: ${error.message}`);
    } finally {
        setLoadingState(false);
    }
}

// Download generated audio
function downloadAudio() {
    if (!currentAudioBlob) {
        showError('No audio to download');
        return;
    }
    
    const url = URL.createObjectURL(currentAudioBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'synthesized_speech.wav';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// UI state management functions
function setLoadingState(isLoading) {
    generateBtn.disabled = isLoading;
    
    if (isLoading) {
        btnText.style.display = 'none';
        btnLoader.style.display = 'inline';
    } else {
        btnText.style.display = 'inline';
        btnLoader.style.display = 'none';
    }
}

function showResultSection() {
    resultSection.style.display = 'block';
    resultSection.scrollIntoView({ behavior: 'smooth' });
}

function hideResultSection() {
    resultSection.style.display = 'none';
    // Revoke old object URL to free memory
    if (audioPlayer.src) {
        URL.revokeObjectURL(audioPlayer.src);
    }
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    errorMessage.scrollIntoView({ behavior: 'smooth' });
}

function clearErrorMessage() {
    errorMessage.style.display = 'none';
}

// Handle file input validation
voiceFile.addEventListener('change', function(event) {
    const file = event.target.files[0];
    if (file) {
        if (!file.name.toLowerCase().endsWith('.wav')) {
            showError('Please select a WAV file for the reference voice.');
            voiceFile.value = '';
            return;
        }
        
        if (file.size > 10 * 1024 * 1024) { // 10MB limit
            showError('Voice sample file is too large. Please use a file smaller than 10MB.');
            voiceFile.value = '';
            return;
        }
        
        clearErrorMessage();
    }
});

// Add some sample text suggestions
const sampleTexts = [
    "Hello! This is a test of the text-to-speech system.",
    "The quick brown fox jumps over the lazy dog.",
    "Welcome to our amazing text-to-speech converter powered by artificial intelligence.",
    "Technology is advancing rapidly, and AI is transforming how we interact with computers."
];

// Add sample text functionality
function addSampleTextButton() {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = '📝 Try Sample Text';
    button.className = 'sample-btn';
    button.style.cssText = `
        margin-top: 10px;
        padding: 8px 15px;
        background: #e2e8f0;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        font-size: 14px;
    `;
    
    button.addEventListener('click', () => {
        const randomText = sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
        textInput.value = randomText;
        clearErrorMessage();
    });
    
    textInput.parentNode.appendChild(button);
}

// Initialize sample text button
document.addEventListener('DOMContentLoaded', function() {
    addSampleTextButton();
});
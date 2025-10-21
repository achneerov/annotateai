import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './SlideshowViewer.css';

const API_URL = 'http://localhost:3001/api';

function SlideshowViewer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [slideshow, setSlideshow] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingText, setRecordingText] = useState('');
  const [interimText, setInterimText] = useState('');
  const [lastRecordedSlide, setLastRecordedSlide] = useState(0);
  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    fetchSlideshow();
    setupSpeechRecognition();
  }, [id]);

  const fetchSlideshow = async () => {
    try {
      const response = await fetch(`${API_URL}/slideshows/${id}`);
      const data = await response.json();
      setSlideshow(data);
    } catch (error) {
      console.error('Error fetching slideshow:', error);
    }
  };

  const setupSpeechRecognition = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript) {
          setRecordingText(prev => prev + finalTranscript);
        }

        // Always update interim text so we can save it when switching slides
        setInterimText(interimTranscript);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
      };

      recognitionRef.current = recognition;
    }
  };

  const toggleRecording = async () => {
    if (!isRecording) {
      // Start recording
      setIsRecording(true);
      setRecordingText('');
      setInterimText('');
      setLastRecordedSlide(currentSlide);

      if (recognitionRef.current) {
        recognitionRef.current.start();
      }
    } else {
      // Stop recording and save final annotation
      setIsRecording(false);

      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }

      // Save both final and interim text
      const fullText = (recordingText + ' ' + interimText).trim();
      if (fullText) {
        await saveAnnotation(currentSlide, fullText);
      }

      setRecordingText('');
      setInterimText('');
    }
  };

  const saveAnnotation = async (slideNumber, annotation) => {
    try {
      const response = await fetch(
        `${API_URL}/slideshows/${id}/slides/${slideNumber + 1}/annotate`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ annotation })
        }
      );

      const updatedSlide = await response.json();

      setSlideshow(prev => ({
        ...prev,
        slides: prev.slides.map(slide =>
          slide.slideNumber === updatedSlide.slideNumber ? updatedSlide : slide
        )
      }));
    } catch (error) {
      console.error('Error saving annotation:', error);
    }
  };

  // Auto-save annotation when changing slides during recording
  useEffect(() => {
    const handleSlideChange = async () => {
      if (isRecording && currentSlide !== lastRecordedSlide) {
        // Combine final text and interim text for saving
        const fullText = (recordingText + ' ' + interimText).trim();

        if (fullText) {
          // Save the annotation for the previous slide
          await saveAnnotation(lastRecordedSlide, fullText);
        }

        // Clear both texts and update the tracked slide
        setRecordingText('');
        setInterimText('');
        setLastRecordedSlide(currentSlide);
      }
    };

    handleSlideChange();
  }, [currentSlide, isRecording]);

  const goToNextSlide = () => {
    if (slideshow && currentSlide < slideshow.slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const goToPrevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'ArrowLeft') {
      goToPrevSlide();
    } else if (e.key === 'ArrowRight') {
      goToNextSlide();
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentSlide, slideshow]);

  if (!slideshow || !slideshow.slides || slideshow.slides.length === 0) {
    return <div className="loading">Loading...</div>;
  }

  const currentSlideData = slideshow.slides[currentSlide];

  return (
    <div className="slideshow-viewer">
      <div className="viewer-header">
        <button onClick={() => navigate('/')} className="btn-back">
          ← Back
        </button>
        <h2>{slideshow.name}</h2>
        <button
          onClick={toggleRecording}
          className={`btn-record ${isRecording ? 'recording' : ''}`}
        >
          {isRecording ? '⏹ Stop Recording' : '🎤 Start Recording'}
        </button>
      </div>

      <div className="slide-container">
        <button
          onClick={goToPrevSlide}
          className="nav-btn prev"
          disabled={currentSlide === 0}
        >
          ‹
        </button>

        <div className="slide-display">
          <img
            src={`http://localhost:3001${currentSlideData.imagePath}`}
            alt={`Slide ${currentSlide + 1}`}
          />
          <div className="slide-number">
            {currentSlide + 1} / {slideshow.slides.length}
          </div>
        </div>

        <button
          onClick={goToNextSlide}
          className="nav-btn next"
          disabled={currentSlide === slideshow.slides.length - 1}
        >
          ›
        </button>
      </div>

      <div className="annotations-section">
        <h3>Annotations</h3>

        {isRecording && (
          <div className="recording-status">
            <span className="recording-indicator">● Recording...</span>
            <p className="recording-text">
              {recordingText}
              <span style={{ opacity: 0.6 }}>{interimText}</span>
              {!recordingText && !interimText && 'Speak to add annotation...'}
            </p>
          </div>
        )}

        <div className="all-annotations">
          {slideshow.slides.map((slide, index) => (
            slide.annotation && (
              <div
                key={index}
                className={`annotation-item ${index === currentSlide ? 'current' : ''}`}
                onClick={() => setCurrentSlide(index)}
              >
                <div className="annotation-header">
                  <strong>Slide {slide.slideNumber}</strong>
                </div>
                <p>{slide.annotation}</p>
              </div>
            )
          ))}

          {slideshow.slides.every(s => !s.annotation) && !isRecording && (
            <p className="no-annotations">No annotations yet. Click "Start Recording" to add annotations.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default SlideshowViewer;

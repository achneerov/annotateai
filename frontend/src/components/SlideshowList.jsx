import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './SlideshowList.css';

const API_URL = 'http://localhost:3001/api';

function SlideshowList() {
  const [slideshows, setSlideshows] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSlideshows();
  }, []);

  const fetchSlideshows = async () => {
    try {
      const response = await fetch(`${API_URL}/slideshows`);
      const data = await response.json();
      setSlideshows(data);
    } catch (error) {
      console.error('Error fetching slideshows:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteSlideshow = async (id) => {
    if (!confirm('Are you sure you want to delete this slideshow?')) return;

    try {
      await fetch(`${API_URL}/slideshows/${id}`, { method: 'DELETE' });
      setSlideshows(slideshows.filter(s => s.id !== id));
    } catch (error) {
      console.error('Error deleting slideshow:', error);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="slideshow-list">
      <div className="header">
        <h1>AnnotateAI</h1>
        <button onClick={() => navigate('/upload')} className="btn-primary">
          Upload New Slideshow
        </button>
      </div>

      {slideshows.length === 0 ? (
        <div className="empty-state">
          <p>No slideshows yet. Upload one to get started!</p>
        </div>
      ) : (
        <div className="slideshows-grid">
          {slideshows.map(slideshow => (
            <div key={slideshow.id} className="slideshow-card">
              <div className="card-content" onClick={() => navigate(`/slideshow/${slideshow.id}`)}>
                <h3>{slideshow.name}</h3>
                <p className="slide-count">{slideshow.slideCount} slides</p>
                <p className="date">{new Date(slideshow.createdAt).toLocaleDateString()}</p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteSlideshow(slideshow.id);
                }}
                className="btn-delete"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SlideshowList;

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import SlideshowList from './components/SlideshowList';
import SlideshowViewer from './components/SlideshowViewer';
import Upload from './components/Upload';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<SlideshowList />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/slideshow/:id" element={<SlideshowViewer />} />
      </Routes>
    </Router>
  );
}

export default App;

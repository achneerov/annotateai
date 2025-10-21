import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Handle favicon.ico requests
app.get('/favicon.ico', (req, res) => res.status(204).end());

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
await fs.mkdir(uploadsDir, { recursive: true });

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const id = uuidv4();
    const dir = path.join(uploadsDir, id);
    await fs.mkdir(dir, { recursive: true });
    req.slideshowId = id;
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, 'original.pdf');
  }
});

const upload = multer({ storage });

// In-memory storage for slideshows (in production, use a database)
let slideshows = [];

// Upload PDF and convert to images
app.post('/api/upload', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded' });
    }

    const slideshowId = req.slideshowId;
    const pdfPath = path.join(uploadsDir, slideshowId, 'original.pdf');
    const outputDir = path.join(uploadsDir, slideshowId, 'slides');

    await fs.mkdir(outputDir, { recursive: true });

    // Convert PDF to images using pdftoppm
    const outputPrefix = path.join(outputDir, 'slide');
    const command = `pdftoppm -png "${pdfPath}" "${outputPrefix}"`;

    await execAsync(command);

    // Count slides
    const files = await fs.readdir(outputDir);
    const slideFiles = files.filter(f => f.startsWith('slide') && f.endsWith('.png')).sort();

    const slideshow = {
      id: slideshowId,
      name: req.body.name || req.file.originalname,
      slideCount: slideFiles.length,
      slides: slideFiles.map((file, index) => ({
        slideNumber: index + 1,
        imagePath: `/uploads/${slideshowId}/slides/${file}`,
        annotation: ''
      })),
      createdAt: new Date().toISOString()
    };

    slideshows.push(slideshow);

    res.json(slideshow);
  } catch (error) {
    console.error('Upload error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ error: 'Failed to process PDF', details: error.message });
  }
});

// Get all slideshows
app.get('/api/slideshows', (req, res) => {
  res.json(slideshows);
});

// Get specific slideshow
app.get('/api/slideshows/:id', (req, res) => {
  const slideshow = slideshows.find(s => s.id === req.params.id);
  if (!slideshow) {
    return res.status(404).json({ error: 'Slideshow not found' });
  }
  res.json(slideshow);
});

// Update annotation for a specific slide
app.post('/api/slideshows/:id/slides/:slideNumber/annotate', (req, res) => {
  const slideshow = slideshows.find(s => s.id === req.params.id);
  if (!slideshow) {
    return res.status(404).json({ error: 'Slideshow not found' });
  }

  const slideNumber = parseInt(req.params.slideNumber);
  const slide = slideshow.slides.find(s => s.slideNumber === slideNumber);

  if (!slide) {
    return res.status(404).json({ error: 'Slide not found' });
  }

  slide.annotation = req.body.annotation || '';

  res.json(slide);
});

// Delete slideshow
app.delete('/api/slideshows/:id', async (req, res) => {
  const index = slideshows.findIndex(s => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Slideshow not found' });
  }

  const slideshowId = slideshows[index].id;
  slideshows.splice(index, 1);

  // Delete files
  try {
    await fs.rm(path.join(uploadsDir, slideshowId), { recursive: true, force: true });
  } catch (error) {
    console.error('Error deleting files:', error);
  }

  res.json({ message: 'Slideshow deleted' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

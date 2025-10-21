# AnnotateAI - Slideshow Annotation Tool

A full-stack application for uploading PDF slideshows, navigating through slides, and adding voice annotations using speech recognition.

## Features

- Upload PDF slideshows
- Navigate through slides with left/right arrows or buttons
- Record voice annotations for each slide using speech recognition
- View all annotations below the slide viewer
- Manage multiple slideshows
- Click on annotations to jump to that slide

## Tech Stack

**Frontend:**
- React 18
- React Router for navigation
- Vite for build tooling
- Web Speech API for voice recognition

**Backend:**
- Node.js with Express
- pdf-poppler for PDF to image conversion
- Multer for file uploads
- In-memory storage (can be replaced with a database)

## Prerequisites

Before running this application, you need to install:

1. **Node.js** (v18 or higher)
   - Download from [nodejs.org](https://nodejs.org/)

2. **Poppler** (for PDF processing)
   - **macOS:** `brew install poppler`
   - **Linux:** `sudo apt-get install poppler-utils`
   - **Windows:** Download from [poppler releases](https://github.com/oschwartz10612/poppler-windows/releases/)

## Installation

1. Clone or navigate to the project directory:
```bash
cd annotateai
```

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Install frontend dependencies:
```bash
cd ../frontend
npm install
```

## Running the Application

You need to run both the backend and frontend servers.

### Start the Backend (Terminal 1)

```bash
cd backend
npm start
```

The backend will run on http://localhost:3001

### Start the Frontend (Terminal 2)

```bash
cd frontend
npm run dev
```

The frontend will run on http://localhost:3000

## Usage

1. **Upload a Slideshow:**
   - Open http://localhost:3000 in your browser
   - Click "Upload New Slideshow"
   - Enter a name and select a PDF file
   - Click "Upload"

2. **View and Annotate:**
   - Click on a slideshow from the list to view it
   - Use arrow keys or navigation buttons to move between slides
   - Click "Start Recording" in the top right to begin voice annotation
   - Speak to add annotations to the current slide
   - Navigate to the next slide while recording to annotate it
   - Click "Stop Recording" when done

3. **View Annotations:**
   - All annotations appear below the slide viewer
   - Click on any annotation to jump to that slide
   - The current slide's annotation is highlighted

4. **Manage Slideshows:**
   - Click "Back" to return to the slideshow list
   - Click "Delete" on any slideshow card to remove it

## Browser Compatibility

The speech recognition feature requires a browser that supports the Web Speech API:
- Google Chrome (recommended)
- Microsoft Edge
- Safari (limited support)

**Note:** Firefox does not support the Web Speech API.

## Project Structure

```
annotateai/
├── backend/
│   ├── server.js          # Express server and API routes
│   ├── package.json       # Backend dependencies
│   └── uploads/           # PDF files and converted images
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── SlideshowList.jsx      # List of all slideshows
    │   │   ├── SlideshowViewer.jsx    # Slide viewer with recording
    │   │   └── Upload.jsx             # Upload form
    │   ├── App.jsx        # Main app component with routing
    │   └── main.jsx       # React entry point
    ├── package.json       # Frontend dependencies
    └── index.html         # HTML template
```

## API Endpoints

- `POST /api/upload` - Upload a PDF slideshow
- `GET /api/slideshows` - Get all slideshows
- `GET /api/slideshows/:id` - Get a specific slideshow
- `POST /api/slideshows/:id/slides/:slideNumber/annotate` - Add annotation to a slide
- `DELETE /api/slideshows/:id` - Delete a slideshow

## Development

For development with auto-reload:

Backend:
```bash
cd backend
npm run dev  # Uses nodemon
```

Frontend:
```bash
cd frontend
npm run dev  # Vite dev server with HMR
```

## Notes

- Annotations are stored in memory and will be lost when the server restarts
- For production, replace in-memory storage with a database (MongoDB, PostgreSQL, etc.)
- The speech recognition works best in a quiet environment
- You may need to grant microphone permissions in your browser

## Troubleshooting

**PDF conversion fails:**
- Make sure Poppler is installed correctly
- Check that the PDF is not corrupted

**Speech recognition not working:**
- Use Chrome or Edge browser
- Check microphone permissions
- Make sure you're using HTTPS or localhost (required for Web Speech API)

**Port conflicts:**
- Backend: Change PORT in `backend/server.js`
- Frontend: Change port in `frontend/vite.config.js`

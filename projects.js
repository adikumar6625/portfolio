// Copy an entry to add a project. Set featured to true to show it on the homepage.
// Optional fields: image, imageAlt, demo, and source.
const projects = [
  {
    "id": "nexus",
    "source": "https://github.com/adikumar6625/Nexus---Smart-Support-Platform",
    "demo": "https://microservices-ai-project.vercel.app/",
    "demoLabel": "Frontend preview",
    "demoNote": "The hosted preview shows the storefront. Full checkout and support flows require the local setup in the source repository.",
    "previewNote": "Five services behind one API gateway.",
    "image": "images/nexus-storefront.png",
    "imageAlt": "Nexus public storefront",
    "title": "Nexus",
    "category": "Backend engineering",
    "featured": true,
    "color": "#dbefad",
    "symbol": "⬡",
    "description": "A smart support and commerce platform with five microservices and a Gemini-powered chat assistant.",
    "role": "Designed five services and 13 REST endpoints with centralized routing. Built cart, checkout, and order history.",
    "note": "PostgreSQL stores users and orders, while MongoDB stores products. Docker Compose runs the services together.",
    "stack": [
      "Node.js",
      "Express",
      "React",
      "PostgreSQL",
      "MongoDB",
      "Docker Compose",
      "Gemini API"
    ]
  },
  {
    "id": "report-card",
    "source": "https://github.com/adikumar6625/student-performance-predictor",
    "previewNote": "Model coefficients inform the recommendations.",
    "title": "Report Card",
    "category": "Applied machine learning",
    "featured": true,
    "color": "#e8c8f3",
    "symbol": "↗",
    "description": "A full-stack student performance predictor with a React dashboard and personalized recommendations.",
    "role": "Trained a linear regression model on 1,000 cleaned records using seven features. Built a FastAPI backend and stored prediction histories in PostgreSQL.",
    "note": "The model achieved an R² of 0.7321, an MAE of 4.48, and an RMSE of 5.71. Its coefficients inform the recommendations.",
    "stack": [
      "Python",
      "Scikit-learn",
      "FastAPI",
      "React",
      "PostgreSQL",
      "Docker"
    ]
  },
  {
    "id": "nearest-reel",
    "source": "https://github.com/adikumar6625/Movie-Recommender",
    "demo": "https://adikumar6625.github.io/Movie-Recommender/",
    "previewNote": "TF-IDF ranks movies by shared features.",
    "image": "images/nearest-reel.png",
    "imageAlt": "Nearest Reel movie recommender interface",
    "title": "Nearest Reel",
    "category": "Applied machine learning",
    "featured": true,
    "color": "#f5c49e",
    "symbol": "◎",
    "description": "A movie recommender that uses genre, cast, director, and plot to find similar titles.",
    "role": "Built a Flask API with fuzzy search and multi-movie taste profiles, and created an interactive Three.js frontend.",
    "note": "Recommendations use TF-IDF and cosine similarity over weighted movie features.",
    "stack": [
      "Python",
      "Flask",
      "Scikit-learn",
      "JavaScript",
      "Three.js"
    ]
  }
];

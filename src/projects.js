const projects = [
  {
    "id": "nexus",
    "title": "Nexus",
    "subtitle": "Smart Support Platform",
    "category": "Backend engineering · Full stack · AI integration",
    "intro": "An AI-powered customer support and commerce platform built around an Express gateway and four domain services.",
    "highlights": [
      "Centralized request routing across five services",
      "Catalog pricing, stock reservation and order history",
      "Gemini support with verified order lookups"
    ],
    "metrics": [
      [
        "5",
        "services including gateway"
      ],
      [
        "29",
        "documented application endpoints"
      ]
    ],
    "stack": [
      "React",
      "Node.js",
      "Express",
      "PostgreSQL",
      "MongoDB",
      "Docker Compose",
      "Gemini API",
      "JWT"
    ],
    "source": "https://github.com/adikumar6625/Nexus---Smart-Support-Platform",
    "demo": "https://microservices-ai-project.vercel.app/",
    "demoLabel": "Frontend preview",
    "images": [
      [
        "images/nexus-storefront.png",
        "Public Nexus storefront"
      ],
      [
        "images/nexus-catalog.png",
        "Product catalog with add-to-cart controls"
      ],
      [
        "images/nexus-checkout.png",
        "Demo order confirmation after checkout"
      ],
      [
        "images/nexus-order-support.png",
        "Support response displaying verified order status"
      ]
    ],
    "sections": [
      [
        "Problem and solution",
        "A storefront needs to complete purchases and answer questions about those purchases. Nexus splits accounts, products, orders, and support into services behind one gateway."
      ],
      [
        "My contribution",
        "Designed the service architecture and REST interfaces, built cart, checkout, and order history flows, and integrated Gemini into the support service."
      ],
      [
        "Architecture and data flow",
        "React → Express gateway → Auth, Product, Order, or Support. PostgreSQL stores accounts and orders. MongoDB stores catalog data. Docker Compose runs the services together."
      ],
      [
        "Engineering decisions",
        "Checkout gets catalog prices and reserves tracked stock through the product service. Documented order retries use a request key. Support looks up verified order status through the order service and uses Gemini for general questions. JWT secures authenticated requests."
      ],
      [
        "Results and limitations",
        "The current OpenAPI file lists 29 application operations plus two health/readiness probes. The supplied résumé describes a 13-endpoint scope. The five services include the API gateway. The hosted frontend points to a local API, and the screenshots were taken from a local run with demo data."
      ],
      [
        "Future exploration",
        "Add a hosted backend, trace requests across services, and exercise stock reservation and retry behavior in integration tests."
      ]
    ],
    "demoNote": "The hosted storefront points to a localhost API. Use the repository’s local setup for authentication, checkout, and support.",
    "scope": "major"
  },
  {
    "id": "report-card",
    "demo": "https://student-performance-predictor-ruddy.vercel.app/",
    "demoLabel": "Hosted frontend",
    "demoNote": "The hosted frontend and backend health endpoint responded. Hosted predictions were not tested. The screenshot shows the app running locally with sample inputs.",
    "images": [
      [
        "images/report-card.webp",
        "Report Card guest dashboard showing a prediction for sample inputs",
        1440,
        1050
      ]
    ],
    "title": "Report Card",
    "subtitle": "Student Performance Predictor",
    "category": "Applied machine learning · Full stack",
    "intro": "A React and FastAPI app that predicts student scores and explains how inputs contribute to the prediction.",
    "highlights": [
      "Linear regression with an 80/20 train-test split",
      "1,000 cleaned synthetic records and seven features",
      "PostgreSQL prediction history"
    ],
    "metrics": [
      [
        "0.7321",
        "R²"
      ],
      [
        "4.48",
        "MAE"
      ],
      [
        "5.71",
        "RMSE"
      ]
    ],
    "stack": [
      "Python",
      "Pandas",
      "Scikit-learn",
      "FastAPI",
      "React",
      "PostgreSQL",
      "Docker"
    ],
    "source": "https://github.com/adikumar6625/student-performance-predictor",
    "sections": [
      [
        "Problem and solution",
        "Estimate a student score from structured inputs and show how each input contributes. The app pairs a regression model with a React dashboard and recommendation view."
      ],
      [
        "My contribution",
        "Prepared 1,000 cleaned records, trained the regression model, built the FastAPI backend, and stored prediction histories in PostgreSQL."
      ],
      [
        "Preprocessing and model selection",
        "The project generator produces synthetic student records for reproducible experiments. Preprocessing removes duplicates, handles missing values, and selects seven standardized features. Evaluation uses an 80/20 train-test split."
      ],
      [
        "Architecture and prediction flow",
        "The React dashboard submits seven values to FastAPI. The API runs inference and returns a score, letter grade, and per-feature contributions. Saved prediction histories use PostgreSQL."
      ],
      [
        "Design decisions and evaluation",
        "The holdout evaluation reported an R² of 0.7321, MAE of 4.48, and RMSE of 5.71. Five-fold cross-validation yielded a mean R² of 0.6839 (±0.038). Linear regression exposes coefficients for the contribution and recommendation views."
      ],
      [
        "Limitations and future exploration",
        "The evaluation uses synthetic student data. The results do not establish accuracy for real students, and coefficients describe associations rather than effects of intervention. Future work could compare nonlinear models and validate on independently collected cohorts."
      ]
    ],
    "scope": "major"
  },
  {
    "id": "nearest-reel",
    "title": "Nearest Reel",
    "subtitle": "Movie Recommendation Engine",
    "category": "Applied machine learning · Recommendations",
    "intro": "A content-based movie recommender with fuzzy search, multi-movie taste profiles, and a Three.js interface.",
    "highlights": [
      "Weighted genre, cast, director, and plot features",
      "TF-IDF vectors ranked with cosine similarity",
      "Flask API and interactive Three.js frontend"
    ],
    "stack": [
      "Python",
      "Flask",
      "Scikit-learn",
      "JavaScript",
      "Three.js"
    ],
    "source": "https://github.com/adikumar6625/Movie-Recommender",
    "demo": "https://adikumar6625.github.io/Movie-Recommender/",
    "images": [
      [
        "images/nearest-reel.png",
        "Nearest Reel movie recommendation interface"
      ]
    ],
    "sections": [
      [
        "Problem and solution",
        "Find movies similar to one or more favorites. Content features make suggestions possible without requiring a viewer-rating history."
      ],
      [
        "My contribution",
        "Built the Flask recommendation API with fuzzy search, multi-movie taste profiles, and optional API-key authentication. Implemented the Three.js frontend with generative poster art and 3D interactions."
      ],
      [
        "Feature engineering",
        "Genre, cast, director, and plot contribute weighted features. TF-IDF represents the resulting movie descriptions as sparse vectors and gives distinctive terms more weight."
      ],
      [
        "Architecture and matching flow",
        "The frontend searches titles through Flask. Fuzzy matching resolves approximate names. Selected movies shape a taste profile, and cosine similarity ranks catalog vectors against that profile."
      ],
      [
        "Design decisions and results",
        "Cosine similarity compares vector direction. A multi-title profile can represent a mix of interests. The documented result is a working content-based workflow, with no measured ranking-quality score supplied. The frontend is deployed through GitHub Pages with automated CI/CD."
      ],
      [
        "Limitations and future exploration",
        "Incomplete catalog metadata can weaken matches, and similarity may favor familiar titles. Evaluate rankings on held-out preferences and explore diversity-aware reranking."
      ]
    ],
    "scope": "major"
  },
  {
    "id": "sign-vocab-ai",
    "scope": "major",
    "title": "Sign Vocab AI",
    "subtitle": "Incremental Sign Vocabulary Learning",
    "category": "Computer vision · Applied machine learning",
    "intro": "A webcam application that recognizes isolated static hand gestures and can add a new gesture label from examples.",
    "highlights": [
      "MediaPipe extracts 21 hand landmarks",
      "Normalized landmark vectors are compared with saved class prototypes",
      "An unknown state handles gestures beyond the distance cutoff"
    ],
    "stack": [
      "Python",
      "MediaPipe",
      "Scikit-learn",
      "Streamlit"
    ],
    "source": "https://github.com/adikumar6625/sign-vocab-ai",
    "demo": "https://adikumar6625-sign-vocabulary-streamlit--srcstreamlit-app-v7d7jk.streamlit.app/",
    "demoLabel": "Streamlit demo",
    "demoNote": "The project documentation says the hosted demo requires sign-in.",
    "sections": [
      [
        "Recognition pipeline",
        "MediaPipe extracts hand landmarks from the webcam. The classifier centers the coordinates on the wrist, normalizes for palm size, and compares each sample to class prototypes."
      ],
      [
        "Incremental vocabulary",
        "The app saves prototypes from 50 examples of a new label so it can recognize that gesture after restarting while retaining earlier prototypes."
      ],
      [
        "Evaluation and scope",
        "The documented dataset contains 1,200 training samples and 400 held-out test samples across 20 isolated static gestures. The earlier eight gestures lack signer IDs in the CSVs, so signer separation is documented only for the 12 added gestures."
      ]
    ]
  },
  {
    "id": "1fi-marketplace",
    "scope": "minor",
    "title": "1Fi Marketplace",
    "subtitle": "Responsive shopping and EMI selection",
    "category": "Frontend engineering · Marketplace",
    "intro": "A standalone React assignment that demonstrates a shopping flow from product discovery to variant and installment-plan selection.",
    "highlights": [
      "Product listings, details, variants, and pricing",
      "EMI plan selection and a proceed action",
      "A service layer separates data from the interface"
    ],
    "stack": [
      "React",
      "Vite",
      "JavaScript"
    ],
    "source": "https://github.com/adikumar6625/1fi-marketplace",
    "demo": "https://1fi-marketplace-fawn.vercel.app/",
    "sections": [
      [
        "Shopping flow",
        "The interface organizes Top Brands, Nearby Stores, and Marketplace content. Shoppers can open product details and select a variant and EMI plan."
      ],
      [
        "Implementation scope",
        "This is a standalone assignment build. It includes responsive layout and loading and error states. The repository documents how its frontend components and data flow could be ported into an existing app."
      ]
    ]
  },
  {
    "id": "hill-climbing",
    "scope": "minor",
    "title": "Hill Climbing Visualizer",
    "subtitle": "Random restarts on a fitness landscape",
    "category": "Algorithms · Interactive visualization",
    "intro": "A Canvas visualizer that shows why hill climbing gets stuck at local maxima and how random restarts compare alternative paths.",
    "highlights": [
      "Step-by-step execution with playback and reset controls",
      "Configurable restart count and playback speed",
      "Comparison of the paths and fitness values across attempts"
    ],
    "stack": [
      "JavaScript",
      "HTML",
      "CSS",
      "Canvas"
    ],
    "source": "https://github.com/adikumar6625/hill-climbing-visualizer-random-restart",
    "demo": "https://hill-climbing-visualizer-random-restart.vercel.app/",
    "sections": [
      [
        "Algorithm demonstration",
        "The visualizer records each hill-climbing step on a rugged 2D fitness landscape and highlights the best path found across restarts."
      ],
      [
        "Exploration controls",
        "Visitors can play, pause, step forward or backward, and compare restart results in a table."
      ]
    ]
  },
  {
    "id": "web-player-layout",
    "scope": "minor",
    "title": "Spotify Web Player Clone",
    "subtitle": "Responsive HTML and CSS layout exercise",
    "category": "Frontend practice · Responsive layout",
    "intro": "An HTML and CSS practice project exploring a music-player layout with a sidebar, playlists, and persistent player controls.",
    "highlights": [
      "Flexbox layout for the sidebar and content",
      "Reusable playlist cards and responsive media queries"
    ],
    "stack": [
      "HTML",
      "CSS",
      "Flexbox"
    ],
    "source": "https://github.com/adikumar6625/Spotify-Web-Player-Clone",
    "sections": [
      [
        "Layout practice",
        "The source documents a static interface exercise focused on reusable cards, sticky navigation, and responsive layout."
      ]
    ]
  }
];

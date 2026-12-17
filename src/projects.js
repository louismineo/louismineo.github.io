import parkLah from '../img/portfolio/parklah.jpg'
import card from '../img/portfolio/DigitalBusinessCard1.jpeg'
import runPoster from '../img/portfolio/IPPTBuddy.jpg'
import runDemo from '../img/portfolio/IPPTBuddy.gif'
import enginePoster from '../img/portfolio/Epilogue.jpg'
import engineDemo from '../img/portfolio/Epilogue.gif'
import maze from '../img/portfolio/MazeGen/Maze-1.png'
import mazeSteps from '../img/portfolio/MazeGen/Maze2-1.png'
import benchmark from '../img/portfolio/mazegen.png'

export const projects = [
  {
    "id": "parklah",
    "title": "ParkLah",
    "category": "Full-stack web application",
    "description": "I’d already paid for parking when I found out I could have parked for much less just a short walk away. I built ParkLah so drivers in Singapore can compare that trade-off before they park.",
    "stack": "TypeScript · React · Mapbox GL · AWS Lambda · DynamoDB · Supabase",
    "sections": [
      {
        "heading": "What’s an extra two minutes on foot worth?",
        "text": "In the Bugis example above, walking four minutes instead of two saves $0.60. ParkLah puts estimated charges, walking times and available lots side by side. I use data from data.gov.sg and mall websites, along with a custom data structure for calculating parking fees."
      },
      {
        "heading": "Searching nine cells at a time",
        "text": "I index carparks in DynamoDB by geohash, a short code for a rectangular area on the map. Each search queries the destination’s cell and its eight neighbours in parallel. That keeps a carpark across a cell boundary in the running, even if it’s only a few metres away.",
        "detail": "For searches under 1 km, I use six-character geohashes. At 1 km and above, I switch to five characters to cover a wider area with the same nine queries. I then use the Haversine formula to filter by straight-line distance and check whether each carpark supports the driver’s vehicle."
      },
      {
        "heading": "Keeping the cloud bill down",
        "text": "I didn’t want to save money on parking only to spend it on servers. AWS Lambda let me ship the backend without managing servers. For availability estimates, I chose PostgreSQL on Supabase and designed around a 500 MB storage budget.",
        "detail": "The trade-off was how much history to keep. My database design uses a nightly cleanup job to drop observations older than 35 days. That leaves five weeks of parking patterns to work with."
      },
      {
        "heading": "From solo build to repeat users",
        "text": "I built the app, admin console, backend and infrastructure myself with help from coding agents. ParkLah has a small group of returning drivers. The premium tier adds lot availability estimates, AI insights to help drivers choose where to park, and more searches per day."
      }
    ],
    "poster": parkLah,
    "image": parkLah,
    "alt": "ParkLah compares parking costs and walking routes from Bugis+ and Bugis Junction to Bugis Street.",
    "url": "https://parklah.sg/",
    "label": "Visit ParkLah ↗"
  },
  {
    "id": "card",
    "title": "Digital Business Card",
    "category": "NFC profile & web editor",
    "description": "A tap on my NFC business card opens a mobile profile. Someone I’ve just met can save my contact details, connect on LinkedIn or browse my work. The interesting problem was how to keep those details up to date without changing the card.",
    "stack": "TypeScript · React · Redux Toolkit · Express · Firestore · Cloud Storage",
    "sections": [
      {
        "heading": "From a static page to an editable profile",
        "text": "My first version used a Bootstrap template by Irshad Ali. The links lived in the HTML, including a vCard file that let someone save my number without typing it in.",
        "detail": "For the rebuild, I separated the public profile from the editor. The NFC card can keep pointing to one address while I change what visitors see there."
      },
      {
        "heading": "What happens when I save a link?",
        "text": "The React editor tracks changes in Redux Toolkit. When I save, it sends a PATCH request to the Express API. The server updates the links in the user’s Firestore document and reads the document back to return the saved data.",
        "detail": "Each link has its own key inside that document. This keeps loading the full list simple for a small profile. The trade-off is that even a one-link edit sends the whole collection of links."
      },
      {
        "heading": "One button, three kinds of destination",
        "text": "A website already has a URL. A social profile might only have a username. A résumé might be a private file. I put those differences behind a single server-side link handler.",
        "detail": "The handler returns a web address directly, builds a profile URL from a username, or checks that a file exists in Cloud Storage and creates a signed download URL. That URL expires after three minutes, so the card doesn’t need a permanent public link to the file."
      }
    ],
    "poster": card,
    "image": card,
    "alt": "Louis’s digital contact card with social and résumé links",
    "url": card
  },
  {
    "id": "run",
    "title": "IPPT Buddy",
    "category": "Android application",
    "description": "After several game projects, I wanted to build something I could use outside class. When our mobile development module gave us an open brief, I led a team of five to build an Android app for Singapore’s Individual Physical Proficiency Test (IPPT).",
    "stack": "Kotlin · Android sensors · Google Maps · Cloud Firestore · Python",
    "sections": [
      {
        "heading": "Turning score tables into direct lookups",
        "text": "The same number of push-ups can earn different points depending on the participant’s age group. I designed a Firestore schema with a collection for each station. Each document ID combines gender, age group and either a repetition count or a run time.",
        "detail": "A Python script imported the scoring spreadsheet into Firestore. In the app, the calculator rounds run times up to the next ten-second mark. Kotlin coroutines let it look up all three station scores concurrently before adding them together."
      },
      {
        "heading": "Counting a movement once",
        "text": "For push-ups, we used the proximity sensor near the phone’s earpiece. Moving close to the phone counts one rep. The counter waits until the user moves away before it can count another, so pausing at the bottom won’t add extra reps.",
        "detail": "For sit-ups, the user holds the phone against their ear. The proximity sensor checks that it stays there. We combine accelerometer and magnetometer readings to track the phone’s tilt, counting a rep when it moves from above 10° to below −50°."
      },
      {
        "heading": "Tracking the 2.4 km run",
        "text": "The app requests a high-accuracy location update every five seconds and connects successive positions on Google Maps. Runners can see their route, distance and pace as they go."
      },
      {
        "heading": "Testing a run without running 2.4 km",
        "text": "My biggest challenge was building a way to test the run tracker. I used mock GPS locations to simulate a runner moving along a route. That let me check how the app drew the path and updated distance and pace without going for a run after every code change."
      }
    ],
    "poster": runPoster,
    "image": runPoster,
    "alt": "Run tracker alongside a runner on a training route",
    "url": runDemo,
    "label": "Open training demo (GIF, 85 MB) ↗"
  },
  {
    "id": "engine",
    "title": "2D & 3D Game Engine",
    "category": "Spatial audio & keyboard input",
    "description": "I was part of an 11-person team building a custom C++ game engine. I owned the audio system and implemented keyboard input. The feature I’m proudest of is spatial sound.",
    "stack": "C++ · Vulkan · FMOD · Entity Component System (ECS)",
    "sections": [
      {
        "heading": "Giving sound a place in the world",
        "text": "I used FMOD to implement spatial audio. The key relationship is between the sound source and the listener. A machine can stay in the same spot while the player turns, changing which direction its sound comes from.",
        "detail": "The warehouse in the demo is a good way to picture it. Imagine walking past a running forklift. You should be able to tell when it’s beside you and when you’ve left it behind, even after it’s out of view."
      },
      {
        "heading": "Where my work fit in the engine",
        "text": "Our team used an Entity Component System (ECS) to organise game objects, their data and the systems that act on them. We used Vulkan for rendering. Alongside audio, I built the keyboard input system that made players’ key presses available to the game."
      }
    ],
    "poster": enginePoster,
    "image": enginePoster,
    "alt": "A forklift and spotlights in the warehouse level",
    "url": engineDemo,
    "label": "Open gameplay demo (GIF, 69 MB) ↗"
  },
  {
    "id": "maze",
    "title": "Maze Generator",
    "category": "Procedural generation",
    "description": "In my first year at university, I wanted to build something I could call my own. As part of a group project, I independently designed and implemented a maze generator in C++. My goal was to make it simpler and faster than the algorithms I was studying.",
    "stack": "C++ · Procedural generation · Algorithm benchmarking",
    "sections": [
      {
        "heading": "Growing walls one cell at a time",
        "text": "Through trial and error, I settled on a pattern. I placed a wall at every other row and column intersection, then visited those starting walls in random order. Each wall grew into one of its four neighbouring cells.",
        "detail": "Two walls can both reach the space between them. If one has already claimed it, the other tries a different direction. That keeps each decision local, with at most four neighbours to check."
      },
      {
        "heading": "2.26 seconds on a 42 × 27 grid",
        "text": "In my original benchmark, my generator took 2.26 seconds, compared with 3.36 seconds for Eller’s algorithm and 4.97 seconds for Prim’s. Those timings measure how quickly each algorithm built a maze. They say little about how challenging the result was to solve."
      },
      {
        "heading": "What makes a maze worth solving?",
        "text": "The downside of making local decisions is that walls can surround an empty cell and cut it off completely. In other layouts, one lucky turn near the entrance makes the rest of the route obvious.",
        "detail": "If I revisited the original algorithm, I’d focus on creating more convincing wrong turns. The interactive maze at the top of this page explores that idea by comparing up to 40 layouts. It uses breadth-first search to check that the exit is reachable and favours longer solutions with more cells to explore."
      }
    ],
    "poster": maze,
    "image": mazeSteps,
    "alt": "Step-by-step construction of a seven-by-seven maze",
    "url": benchmark,
    "label": "View the full benchmark ↗"
  }
]


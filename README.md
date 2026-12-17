# Louis Mineo portfolio

React and Vite single-page portfolio. Use Node.js 24 and npm.

- Install dependencies with `npm ci`.
- Run the development server with `npm run dev`.
- Build with `npm run build` and check the result with `npm run preview`.

Edit the page sections in `src/App.jsx` and the project entries in `src/projects.js`.
The hero animates the custom algorithm in img/portfolio/MazeGen/mazegen.md. src/generateMaze.js creates the grid, placement timeline and shortest route. New maze generates another layout. Reduced motion displays the finished maze immediately.

For GitHub Pages, publish the contents of `dist/` after building.
The repository root contains JSX source and requires a build step.

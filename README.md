# Jeopardy Web App

A web-based Jeopardy game board application built with Next.js, TypeScript, and SCSS.

## Features

- Interactive Jeopardy game board
- Team scorekeeping
- Sound effects
- Timer for questions
- Multiple theme options
- Game state saving
- Responsive design

## Styling

The application uses SCSS for styling with a modular and configurable approach:

### Theme System

The app includes multiple themes that can be selected by the user:

- **Default**: Classic Jeopardy blue and gold
- **Dark**: Darker version of the Jeopardy theme
- **Light**: Brighter version with lighter backgrounds
- **Classic**: 80s/90s Jeopardy look
- **Modern**: Contemporary design with modern color palette

### SCSS Structure

- `src/styles/variables.scss`: Contains all configurable variables
- `src/styles/mixins.scss`: Reusable style mixins
- `src/styles/themes/`: Theme-specific color variables
- `src/styles/theme-loader.scss`: Theme loading mechanism
- Component-specific module files (e.g., `JeopardyBoard.module.scss`)

### Customizing Themes

To add a new theme:

1. Create a new theme file in `src/styles/themes/` (e.g., `mytheme.scss`)
2. Define the color variables in your theme file
3. Add your theme to the theme selector in `theme-loader.scss`
4. Update the ThemeSelector component to include your new theme option

## Development

### Prerequisites

- Node.js (v18.16.1 or higher)
- npm (v9.7.2 or higher)

### Installation

```bash
# Clone the repository
git clone <repository-url>

# Navigate to the project directory
cd jeopardy-web

# Install dependencies
npm install
```

### Running the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

### Building for Production

```bash
npm run build
```

## Project Structure

```
jeopardy-web/
├── public/
│   └── sounds/          # Game sound effects
├── src/
│   ├── app/             # Next.js app directory
│   │   └── jeopardy/    # Jeopardy game components
│   ├── data/            # JSON data files
│   ├── styles/          # SCSS styles
│   │   ├── themes/      # Theme configurations
│   │   ├── variables.scss
│   │   └── mixins.scss
│   ├── types/           # TypeScript type definitions
│   └── utils/           # Utility functions
└── package.json
```
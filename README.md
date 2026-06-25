# CAT Commander

A modern web application for CAT aspirants to track mock test performance and identify weaknesses.

## Features

- **Dashboard**: View overall percentile trends, section-wise performance (VARC, DILR, QA), and key statistics
- **Add Mock Test**: Easily log mock test results with date, section scores, and percentile
- **Analytics**: Interactive charts showing percentile progression and section-wise performance trends
- **Insights Engine**: AI-powered insights to identify strengths, weaknesses, and improvement areas
- **Goal Tracker**: Set target percentiles and track progress with visual progress bars
- **Dark Mode**: Toggle between light and dark themes
- **Data Management**: Export data to CSV and import from CSV for backup/migration
- **Local Storage**: All data stored locally in your browser - no backend required

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Recharts** - Charting library
- **Lucide React** - Icon library
- **Vite** - Build tool

## Project Structure

```
cat-commander/
├── src/
│   ├── components/          # React components
│   │   ├── Dashboard.tsx    # Main dashboard with stats and charts
│   │   ├── AddMock.tsx      # Form to add mock tests
│   │   ├── Analytics.tsx    # Analytics page with detailed charts
│   │   └── Insights.tsx     # AI-powered insights engine
│   ├── utils/               # Utility functions
│   │   ├── storage.ts       # localStorage management
│   │   ├── analytics.ts     # Analytics calculations
│   │   ├── csv.ts           # CSV export/import
│   │   └── cn.ts            # Tailwind class merger
│   ├── types.ts             # TypeScript type definitions
│   ├── App.tsx              # Main app component with routing
│   ├── main.tsx             # Application entry point
│   └── index.css            # Global styles with Tailwind
├── public/                  # Static assets
├── index.html               # HTML template
├── package.json             # Dependencies
├── tsconfig.json            # TypeScript configuration
├── tailwind.config.js       # Tailwind configuration
├── vite.config.ts           # Vite configuration
└── README.md                # This file
```

## Installation

### Prerequisites

- Node.js (v16 or higher)
- npm, yarn, pnpm, or bun

### Step 1: Install Dependencies

Navigate to the project directory and install dependencies:

```bash
cd cat-commander
npm install
```

Or using other package managers:

```bash
yarn install
# or
pnpm install
# or
bun install
```

### Step 2: Run Development Server

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Step 3: Build for Production

Create an optimized production build:

```bash
npm run build
```

The built files will be in the `dist` directory.

### Step 4: Preview Production Build

Preview the production build locally:

```bash
npm run preview
```

## Usage Guide

### Adding Mock Tests

1. Click the "Add Mock" tab
2. Enter the mock test date
3. Enter scores for each section:
   - VARC (Verbal Ability and Reading Comprehension)
   - DILR (Data Interpretation and Logical Reasoning)
   - QA (Quantitative Ability)
4. Enter overall score (typically out of 300)
5. Enter your percentile (e.g., 95.5 for 95.5 percentile)
6. Click "Add Mock Test"

### Viewing Analytics

- **Dashboard**: Shows overall statistics, percentile trend chart, section-wise performance, and recent mock tests
- **Analytics**: Detailed charts for percentile progression and section-wise scores, plus improvement metrics
- **Insights**: AI-powered insights including:
  - Strongest and weakest sections
  - Improvement needed to reach goal
  - Personalized recommendations
  - Trend analysis

### Setting Goals

1. Click the target icon in the top navigation
2. Enter your target percentile (e.g., 99.9)
3. Click "Save"
4. View progress on the progress bar at the top of the dashboard

### Data Management

- **Export CSV**: Click "Export CSV" to download all your mock data as a CSV file
- **Import CSV**: Click "Import CSV" to load mock data from a previously exported CSV file
- **Clear All**: Click "Clear All" to delete all mock data (requires confirmation)

### Dark Mode

Toggle dark mode by clicking the moon/sun icon in the top navigation.

## Data Storage

All data is stored locally in your browser's localStorage. This means:
- Your data persists across browser sessions
- No internet connection required after initial load
- Data is specific to the browser and device
- Clearing browser data will remove your mock test records

**Recommendation**: Regularly export your data to CSV as a backup.

## CSV Format

The CSV export format is:

```csv
Date,VARC Score,DILR Score,QA Score,Overall Score,Percentile
2024-01-15,45,52,38,135,95.5
2024-01-22,48,55,42,145,97.2
```

You can manually edit this CSV and import it back into the application.

## Browser Compatibility

Works on all modern browsers that support:
- ES2020+
- localStorage
- CSS Grid and Flexbox

Tested on:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Performance

- Fast initial load (< 2 seconds)
- Instant data updates (no network requests)
- Smooth animations and transitions
- Responsive design for mobile and desktop

## Future Enhancements

Potential features for future versions:
- Multiple goal tracking
- Mock test comparison
- Detailed time analysis
- Integration with mock test platforms
- Cloud sync option
- Mobile app version

## Troubleshooting

### TypeScript Errors After Installation

If you see TypeScript errors about missing modules after running `npm install`:
1. Delete `node_modules` folder
2. Delete `package-lock.json`
3. Run `npm install` again
4. Restart your IDE

### Charts Not Displaying

If charts don't display:
1. Ensure you're using a modern browser
2. Check browser console for errors
3. Try clearing browser cache

### Data Not Persisting

If data doesn't persist:
1. Check that localStorage is enabled in your browser
2. Ensure you're not in private/incognito mode
3. Check browser storage quota (unlikely to be an issue for this app)

## License

This project is open source and available for personal and educational use.

## Support

For issues, questions, or suggestions, please refer to the project documentation or create an issue in the repository.

---

**Built with ❤️ for CAT aspirants**

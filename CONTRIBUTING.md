# Contributing to Cockroach Weather

First off, thank you for considering contributing to Cockroach Weather! It's people like you that make this project a great tool for everyone.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Process](#development-process)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Commit Message Guidelines](#commit-message-guidelines)
- [Documentation Guidelines](#documentation-guidelines)

## 🤝 Code of Conduct

This project and everyone participating in it is governed by our Code of Conduct. By participating, you are expected to uphold this code. Please report unacceptable behavior to the project maintainers.

### Our Standards

- **Be respectful** and considerate in your communication
- **Be collaborative** and help others learn and grow
- **Be constructive** when giving feedback
- **Focus on what is best** for the community and the project
- **Show empathy** towards other community members

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- Git
- A text editor (VS Code recommended)
- OpenWeatherMap API key

### Setting Up Your Development Environment

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/cockroach-weather.git
   cd cockroach-weather
   ```

3. **Add the upstream repository**:
   ```bash
   git remote add upstream https://github.com/ORIGINAL_OWNER/cockroach-weather.git
   ```

4. **Install dependencies**:
   ```bash
   npm install
   ```

5. **Set up environment variables**:
   ```bash
   cp .env.example .env
   # Add your OpenWeatherMap API key to .env
   ```

6. **Start the development server**:
   ```bash
   npm run dev
   ```

7. **Verify everything works**:
   - Open http://localhost:3000
   - Search for a location
   - Verify weather data displays correctly

## 💻 Development Process

### Branching Strategy

We use a simplified Git Flow:

- `main` - Production-ready code
- `develop` - Integration branch for features
- `feature/feature-name` - New features
- `fix/bug-name` - Bug fixes
- `docs/description` - Documentation updates

### Creating a Feature Branch

```bash
# Update your local main branch
git checkout main
git pull upstream main

# Create and checkout a new feature branch
git checkout -b feature/your-feature-name
```

### Making Changes

1. **Write clean, readable code** that follows our coding standards
2. **Add tests** for new functionality
3. **Update documentation** as needed
4. **Test your changes** thoroughly
5. **Commit your changes** with clear, descriptive messages

### Keeping Your Branch Updated

```bash
# Fetch latest changes from upstream
git fetch upstream

# Rebase your branch on top of main
git rebase upstream/main

# Force push to your fork (if needed)
git push origin feature/your-feature-name --force-with-lease
```

## 🔄 Pull Request Process

### Before Submitting

- [ ] All tests pass (`npm test`)
- [ ] E2E tests pass (`npm run test:e2e`)
- [ ] No ESLint errors (`npm run lint`)
- [ ] Code is formatted (`npm run format`)
- [ ] Documentation is updated
- [ ] Commit messages follow guidelines
- [ ] Branch is up to date with main

### Submitting Your Pull Request

1. **Push your changes** to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```

2. **Open a Pull Request** on GitHub:
   - Go to the original repository
   - Click "New Pull Request"
   - Select your fork and branch
   - Fill out the PR template completely

3. **PR Title Format**:
   ```
   feat: Add weather alerts feature
   fix: Resolve caching issue with localStorage
   docs: Update API documentation
   test: Add E2E tests for offline mode
   ```

4. **PR Description Should Include**:
   - What changes you made and why
   - Any breaking changes
   - Screenshots (for UI changes)
   - Related issue numbers (e.g., "Fixes #123")

### Review Process

1. **Automated checks** will run (tests, linting, build)
2. **Maintainers will review** your code
3. **Address feedback** by pushing new commits
4. **Once approved**, a maintainer will merge your PR

### After Your PR is Merged

1. **Delete your feature branch**:
   ```bash
   git branch -d feature/your-feature-name
   git push origin --delete feature/your-feature-name
   ```

2. **Update your local main**:
   ```bash
   git checkout main
   git pull upstream main
   ```

## 📏 Coding Standards

### TypeScript

- **Use TypeScript strict mode** - No implicit any types
- **Define interfaces** for all data structures
- **Use type inference** where possible
- **Avoid `as any`** - Use proper typing instead

**Good Example**:
```typescript
interface WeatherData {
  temperature: number;
  conditions: string;
  timestamp: number;
}

function formatWeather(data: WeatherData): string {
  return `${data.temperature}°F - ${data.conditions}`;
}
```

**Bad Example**:
```typescript
function formatWeather(data: any) {
  return `${data.temp}°F - ${data.conditions}`;
}
```

### React Components

- **Use functional components** with hooks
- **Extract reusable logic** into custom hooks
- **Memoize expensive components** with `React.memo()`
- **Use descriptive prop names** and define PropTypes

**Good Example**:
```typescript
interface CurrentWeatherProps {
  temperature: number;
  conditions: string;
  location: string;
}

export const CurrentWeather: React.FC<CurrentWeatherProps> = React.memo(
  ({ temperature, conditions, location }) => {
    return (
      <div className="weather-card">
        <h2>{location}</h2>
        <p>{temperature}°F</p>
        <p>{conditions}</p>
      </div>
    );
  }
);
```

### File Organization

- **One component per file**
- **Group related files** in directories
- **Use barrel exports** (index.ts) for clean imports
- **Keep files under 300 lines**

### Naming Conventions

- **Components**: PascalCase (`CurrentWeather.tsx`)
- **Utilities**: camelCase (`formatTemperature.ts`)
- **Constants**: SCREAMING_SNAKE_CASE (`API_BASE_URL`)
- **Interfaces**: PascalCase with descriptive names (`WeatherData`)
- **Hooks**: camelCase starting with "use" (`useWeather.ts`)

### Code Style

- **Use Prettier** for formatting (run `npm run format`)
- **2 spaces** for indentation
- **Single quotes** for strings (Prettier default)
- **Semicolons** required
- **Trailing commas** in multiline objects/arrays

## 🧪 Testing Guidelines

### Unit Tests

Write unit tests for:
- ✅ Utility functions (conversions, formatters, validators)
- ✅ API client logic
- ✅ Cache management
- ✅ Custom hooks

**Example**:
```typescript
import { describe, it, expect } from 'vitest';
import { convertTemperature } from './conversions';

describe('convertTemperature', () => {
  it('converts Celsius to Fahrenheit correctly', () => {
    expect(convertTemperature(0, 'C', 'F')).toBe(32);
    expect(convertTemperature(100, 'C', 'F')).toBe(212);
    expect(convertTemperature(-40, 'C', 'F')).toBe(-40);
  });

  it('converts Fahrenheit to Celsius correctly', () => {
    expect(convertTemperature(32, 'F', 'C')).toBe(0);
    expect(convertTemperature(212, 'F', 'C')).toBe(100);
  });

  it('returns same value when units match', () => {
    expect(convertTemperature(25, 'C', 'C')).toBe(25);
    expect(convertTemperature(77, 'F', 'F')).toBe(77);
  });
});
```

### Component Tests

Write component tests for:
- ✅ User interactions (clicks, inputs)
- ✅ Conditional rendering
- ✅ State changes
- ✅ Props handling

**Example**:
```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { UnitToggle } from './UnitToggle';

describe('UnitToggle', () => {
  it('toggles between Celsius and Fahrenheit', () => {
    render(<UnitToggle />);

    const toggle = screen.getByRole('button', { name: /°C/i });
    expect(toggle).toBeInTheDocument();

    fireEvent.click(toggle);

    expect(screen.getByRole('button', { name: /°F/i })).toBeInTheDocument();
  });
});
```

### E2E Tests

Write E2E tests for:
- ✅ Critical user flows (search, view weather)
- ✅ Multi-step interactions
- ✅ Offline functionality
- ✅ Cross-browser compatibility

**Example**:
```typescript
import { test, expect } from '@playwright/test';

test('user can search for city and view weather', async ({ page }) => {
  await page.goto('http://localhost:5173');

  await page.fill('[data-testid="search-input"]', 'London');
  await page.click('[data-testid="search-button"]');

  await expect(page.locator('[data-testid="current-weather"]')).toBeVisible();
  await expect(page.locator('[data-testid="location-name"]')).toContainText('London');
});
```

### Test Coverage Requirements

- **Utilities**: 100% coverage
- **Business Logic**: 90%+ coverage
- **Components**: 80%+ coverage
- **E2E**: 100% of critical flows

### Running Tests

```bash
# Run all unit tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e

# Run E2E tests with UI
npm run test:e2e -- --ui
```

## 📝 Commit Message Guidelines

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification.

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, semicolons, etc.)
- `refactor`: Code refactoring (no feature changes)
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks (dependencies, build config)

### Examples

**Feature**:
```
feat(weather): add air quality index display

- Display AQI with EPA color coding
- Show pollutant breakdown (PM2.5, PM10, CO, NO2, SO2, O3)
- Add tooltip with health recommendations
```

**Bug Fix**:
```
fix(cache): resolve stale data issue in localStorage

The cache was not properly invalidating after TTL expired.
Added timestamp comparison to ensure data freshness.

Fixes #42
```

**Documentation**:
```
docs(readme): update installation instructions

- Add troubleshooting section
- Include API key setup steps
- Add screenshots of setup process
```

### Commit Best Practices

- **Use imperative mood** in subject line ("Add feature" not "Added feature")
- **Keep subject under 50 characters**
- **Capitalize first letter** of subject
- **No period** at end of subject
- **Separate subject from body** with blank line
- **Body explains what and why**, not how
- **Reference issues** in footer (Fixes #123, Closes #456)

## 📚 Documentation Guidelines

### Code Comments

- **Use JSDoc** for function documentation
- **Explain why**, not what
- **Keep comments up to date** with code changes

**Example**:
```typescript
/**
 * Converts temperature between Celsius and Fahrenheit
 *
 * @param temp - Temperature value to convert
 * @param from - Source unit ('C' or 'F')
 * @param to - Target unit ('C' or 'F')
 * @returns Converted temperature rounded to nearest integer
 *
 * @example
 * convertTemperature(0, 'C', 'F') // returns 32
 * convertTemperature(100, 'F', 'C') // returns 38
 */
export function convertTemperature(
  temp: number,
  from: 'C' | 'F',
  to: 'C' | 'F'
): number {
  // Implementation
}
```

### README Updates

When adding features:
- Update **Features** section
- Add to **Usage Guide** if user-facing
- Update **Architecture** section if needed
- Add to **Roadmap** if relevant

### API Documentation

When modifying API interactions:
- Update **API Documentation** section
- Document new endpoints or parameters
- Include request/response examples
- Update rate limit information

## 🎯 Types of Contributions

### 🐛 Reporting Bugs

**Before submitting a bug report**:
- Check the issue tracker for duplicates
- Test with the latest version
- Gather system information (browser, OS, Node version)

**Bug Report Should Include**:
- Clear, descriptive title
- Steps to reproduce
- Expected vs. actual behavior
- Screenshots or error messages
- Environment details

### ✨ Suggesting Features

**Feature Request Should Include**:
- Clear use case
- Why this would be useful
- Proposed implementation (optional)
- Mockups or examples (if UI change)

### 📝 Improving Documentation

Documentation improvements are always welcome:
- Fix typos or clarify existing docs
- Add examples or use cases
- Improve installation instructions
- Add troubleshooting tips

### 🧪 Adding Tests

Help improve test coverage:
- Add missing unit tests
- Write E2E tests for new flows
- Improve test reliability
- Add edge case coverage

## ❓ Questions?

- **General questions**: Open a [GitHub Discussion](https://github.com/yourusername/cockroach-weather/discussions)
- **Bug reports**: File an [Issue](https://github.com/yourusername/cockroach-weather/issues)
- **Feature requests**: Submit an [Enhancement Request](https://github.com/yourusername/cockroach-weather/issues/new?template=feature_request.md)

## 🙏 Thank You!

Your contributions make Cockroach Weather better for everyone. We appreciate your time and effort!

---

**Happy coding!** 🪳⚡

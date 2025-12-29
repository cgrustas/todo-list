# localStorage Usage in todo-list Repository

## Summary
This repository uses `localStorage` to persist todo list data (projects and tasks) between browser sessions.

## Primary Implementation Files

### 1. **Storage Utility Class** (`src/utils/Storage.js`)
Main implementation of localStorage operations.

**Key Features:**
- **Storage Key**: `'todoAppProjects'`
- **saveProjects()**: Serializes Project instances to JSON and saves to localStorage
- **loadProjects()**: Retrieves and deserializes project data from localStorage
- **clearProjects()**: Removes all project data from localStorage
- **Error Handling**: All methods include try-catch blocks with console error logging

**Lines of Code:**
- Line 18: `localStorage.setItem(this.#storageKey, JSON.stringify(data));`
- Line 32: `const rawData = localStorage.getItem(this.#storageKey);`
- Line 65: `localStorage.removeItem(this.#storageKey);`

### 2. **App Controller** (`src/controllers/AppController.js`)
Uses the Storage class for state persistence.

**Key Features:**
- Initializes Storage instance in constructor (line 19)
- Loads saved projects on app initialization (line 16, 21)
- Auto-saves after state changes (line 243, 262)

**Storage Operations Referenced:**
- Line 16: Comment - "Loads saved state from localStorage if available"
- Line 243: Comment - "Load projects from localStorage"
- Line 262: Comment - "Save current projects to localStorage"

### 3. **Test Files**

#### `src/testScreenController.js`
Manual testing setup that clears localStorage.

**Usage:**
- Line 14: `localStorage.removeItem('todoAppProjects');` - Clears data for clean test

#### `src/testAppController.js`
Contains commented-out test code for localStorage operations.

**Test Coverage:**
- Lines 192-258: Tests for loading from empty localStorage, corrupted data handling
- Lines 380-418: Tests for recovery from corrupted localStorage, invalid JSON, invalid array format

## Documentation

### README.md
Documents localStorage as a feature:
- Line 11: Lists "**Persistence**: localStorage saves all data between sessions" as a feature
- Line 19: Documents Storage.js as the utility for "localStorage operations"
- Line 35: Notes "Implemented localStorage for data persistence" in skills learned section

## Data Structure
The localStorage stores projects array under the key `'todoAppProjects'`:
```javascript
// Stored format:
[
  {
    // Project data serialized via Project.toJSON()
    // Including nested tasks and subtasks
  }
]
```

## Error Handling Approach
All localStorage operations are wrapped in try-catch blocks:
- Invalid JSON returns empty array with console error
- Invalid data format returns empty array with console error
- Individual project parsing errors are caught and logged, but don't fail entire load operation

## Summary of localStorage Usage Locations

| File | Lines | Purpose |
|------|-------|---------|
| `src/utils/Storage.js` | 18, 32, 65 | Core implementation - save, load, clear |
| `src/testScreenController.js` | 14 | Test setup - clear data |
| `src/testAppController.js` | Multiple (commented) | Test cases for storage validation |
| `README.md` | 11, 19, 35 | Feature documentation |
| `src/controllers/AppController.js` | Comments only | Usage through Storage class |

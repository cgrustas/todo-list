# Todo List

A task management application with nested subtasks, project organization, and priority levels built with vanilla JavaScript and Webpack. Created as part of [The Odin Project](https://www.theodinproject.com/) curriculum.

## Features

* **Projects**: Organize tasks into different projects
* **Nested Subtasks**: Add subtasks to any level (similar to iOS Reminders)
* **Priority Levels**: Eisenhower Matrix categories with color coding
* **Due Dates**: Track deadlines with relative, color-coded date display (Today, Tomorrow, etc.)
* **Persistence**: localStorage saves all data between sessions
* **Task Completion**: Mark tasks complete with visual feedback

## Project Structure

* **Models** (`Task.js`, `Project.js`): Data structures and business logic
* **Views** (`ScreenController.js`): DOM manipulation and rendering
* **Controllers** (`AppController.js`): Application state coordination
* **Utils** (`Storage.js`): localStorage operations

## Skills Learned

### JavaScript Modules & Classes
* Organized code into ES6 modules with explicit imports/exports and entry points ('index.js', 'template.html')
* Created static factory methods for JSON serialization
* Recursively managed parent-child relationships in nested data structures

### Build Tools & Configuration
* Set up Webpack with separate development and production configurations
* Used webpack.common.js to avoid configuration duplication
* Created a webpack template repository for project initialization
* Defined npm scripts for development and build processes

### Data Persistence & State Management
* Implemented localStorage for data persistence
* Added error handling for storage operations
* Built JSON serialization for nested task structures
* Centralized state management through AppController

### DOM Manipulation & UI
* Generated all UI elements dynamically from JavaScript
* Rendered nested task lists with unlimited depth
* Created modal dialogs for task and project editing
* Added event listeners for dynamic content

### External Libraries
* Added npm packages to webpack build pipeline
* Used webpack asset modules to bundle and render SVG icons
* Installed external libraries (date-fns)

## Credits

* Design inspired by [Todoist](https://todoist.com/)
* Material icons are provided by Google under the Apache License 2.0. 
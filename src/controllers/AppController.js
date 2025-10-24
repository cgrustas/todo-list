import Task from './Task.js';
import Project from './Project.js';

/**
 * Central controller for the todo list that manages all application logic.
 * Creates initial application state, and updates projects and tasks based on user input.
 */
class AppController {
    #projects = [];
    #currentProject = null;
}
import AppController from '../controllers/AppController.js';
import { format, isToday, isTomorrow, isYesterday, isPast, isThisYear } from 'date-fns';
import * as icons from '../images/icons.js';

/**
 * Handles all DOM manipulation and user interface updates for the todo list.
 * Receives state from AppController and translates it to visual representation.
 */
class ScreenController {
    #appController;
    #projectsContainer;
    #tasksContainer;
    #projectHeader;
    #addTaskDialog;
    #editTaskDialog;
    #addProjectDialog;

    /**
     * Create a new ScreenController.
     * @param {AppController} appController - The app controller instance
     * @throws {Error} If appController is not provided
     */
    constructor(appController) {
        if (!appController) {
            throw new Error('ScreenController constructor: appController is required');
        }

        // Store AppController reference
        this.#appController = appController;

        // Cache DOM elements
        this.#projectsContainer = document.querySelector('.projects-container');
        this.#tasksContainer = document.querySelector('.tasks-container');
        this.#projectHeader = document.querySelector('.project-header');

        // Validate DOM elements exist
        if (!this.#projectsContainer) {
            throw new Error('ScreenController: Could not find .projects-container element');
        }
        if (!this.#tasksContainer) {
            throw new Error('ScreenController: Could not find .tasks-container element');
        }
        if (!this.#projectHeader) {
            throw new Error('ScreenController: Could not find .project-header element');
        }

        this.#setupAddTaskDialog();
        this.#setupEditTaskDialog();
        this.#setupAddProjectDialog();
    }

    /**
     * Setup the add task dialog with event listeners.
     * @private
     */
    #setupAddTaskDialog() {
        this.#addTaskDialog = this.#createAddTaskDialog();
        document.body.appendChild(this.#addTaskDialog);

        const form = this.#addTaskDialog.querySelector('form');

        // Wire up form submission
        form.addEventListener('submit', (e) => this.#handleAddTaskSubmit(e));

        // Wire up cancel button
        const cancelButton = this.#addTaskDialog.querySelector('.dialog-cancel');
        cancelButton.addEventListener('click', (e) => {
            e.preventDefault();
            this.#closeAndResetDialog(this.#addTaskDialog, form);
        });
    }

    /**
     * Setup the add project dialog with event listeners.
     * @private
     */
    #setupAddProjectDialog() {
        this.#addProjectDialog = this.#createAddProjectDialog();
        document.body.appendChild(this.#addProjectDialog);

        const form = this.#addProjectDialog.querySelector('form');

        // Wire up form submission
        form.addEventListener('submit', (e) => this.#handleAddProjectSubmit(e));

        // Wire up cancel button
        const cancelButton = this.#addProjectDialog.querySelector('.dialog-cancel');
        cancelButton.addEventListener('click', (e) => {
            e.preventDefault();
            this.#closeAndResetDialog(this.#addProjectDialog, form);
        });
    }

    /**
     * Setup the edit task dialog with event listeners.
     * @private
     */
    #setupEditTaskDialog() {
        this.#editTaskDialog = this.#createEditTaskDialog();
        document.body.appendChild(this.#editTaskDialog);

        const form = this.#editTaskDialog.querySelector('form');

        // Wire up form submission
        form.addEventListener('submit', (e) => this.#handleEditTaskSubmit(e));

        // Wire up cancel button
        const cancelButton = this.#editTaskDialog.querySelector('.dialog-cancel');
        cancelButton.addEventListener('click', (e) => {
            e.preventDefault();
            this.#closeAndResetDialog(this.#editTaskDialog, form);
        });

        // Wire up delete button
        const deleteButton = this.#editTaskDialog.querySelector('.dialog-delete');
        deleteButton.addEventListener('click', (e) => {
            e.preventDefault();
            const taskId = this.#editTaskDialog.dataset.taskId;
            this.#handleTaskDelete(taskId);
        });
    }

    /**
     * Update the entire screen to reflect current application state.
     * This method orchestrates all rendering methods for a complete UI refresh.
     */
    updateScreen() {
        this.renderProjects();
        this.renderHeader();
        this.renderTasks();
    }

    /**
     * Render the project list in the sidebar.
     * Displays all projects with the current project highlighted.
     */
    renderProjects() {
        // Clear the projects container
        this.#projectsContainer.textContent = '';

        // Create and append the sidebar header
        const header = this.#createProjectsSidebarHeader();
        this.#projectsContainer.appendChild(header);

        // Create the nav with project list
        const nav = this.#createProjectsNav();
        this.#projectsContainer.appendChild(nav);
    }

    /**
     * Create the projects sidebar header with title and action buttons.
     * @returns {HTMLElement} The header element
     */
    #createProjectsSidebarHeader() {
        const header = document.createElement('header');

        // Add title
        const title = document.createElement('h2');
        title.textContent = 'My Projects';
        header.appendChild(title);

        // Add actions container
        const actions = this.#createProjectActions();
        header.appendChild(actions);

        return header;
    }

    /**
     * Create the project actions container with add and toggle buttons.
     * @returns {HTMLElement} The actions div with buttons
     */
    #createProjectActions() {
        const actions = document.createElement('div');
        actions.className = 'actions';

        // Add project button
        const addButton = document.createElement('button');
        addButton.className = 'add-project';
        addButton.setAttribute('aria-label', 'Add new project');

        const addImg = document.createElement('img');
        addImg.src = icons.addProject;
        addImg.alt = '';
        addButton.appendChild(addImg);

        // Open Add Project dialog when clicked
        addButton.addEventListener('click', (e) => {
            e.preventDefault();
            if (this.#addProjectDialog) this.#addProjectDialog.showModal();
        });

        // Toggle dropdown button
        const toggleButton = document.createElement('button');
        toggleButton.className = 'project-dropdown';
        toggleButton.setAttribute('aria-label', 'Toggle project list');

        const toggleImg = document.createElement('img');
        toggleImg.src = icons.dropdownArrow;
        toggleImg.alt = '';
        toggleButton.appendChild(toggleImg);

        toggleButton.addEventListener('click', () => {
            const projectList = this.#projectsContainer.querySelector('.project-list');
            this.#handleToggle(toggleButton, projectList);
        });

        actions.appendChild(addButton);
        actions.appendChild(toggleButton);

        return actions;
    }

    /**
     * Create the nav wrapper for the projects section.
     * @returns {HTMLElement} The nav element containing the project list
     */
    #createProjectsNav() {
        const nav = document.createElement('nav');
        nav.className = 'projects';
        nav.setAttribute('aria-label', 'Projects');

        // Create and append the project list
        const projectList = this.#createProjectList();
        nav.appendChild(projectList);

        return nav;
    }

    /**
     * Create the project list element with all projects.
     * @returns {HTMLElement} The ul element containing project items
     */
    #createProjectList() {
        const projects = this.#appController.getProjects();

        const projectList = document.createElement('ul');
        projectList.className = 'project-list';

        projects.forEach(project => {
            const projectItem = this.#createProjectItem(project);
            projectList.appendChild(projectItem);
        });

        return projectList;
    }

    /**
     * Create a single project list item.
     * @param {Project} project - The project to create an item for
     * @returns {HTMLElement} The li element for the project
     */
    #createProjectItem(project) {
        const currentProject = this.#appController.currentProject;

        const projectItem = document.createElement('li');
        projectItem.className = 'project-item';
        projectItem.dataset.projectId = project.id;

        if (project.name === 'Inbox') projectItem.classList.add('inbox');

        // Add active class if this is the current project
        if (currentProject && project.id === currentProject.id) {
            projectItem.classList.add('active');
        }

        projectItem.addEventListener('click', () => {
            const switched = this.#appController.switchProject(project.id);
            if (switched) {
                this.updateScreen();
            }
        });

        // Create project name span
        const projectName = document.createElement('span');
        projectName.className = 'project-name';
        projectName.textContent = project.name;
        projectItem.appendChild(projectName);

        // Create delete button (for non-Inbox projects)
        if (project.name !== 'Inbox') {
            const deleteButton = document.createElement('button');
            deleteButton.className = 'delete-project';
            deleteButton.setAttribute('aria-label', 'Delete project');

            const deleteImg = document.createElement('img');
            deleteImg.src = icons.deleteIcon;
            deleteImg.alt = '';
            deleteButton.appendChild(deleteImg);

            // Add click handler with stopPropagation to prevent project switching
            deleteButton.addEventListener('click', (e) => {
                e.stopPropagation();  // Prevent the project item click from firing
                this.#appController.removeProject(project.id);
                this.updateScreen();
            });

            projectItem.appendChild(deleteButton);
        }

        return projectItem;
    }

    /**
     * Render the task list for the current project.
     * Displays all tasks including nested subtasks in the current project.
     */
    renderTasks() {
        // Clear the tasks container
        this.#tasksContainer.textContent = '';

        // Get current project from AppController
        const currentProject = this.#appController.currentProject;

        // Create the task list container element
        const taskList = document.createElement('ul');
        taskList.className = 'task-list';

        // Render each top-level task and its subtasks
        const tasks = currentProject.getTopLevelTasks();
        tasks.forEach(task => {
            const taskElement = this.#createTaskElement(task);
            taskList.appendChild(taskElement);
        });

        // Append the list to the container
        this.#tasksContainer.appendChild(taskList);

        // Create and append Add Task button
        const addTaskButton = this.#createAddTaskButton();
        this.#tasksContainer.appendChild(addTaskButton);
    }

    /**
     * Render the project header with the current project name.
     * Displays the name of the currently active project at the top of the main content area.
     */
    renderHeader() {
        // Clear the header container
        this.#projectHeader.textContent = '';

        // Get current project from AppController
        const currentProject = this.#appController.currentProject;

        // Create h1 element with project name
        const projectTitle = document.createElement('h1');
        projectTitle.className = 'project-title';
        projectTitle.textContent = currentProject.name;

        // Append to header container
        this.#projectHeader.appendChild(projectTitle);
    }

    /**
     * Create a task element with all its subtasks recursively.
     * @param {Task} task - The task to create an element for
     * @returns {HTMLElement} The created task list item element
     */
    #createTaskElement(task) {
        // Create the list item that IS the task container
        const taskItem = document.createElement('li');
        taskItem.className = 'task-item';
        taskItem.dataset.taskId = task.id;
        taskItem.dataset.isComplete = task.isComplete;
        taskItem.dataset.hasSubtasks = task.hasSubtasks();

        // Add priority data attribute if task has a priority
        if (task.priority) {
            taskItem.dataset.priority = task.priority;
        }

        // Add the task body
        const taskBody = this.#createTaskBody(task);
        taskItem.appendChild(taskBody);

        // Add subtasks if they exist
        if (task.hasSubtasks()) {
            const subtaskList = this.#createSubtaskList(task);
            taskItem.appendChild(subtaskList);
        }

        return taskItem;
    }

    /**
     * Create the task body element containing the main task content.
     * @param {Task} task - The task to create body for
     * @returns {HTMLElement} The task body div element
     */
    #createTaskBody(task) {
        const taskBody = document.createElement('div');
        taskBody.className = 'task-body task-layout';

        // Add toggle button (CSS controls visibility based on data-has-subtasks)
        const toggleButton = this.#createToggleButton(task.id);
        taskBody.appendChild(toggleButton);

        // Add checkbox button
        const checkboxButton = this.#createCheckboxButton(task.isComplete, task.id);
        taskBody.appendChild(checkboxButton);

        // Add task content (title and meta)
        const taskContent = this.#createTaskContent(task);
        taskBody.appendChild(taskContent);

        // Add task actions (edit and schedule buttons)
        const taskActions = this.#createTaskActions();
        taskBody.appendChild(taskActions);

        return taskBody;
    }

    /**
     * Create the subtask list element with all nested subtasks.
     * @param {Task} task - The parent task whose subtasks to render
     * @returns {HTMLElement} The subtask list ul element
     */
    #createSubtaskList(task) {
        const subtaskList = document.createElement('ul');
        subtaskList.className = 'subtask-list';
        subtaskList.id = `subtasks-${task.id}`;

        task.getSubtasks().forEach(subtask => {
            const subtaskElement = this.#createTaskElement(subtask);
            subtaskList.appendChild(subtaskElement);
        });

        return subtaskList;
    }

    /**
     * Create the toggle button for expanding/collapsing subtasks.
     * @param {string} taskId - The ID of the task whose subtasks this controls
     * @returns {HTMLButtonElement} The toggle button element
     */
    #createToggleButton(taskId) {
        const button = document.createElement('button');
        button.className = 'toggle-subtasks';
        button.setAttribute('aria-label', 'Toggle subtasks');
        button.setAttribute('aria-expanded', 'false');
        button.setAttribute('aria-controls', `subtasks-${taskId}`);

        const img = document.createElement('img');
        img.src = icons.dropdownArrow;
        img.alt = '';

        button.addEventListener('click', (e) => {
            const subtaskList = document.getElementById(`subtasks-${taskId}`);
            this.#handleToggle(button, subtaskList);
        });

        button.appendChild(img);
        return button;
    }

    /**
     * Create the checkbox button for marking tasks complete.
     * @param {boolean} isComplete - Whether the task is complete
     * @returns {HTMLButtonElement} The checkbox button element
     */
    #createCheckboxButton(isComplete, taskId) {
        const button = document.createElement('button');
        button.className = 'task-checkbox';

        if (isComplete) {
            button.classList.add('checked');
            button.setAttribute('aria-label', 'Mark task incomplete');
        } else {
            button.setAttribute('aria-label', 'Mark task complete');
        }

        button.addEventListener('click', (e) => {
            this.#appController.toggleTaskComplete(taskId);
            this.updateScreen();
        });

        const img = document.createElement('img');
        img.src = isComplete
            ? icons.circleChecked
            : icons.circleUnchecked;
        img.alt = '';

        button.appendChild(img);
        return button;
    }

    /**
     * Format a date for display with relative terms when appropriate.
     * @param {Date} date - The date to format
     * @returns {string} Formatted date string (e.g., "Today", "Tomorrow", "Dec 25")
     */
    #formatTaskDate(date) {
        if (isToday(date)) {
            return 'Today';
        } else if (isTomorrow(date)) {
            return 'Tomorrow';
        } else if (isYesterday(date)) {
            return 'Yesterday';
        } else if (isThisYear(date)) {
            return format(date, 'MMM d');  // e.g., "Dec 25"
        } else {
            return format(date, 'MMM d, yyyy');  // e.g., "Dec 25, 2024"
        }
    }

    /**
     * Create a date span element for task meta.
     * @param {Date} date - The due date
     * @returns {HTMLElement} The date span element
     */
    #createDateSpan(date) {
        const dateSpan = document.createElement('span');
        dateSpan.className = 'task-date';
        dateSpan.textContent = this.#formatTaskDate(date);

        // Add overdue class if date is in the past (but not today)
        if (isPast(date) && !isToday(date)) {
            dateSpan.classList.add('overdue');
        }

        return dateSpan;
    }

    /**
     * Create a subtask count span element for task meta.
     * @param {Task} task - The task whose subtask count to display
     * @returns {HTMLElement} The count span element
     */
    #createSubtaskCountSpan(task) {
        const countSpan = document.createElement('span');
        countSpan.className = 'subtask-count';
        const completedCount = task.getCompletedSubtaskCount();
        const totalCount = task.getSubtaskCount();
        countSpan.textContent = `(${completedCount}/${totalCount})`;
        return countSpan;
    }

    /**
     * Create the task meta information element (due date, subtask count).
     * @param {Task} task - The task to create meta info for
     * @returns {HTMLElement|null} The meta div element, or null if no meta info
     */
    #createTaskMeta(task) {
        // Return null if no meta info to display
        if (!task.dueDate && !task.hasSubtasks()) {
            return null;
        }

        const metaDiv = document.createElement('div');
        metaDiv.className = 'task-meta';

        // Add due date if it exists
        if (task.dueDate) {
            metaDiv.appendChild(this.#createDateSpan(task.dueDate));
        }

        // Add subtask count if has subtasks
        if (task.hasSubtasks()) {
            metaDiv.appendChild(this.#createSubtaskCountSpan(task));
        }

        return metaDiv;
    }

    /**
     * Create the task content container with title and optional meta.
     * @param {Task} task - The task to create content for
     * @returns {HTMLElement} The task content div element
     */
    #createTaskContent(task) {
        const contentDiv = document.createElement('div');
        contentDiv.className = 'task-content';

        // Add task title
        const titleDiv = document.createElement('div');
        titleDiv.className = 'task-title';
        titleDiv.textContent = task.title;
        contentDiv.appendChild(titleDiv);

        // Add meta information if it exists
        const metaDiv = this.#createTaskMeta(task);
        if (metaDiv) {
            contentDiv.appendChild(metaDiv);
        }

        return contentDiv;
    }

    /**
     * Create the task actions container with edit button.
     * @returns {HTMLElement} The task actions div element
     */
    #createTaskActions() {
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'task-actions';

        // Create edit button
        const editButton = document.createElement('button');
        editButton.className = 'edit-task';
        editButton.setAttribute('aria-label', 'Edit task');

        const editImg = document.createElement('img');
        editImg.src = icons.edit;
        editImg.alt = '';
        editButton.appendChild(editImg);

        // Add click handler to open edit dialog
        editButton.addEventListener('click', (e) => {
            e.stopPropagation();  // Prevent event bubbling
            const taskItem = e.currentTarget.closest('.task-item');
            const taskId = taskItem.dataset.taskId;
            this.#openEditTaskDialog(taskId);
        });

        actionsDiv.appendChild(editButton);
        return actionsDiv;
    }

    /**
     * Create the Add Task button element.
     * @returns {HTMLButtonElement} The add task button element
     */
    #createAddTaskButton() {
        const button = document.createElement('button');
        button.className = 'add-task';

        const img = document.createElement('img');
        img.src = icons.addTask;
        img.alt = '';

        const span = document.createElement('span');
        span.textContent = 'Add task';

        button.appendChild(img);
        button.appendChild(span);

        button.addEventListener('click', () => {
            this.#addTaskDialog.showModal();
        });

        return button;
    }

    /**
     * Handle toggle functionality for collapsible elements.
     * @param {HTMLButtonElement} button - The toggle button element
     * @param {HTMLElement} targetElement - The element to show/hide
     */
    #handleToggle(button, targetElement) {
        if (!targetElement) return;

        const isHidden = targetElement.hidden;
        targetElement.hidden = !isHidden;
        button.setAttribute('aria-expanded', isHidden ? 'true' : 'false');

        // Update collapsed class for CSS rotation
        if (isHidden) {
            button.classList.add('collapsed');
        } else {
            button.classList.remove('collapsed');
        }
    }

    /**
     * Create the Add Task dialog element with form fields.
     * @private
     * @returns {HTMLDialogElement} The configured dialog element
     */
    #createAddTaskDialog() {
        const dialog = document.createElement('dialog');
        dialog.className = 'add-task-dialog';
        dialog.setAttribute('aria-labelledby', 'add-task-title');

        const form = this.#createDialogForm();

        const header = this.#createDialogHeader('Add Task');
        const fields = this.#createTaskFormFields();

        // Create dialog actions
        const actions = document.createElement('footer');
        actions.className = 'dialog-actions';

        const cancelButton = this.#createDialogButton('button', 'dialog-cancel', 'Cancel');
        const submitButton = this.#createDialogButton('submit', 'dialog-submit', 'Add Task');

        actions.appendChild(cancelButton);
        actions.appendChild(submitButton);

        form.appendChild(header);
        form.appendChild(fields);
        form.appendChild(actions);

        dialog.appendChild(form);
        return dialog;
    }

    /**
     * Create the Edit Task dialog element with form fields.
     * @private
     * @returns {HTMLDialogElement} The configured dialog element
     */
    #createEditTaskDialog() {
        const dialog = document.createElement('dialog');
        dialog.className = 'edit-task-dialog';
        dialog.setAttribute('aria-labelledby', 'edit-task-title');

        const form = this.#createDialogForm();

        const header = this.#createDialogHeader('Edit Task');
        const fields = this.#createTaskFormFields();

        // Create dialog actions
        const actions = document.createElement('footer');
        actions.className = 'dialog-actions';

        // Add delete button in addition to cancel and submit
        const deleteButton = this.#createDialogButton('button', 'dialog-delete', 'Delete');
        const cancelButton = this.#createDialogButton('button', 'dialog-cancel', 'Cancel');
        const submitButton = this.#createDialogButton('submit', 'dialog-submit', 'Save');

        actions.appendChild(deleteButton);
        actions.appendChild(cancelButton);
        actions.appendChild(submitButton);

        form.appendChild(header);
        form.appendChild(fields);
        form.appendChild(actions);

        dialog.appendChild(form);
        return dialog;
    }

    /**
     * Create the Add Project dialog element with form fields.
     * @private
     * @returns {HTMLDialogElement} The configured dialog element
     */
    #createAddProjectDialog() {
        const dialog = document.createElement('dialog');
        dialog.className = 'add-project-dialog';
        dialog.setAttribute('aria-labelledby', 'add-project-title');

        const form = this.#createDialogForm();

        const header = this.#createDialogHeader('Add Project');

        // Create fields container with a single required name field
        const fields = document.createElement('div');
        fields.className = 'dialog-fields';
        const nameField = this.#createTextField('Name', 'project-name-input', 'name', true, 'Project name');
        fields.appendChild(nameField);

        // Actions
        const actions = document.createElement('footer');
        actions.className = 'dialog-actions';
        const cancelButton = this.#createDialogButton('button', 'dialog-cancel', 'Cancel');
        const submitButton = this.#createDialogButton('submit', 'dialog-submit', 'Add Project');
        actions.appendChild(cancelButton);
        actions.appendChild(submitButton);

        form.appendChild(header);
        form.appendChild(fields);
        form.appendChild(actions);

        dialog.appendChild(form);
        return dialog;
    }

    /**
     * Open the edit task dialog populated with existing task data.
     * @private
     * @param {string} taskId - The ID of the task to edit
     */
    #openEditTaskDialog(taskId) {
        // Find task from current project
        const task = this.#appController.currentProject.findTaskById(taskId);
        if (!task) {
            console.error(`Task with id ${taskId} not found`);
            return;
        }

        // Get the form from the dialog
        const form = this.#editTaskDialog.querySelector('form');

        // Populate form fields with existing task data
        form.elements.title.value = task.title;
        form.elements.description.value = task.description || '';

        // Format date for HTML date input (requires yyyy-MM-dd format)
        form.elements.dueDate.value = task.dueDate
            ? format(task.dueDate, 'yyyy-MM-dd')
            : '';

        form.elements.priority.value = task.priority || '';

        // Store taskId on dialog element for handlers
        this.#editTaskDialog.dataset.taskId = taskId;

        // Show the dialog
        // Populate any existing subtasks into the subtasks list
        const formSubtaskList = this.#editTaskDialog.querySelector('.subtasks-list');
        formSubtaskList.textContent = '';
        if (task.hasSubtasks) {
            task.getSubtasks().forEach(sub => {
                const field = this.#createSubtaskField(sub.id, sub.title);
                formSubtaskList.appendChild(field);
            });
        }

        this.#editTaskDialog.showModal();
    }

    /**
     * Create a form element configured for dialog use.
     * @private
     * @returns {HTMLFormElement} The form element with dialog method
     */
    #createDialogForm() {
        const form = document.createElement('form');
        form.method = 'dialog';
        return form;
    }

    /**
     * Create a dialog header with title.
     * @private
     * @param {string} titleText - The text for the dialog title
     * @returns {HTMLElement} The header element
     */
    #createDialogHeader(titleText) {
        const header = document.createElement('header');

        const title = document.createElement('h2');
        title.textContent = titleText;

        header.appendChild(title);
        return header;
    }

    /**
     * Create the task form fields container with all inputs.
     * @private
     * @returns {HTMLElement} Container with all task form fields
     */
    #createTaskFormFields() {
        const container = document.createElement('div');
        container.className = 'dialog-fields';

        const titleField = this.#createTextField('Title', 'task-title-input', 'title', true, 'Task name');
        const descriptionField = this.#createTextareaField('Description', 'task-description-input', 'description', 'Optional description');
        const dueDateField = this.#createDateField('Due Date', 'task-duedate-input', 'dueDate');
        const priorityField = this.#createPriorityField();

        container.appendChild(titleField);
        container.appendChild(descriptionField);
        container.appendChild(dueDateField);
    container.appendChild(priorityField);

        // Subtasks area - allows adding/removing subtask inputs
        const subtasksContainer = this.#createSubtasksContainer();
        container.appendChild(subtasksContainer);

        return container;
    }

    /**
     * Create a text input field with label.
     * @private
     * @param {string} labelText - The label text
     * @param {string} inputId - The input element ID
     * @param {string} inputName - The input name attribute
     * @param {boolean} required - Whether the field is required
     * @param {string} placeholder - The placeholder text
     * @returns {HTMLElement} The field container with label and input
     */
    #createTextField(labelText, inputId, inputName, required, placeholder) {
        const field = document.createElement('div');
        field.className = 'field';

        const label = document.createElement('label');
        label.htmlFor = inputId;
        label.textContent = labelText;

        const input = document.createElement('input');
        input.type = 'text';
        input.id = inputId;
        input.name = inputName;
        input.required = required;
        input.placeholder = placeholder;

        field.appendChild(label);
        field.appendChild(input);

        return field;
    }

    /**
     * Create a textarea field with label.
     * @private
     * @param {string} labelText - The label text
     * @param {string} textareaId - The textarea element ID
     * @param {string} textareaName - The textarea name attribute
     * @param {string} placeholder - The placeholder text
     * @returns {HTMLElement} The field container with label and textarea
     */
    #createTextareaField(labelText, textareaId, textareaName, placeholder) {
        const field = document.createElement('div');
        field.className = 'field';

        const label = document.createElement('label');
        label.htmlFor = textareaId;
        label.textContent = labelText;

        const textarea = document.createElement('textarea');
        textarea.id = textareaId;
        textarea.name = textareaName;
        textarea.rows = 3;
        textarea.placeholder = placeholder;

        field.appendChild(label);
        field.appendChild(textarea);

        return field;
    }

    /**
     * Create a date input field with label.
     * @private
     * @param {string} labelText - The label text
     * @param {string} inputId - The input element ID
     * @param {string} inputName - The input name attribute
     * @returns {HTMLElement} The field container with label and date input
     */
    #createDateField(labelText, inputId, inputName) {
        const field = document.createElement('div');
        field.className = 'field';

        const label = document.createElement('label');
        label.htmlFor = inputId;
        label.textContent = labelText;

        const input = document.createElement('input');
        input.type = 'date';
        input.id = inputId;
        input.name = inputName;

        field.appendChild(label);
        field.appendChild(input);

        return field;
    }

    /**
     * Create the priority select field with Eisenhower Matrix options.
     * @private
     * @returns {HTMLElement} The field container with label and select
     */
    #createPriorityField() {
        const field = document.createElement('div');
        field.className = 'field';

        const label = document.createElement('label');
        label.htmlFor = 'task-priority-select';
        label.textContent = 'Priority';

        const select = this.#createPrioritySelect();

        field.appendChild(label);
        field.appendChild(select);

        return field;
    }

    /**
     * Create a select element with priority options.
     * @private
     * @returns {HTMLSelectElement} The configured select element
     */
    #createPrioritySelect() {
        const select = document.createElement('select');
        select.id = 'task-priority-select';
        select.name = 'priority';

        const options = [
            { value: '', text: 'None' },
            { value: 'urgent-important', text: 'Urgent & Important' },
            { value: 'not-urgent-important', text: 'Not Urgent & Important' },
            { value: 'urgent-not-important', text: 'Urgent & Not Important' },
            { value: 'not-urgent-not-important', text: 'Not Urgent & Not Important' }
        ];

        options.forEach(optionData => {
            const option = document.createElement('option');
            option.value = optionData.value;
            option.textContent = optionData.text;
            select.appendChild(option);
        });

        return select;
    }

    /**
     * Create the subtasks container for dialogs with an Add Subtask button.
     * @private
     * @returns {HTMLElement}
     */
    #createSubtasksContainer() {
        const container = document.createElement('div');
        container.className = 'subtasks-container';

        const label = document.createElement('label');
        label.textContent = 'Subtasks';
        container.appendChild(label);

        const list = document.createElement('div');
        list.className = 'subtasks-list';
        container.appendChild(list);

        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'add-subtask';
        addBtn.textContent = 'Add subtask';
        addBtn.addEventListener('click', (e) => {
            const field = this.#createSubtaskField();
            list.appendChild(field);
        });

        container.appendChild(addBtn);
        return container;
    }

    /**
     * Create a single subtask input row with remove button.
     * @private
     * @param {Object} [data] - optional existing subtask data {id, title}
     * @returns {HTMLElement}
     */
    #createSubtaskField(taskId, taskTitle) {
        const wrap = document.createElement('div');
        wrap.className = 'subtask-field';
        wrap.dataset.subtaskId = taskId || '';

        const input = document.createElement('input');
        input.type = 'text';
        input.name = 'subtaskTitle';
        input.className = 'subtask-name';
        input.placeholder = 'Subtask name';
        input.value = taskTitle || '';

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'remove-subtask';
        remove.setAttribute('aria-label', 'Remove subtask');
        remove.textContent = 'Remove';
        remove.addEventListener('click', (e) => {
            if (taskId) this.#appController.deleteTask(taskId);
            wrap.remove();
            this.updateScreen();
        });

        wrap.appendChild(input);
        wrap.appendChild(remove);
        return wrap;
    }

    /**
     * Create a dialog button element.
     * @private
     * @param {string} type - The button type attribute
     * @param {string} className - The CSS class for the button
     * @param {string} text - The button text
     * @param {string} action - The data-action attribute value
     * @returns {HTMLButtonElement} The configured button element
     */
    #createDialogButton(type, className, text) {
        const button = document.createElement('button');
        button.type = type;
        button.className = className;
        button.textContent = text;
        return button;
    }

    /**
     * Close a dialog and reset its form.
     * @private
     * @param {HTMLDialogElement} dialog - The dialog to close
     * @param {HTMLFormElement} form - The form to reset
     */
    #closeAndResetDialog(dialog, form) {
        dialog.close();
        form.reset();
    }

    /**
     * Handle Add Task form submission.
     * @private
     * @param {Event} event - The submit event
     */
    #handleAddTaskSubmit(event) {
        event.preventDefault();

        // Get form data
        const form = event.target;
        const formData = new FormData(form);

        // Extract and prepare task data
        const taskData = {
            title: formData.get('title'),
            description: formData.get('description') || '',
            dueDate: formData.get('dueDate') || null,
            priority: formData.get('priority') || null
        };

        // Create the task through AppController
        try {
            const created = this.#appController.createTask(taskData);

            // Create any subtasks from inputs (only after parent exists)
            const subtaskInputs = form.querySelectorAll('.subtask-name');
            subtaskInputs.forEach(si => {
                const title = (si.value || '').trim();
                if (title) {
                    this.#appController.createSubtask(created.id, { title });
                }
            });

            this.#closeAndResetDialog(this.#addTaskDialog, form);
            this.updateScreen();
        } catch (error) {
            console.error('Failed to create task:', error);
        }
    }

    /**
     * Handle Add Project form submission.
     * @private
     * @param {Event} event - The submit event
     */
    #handleAddProjectSubmit(event) {
        event.preventDefault();

        const form = event.target;
        const formData = new FormData(form);
        const name = (formData.get('name') || '').trim();

        if (!name) {
            console.error('Project name is required');
            return;
        }

        try {
            this.#appController.createProject(name);
            this.#closeAndResetDialog(this.#addProjectDialog, form);
            this.updateScreen();
        } catch (error) {
            console.error('Failed to create project:', error);
        }
    }

    /**
     * Handle Edit Task form submission.
     * @private
     * @param {Event} event - The submit event
     */
    #handleEditTaskSubmit(event) {
        event.preventDefault();

        // Get taskId from dialog dataset
        const taskId = this.#editTaskDialog.dataset.taskId;
        if (!taskId) {
            console.error('No taskId found on edit dialog');
            return;
        }

        // Get form data
        const form = event.target;
        const formData = new FormData(form);

        // Create updates object from form values
        const updates = {
            title: formData.get('title'),
            description: formData.get('description') || '',
            dueDate: formData.get('dueDate') || null,
            priority: formData.get('priority') || null
        };

        // Update the task through AppController
        try {
            this.#appController.updateTask(taskId, updates);

            // Handle subtask fields: update existing or create new
            const subtaskFields = form.querySelectorAll('.subtask-field');
            subtaskFields.forEach(field => {
                const input = field.querySelector('.subtask-name');
                const title = (input.value || '').trim();
                const existingId = field.dataset.subtaskId;
                if (!title) return; // skip empty

                if (existingId) {
                    this.#appController.updateTask(existingId, { title });
                } else {
                    this.#appController.createSubtask(taskId, { title });
                }
            });

            this.#closeAndResetDialog(this.#editTaskDialog, form);
            this.updateScreen();
        } catch (error) {
            console.error('Failed to update task:', error);
        }
    }

    /**
     * Handle task deletion with confirmation.
     * @private
     * @param {string} taskId - The ID of the task to delete
     */
    #handleTaskDelete(taskId) {
        if (!taskId) {
            console.error('No taskId provided for deletion');
            return;
        }

        // Get task to show its title in confirmation
        const task = this.#appController.currentProject.findTaskById(taskId);
        if (!task) {
            console.error(`Task with id ${taskId} not found`);
            return;
        }

        // Delete the task through AppController
        try {
            this.#appController.deleteTask(taskId);
            // Close the edit dialog and reset form
            const form = this.#editTaskDialog.querySelector('form');
            this.#closeAndResetDialog(this.#editTaskDialog, form);
            this.updateScreen();
        } catch (error) {
            console.error('Failed to delete task:', error);
        }
    }
}

export default ScreenController;
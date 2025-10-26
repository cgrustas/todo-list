import AppController from './controllers/AppController.js';
import ScreenController from './views/ScreenController.js';

// ===========================================
// SCREEN CONTROLLER MANUAL TESTING CHECKLIST
// ===========================================

// This file sets up test data and provides a checklist for manual testing.
// Run this file, then use the browser to verify each item works correctly.

console.log('=== SETTING UP TEST DATA FOR SCREEN CONTROLLER ===\n');

// Clear localStorage for clean test
localStorage.removeItem('todoAppProjects');
console.log('✓ Cleared localStorage');

// Create controllers (will start fresh with just Inbox)
const app = new AppController();
const screen = new ScreenController(app);

// Initial render
screen.updateScreen();
console.log('✓ Initial render complete');

// Create test projects
const workProject = app.createProject('Work');
const personalProject = app.createProject('Personal');
screen.updateScreen();
console.log('✓ Created Work and Personal projects');

// Switch to Work project
app.switchProject(workProject.id);
screen.updateScreen();
console.log('✓ Switched to Work project');

// Create various tasks with different properties
const task1 = app.createTask({
    title: 'Complete Q4 report',
    description: 'Financial data and projections',
    priority: 'urgent-important',
    dueDate: new Date(Date.now() + 86400000) // Tomorrow
});

const task2 = app.createTask({
    title: 'Team meeting prep',
    priority: 'not-urgent-important',
    dueDate: new Date() // Today
});

const task3 = app.createTask({
    title: 'Review pull requests'
    // No priority, no due date
});

const task4 = app.createTask({
    title: 'Overdue task',
    priority: 'urgent-not-important',
    dueDate: new Date(Date.now() - 86400000) // Yesterday
});

screen.updateScreen();
console.log('✓ Created 4 tasks with various properties');

// Create subtasks
const subtask1 = app.createSubtask(task1.id, {
    title: 'Gather revenue data',
    priority: 'urgent-important'
});

const subtask2 = app.createSubtask(task1.id, {
    title: 'Create visualizations'
});

const subtask3 = app.createSubtask(task1.id, {
    title: 'Write executive summary'
});

screen.updateScreen();
console.log('✓ Added 3 subtasks to first task');

// Create nested subtask (subtask of a subtask)
const nestedSubtask = app.createSubtask(subtask1.id, {
    title: 'Export from database',
    priority: 'urgent-important'
});

screen.updateScreen();
console.log('✓ Added nested subtask (3 levels deep)');

// Mark some tasks complete
app.toggleTaskComplete(task2.id);
app.toggleTaskComplete(subtask2.id);
screen.updateScreen();
console.log('✓ Marked 2 tasks as complete');

// Switch to Personal project and add a task
app.switchProject(personalProject.id);
app.createTask({
    title: 'Grocery shopping',
    dueDate: new Date(Date.now() + 172800000) // Day after tomorrow
});
screen.updateScreen();
console.log('✓ Switched to Personal and added a task');

// Switch back to Work
app.switchProject(workProject.id);
screen.updateScreen();
console.log('✓ Switched back to Work project');

console.log('\n' + '='.repeat(50));
console.log('MANUAL TESTING CHECKLIST');
console.log('='.repeat(50) + '\n');

console.log('PROJECTS SIDEBAR:');
console.log('[x] Inbox, Work, and Personal projects visible');
console.log('[x] Work project has "active" class');
console.log('    Check: document.querySelector(".active")?.textContent === "Work"');
console.log('[x] Each project has data-project-id attribute');
console.log('    Check: document.querySelectorAll("[data-project-id]").length === 3');
console.log('');

console.log('TASK STRUCTURE:');
console.log('[x] 4 tasks visible in Work project');
console.log('[x] Each task has checkbox button on the left');
console.log('    Check: document.querySelectorAll(".task-checkbox").length >= 4');
console.log('[x] Each task shows title text');
console.log('    Check: document.querySelector(".task-title")?.textContent');
console.log('[x] Toggle button exists for all tasks (CSS will hide as needed)');
console.log('    Check: document.querySelectorAll(".toggle-subtasks").length >= 4');
console.log('[x] "Complete Q4 report" has data-has-subtasks="true"');
console.log('    Check: document.querySelector(".task-item")?.dataset.hasSubtasks === "true"');
console.log('');

console.log('TASK PRIORITIES (check data attributes):');
console.log('[x] "Complete Q4 report" has data-priority="urgent-important"');
console.log('[ ] "Team meeting prep" has data-priority="not-urgent-important"');
console.log('[ ] "Overdue task" has data-priority="urgent-not-important"');
console.log('[ ] "Review pull requests" has no data-priority attribute');
console.log('    Check: document.querySelectorAll("[data-priority]").length');
console.log('');

console.log('DUE DATES:');
console.log('[x] "Complete Q4 report" shows "Tomorrow"');
console.log('[x] "Team meeting prep" shows "Today" (strikethrough if complete)');
console.log('[x] "Overdue task" shows "Yesterday" with red text');
console.log('[x] "Review pull requests" shows date with year');
console.log('');

console.log('SUBTASKS:');
console.log('[x] "Complete Q4 report" shows "(1/3)" count in meta');
console.log('[x] Subtask list is hidden by default');
console.log('[x] 3 subtasks exist in DOM (inspect with DevTools)');
console.log('[x] "Gather revenue data" has its own subtask count "(0/1)"');
console.log('');

console.log('COMPLETION STATE:');
console.log('[x] "Team meeting prep" has data-is-complete="true"');
console.log('    Check: document.querySelectorAll(\'[data-is-complete="true"]\').length === 2');
console.log('[x] "Team meeting prep" checkbox has "checked" class');
console.log('    Check: document.querySelectorAll(".task-checkbox.checked").length === 2');
console.log('[x] Checkbox image src includes "Checked" for completed tasks');
console.log('[x] Completed subtask count shows "(1/3)" for first task');
console.log('');

console.log('TASK ACTIONS:');
console.log('[x] Edit and Schedule buttons exist in DOM');
console.log('    Check: document.querySelectorAll(".edit-task").length >= 4');
console.log('    Check: document.querySelectorAll(".schedule-task").length >= 4');
console.log('[x] Buttons have appropriate aria-labels');
console.log('');

console.log('DOM STRUCTURE (inspect with DevTools):');
console.log('[x] task-item has data-task-id attribute');
console.log('[x] task-item has data-is-complete="true"/"false"');
console.log('[x] task-item has data-has-subtasks="true"/"false"');
console.log('[x] task-item has data-priority (when priority exists)');
console.log('[x] Subtask <ul> has id="subtasks-[taskId]"');
console.log('[x] Toggle button has aria-controls="subtasks-[taskId]"');
console.log('');

console.log('ACCESSIBILITY:');
console.log('[x] Buttons have descriptive aria-labels');
console.log('[x] Toggle button has aria-expanded attribute');
console.log('[x] Images have empty alt="" attributes');
console.log('');

console.log('='.repeat(50));
console.log('Testing complete! Check each item above manually.');
console.log('Use DevTools Elements panel to inspect DOM structure.');
console.log('='.repeat(50));

// Make app and screen available in console for manual testing
window.testApp = app;
window.testScreen = screen;
console.log('\nTip: app and screen are available as window.testApp and window.testScreen');
console.log('Try: testApp.createTask({title: "New task"}) then testScreen.updateScreen()');
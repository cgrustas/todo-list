import AppController from './controllers/AppController.js';

console.log('=== TESTING PROJECT OPERATIONS ===\n');

// Test AppController initial state
const app = new AppController();
console.log('1. Created AppController');
console.log('   Current project:', app.currentProject?.name);
console.log('   Total projects:', app.getProjects().length);

// Test createProject()
console.log('\n2. Creating new projects...');
const workProject = app.createProject('Work');
const personalProject = app.createProject('Personal');
console.log('   Created:', workProject.name);
console.log('   Created:', personalProject.name);
console.log('   Total projects now:', app.getProjects().length);

// Test getProjects()
console.log('\n3. All projects:');
app.getProjects().forEach(p => {
    console.log('   -', p.name, '(id:', p.id + ')');
});

// Test switchProjects()
console.log('\n4. Switching to Work project...');
app.switchProject(workProject.id);
console.log('   Current project now:', app.currentProject.name);

// Test valid deleteProject()
console.log('\n5. Deleting Personal project...');
app.removeProject(personalProject.id);
console.log('   Projects remaining:', app.getProjects().length);
console.log('   Project names:', app.getProjects().map(p => p.name).join(', '));

// Test invalid deleteProject()
console.log('\n6. Trying to delete Inbox...');
const inbox = app.getProjects().find(p => p.name === 'Inbox');
const result = app.removeProject(inbox.id);
console.log('   Delete result:', result);
console.log('   Inbox still exists?', app.getProjects().some(p => p.name === 'Inbox'));

console.log('\n=== PROJECT OPERATIONS COMPLETE ===');
console.log('Final state:', app.getProjects().length, 'projects');
console.log('Current project:', app.currentProject?.name);
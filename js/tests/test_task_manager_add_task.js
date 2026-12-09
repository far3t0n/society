#!/usr/bin/env node
/**
 * Task 238: Test add_task CLI command
 * Verify: creates task file + queue entry, help shows command
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PROJECT_ROOT = path.join(__dirname, '../..');
const TASK_MANAGER = path.join(PROJECT_ROOT, 'task_manager.py');
const STATE_DIR = path.join(PROJECT_ROOT, 'state');
const TASKS_DIR = path.join(PROJECT_ROOT, 'tasks');

// Create isolated test environment
const TEST_STATE_DIR = path.join(STATE_DIR, 'test_238');
const TEST_TASKS_DIR = path.join(TASKS_DIR, 'test_238');

function cleanup() {
  execSync(`rm -rf ${TEST_STATE_DIR} ${TEST_TASKS_DIR}`, { stdio: 'ignore' });
}

function run(cmd, env = {}) {
  try {
    return execSync(`SOCIETY_STATE_DIR=${TEST_STATE_DIR} SOCIETY_TASKS_DIR=${TEST_TASKS_DIR} python3 ${TASK_MANAGER} ${cmd}`, {
      encoding: 'utf8',
      env: { ...process.env, ...env }
    }).trim();
  } catch (e) {
    return e.stdout?.trim() || e.stderr?.trim() || '';
  }
}

console.log('Task 238: Testing add_task CLI command');

// Setup
cleanup();
fs.mkdirSync(TEST_STATE_DIR, { recursive: true });
fs.mkdirSync(TEST_TASKS_DIR, { recursive: true });

// Test 1: Help shows add_task
console.log('  Test 1: help shows add_task...');
const helpOutput = run('');
if (!helpOutput.includes('add_task')) {
  throw new Error('FAIL: help does not mention add_task');
}
console.log('    ✓ help shows add_task');

// Test 2: Create task with minimal args (title, desc)
console.log('  Test 2: create task with title+desc only...');
const createOutput = run('add_task "test-task" "test description"');
if (!createOutput.includes('Created task')) {
  throw new Error('FAIL: task not created: ' + createOutput);
}
console.log('    ✓ task created');

// Test 3: Verify task file exists
console.log('  Test 3: verify task file exists...');
const taskFiles = fs.readdirSync(TEST_TASKS_DIR).filter(f => f.startsWith('task_') && f.endsWith('.md'));
if (taskFiles.length === 0) {
  throw new Error('FAIL: no task file created');
}
const taskFile = path.join(TEST_TASKS_DIR, taskFiles[0]);
const taskContent = fs.readFileSync(taskFile, 'utf8');
if (!taskContent.includes('test-task')) {
  throw new Error('FAIL: task file does not contain title');
}
console.log('    ✓ task file created with correct title');

// Test 4: Verify queue entry
console.log('  Test 4: verify queue entry...');
const queueFile = path.join(TEST_STATE_DIR, 'task_queue.json');
if (!fs.existsSync(queueFile)) {
  throw new Error('FAIL: queue file not created');
}
const queue = JSON.parse(fs.readFileSync(queueFile, 'utf8'));
if (queue.queue.length === 0) {
  throw new Error('FAIL: queue is empty');
}
const queueEntry = queue.queue[0];
if (queueEntry.title !== 'test-task') {
  throw new Error('FAIL: queue entry title mismatch');
}
console.log('    ✓ queue entry created');

// Test 5: Create task with priority and steps
console.log('  Test 5: create task with priority and steps...');
const createOutput2 = run('add_task "test-task-2" "desc2" P1 "step1" "step2"');
if (!createOutput2.includes('Created task') || !createOutput2.includes('P1')) {
  throw new Error('FAIL: task with priority not created: ' + createOutput2);
}
console.log('    ✓ task created with priority');

// Test 6: Verify steps in task file
console.log('  Test 6: verify steps in task file...');
const taskFiles2 = fs.readdirSync(TEST_TASKS_DIR).filter(f => f.startsWith('task_') && f.endsWith('.md'));
if (taskFiles2.length < 2) {
  throw new Error('FAIL: second task file not created');
}
const taskFile2 = path.join(TEST_TASKS_DIR, taskFiles2[1]);
const taskContent2 = fs.readFileSync(taskFile2, 'utf8');
if (!taskContent2.includes('step1') || !taskContent2.includes('step2')) {
  throw new Error('FAIL: steps not in task file');
}
console.log('    ✓ steps present in task file');

// Test 7: Verify queue has 2 tasks
console.log('  Test 7: verify queue has 2 tasks...');
const queue2 = JSON.parse(fs.readFileSync(queueFile, 'utf8'));
if (queue2.queue.length !== 2) {
  throw new Error(`FAIL: expected 2 tasks in queue, got ${queue2.queue.length}`);
}
console.log('    ✓ queue has 2 tasks');

// Test 8: Verify multi-step with semicolon separator (task 316)
console.log('  Test 8: verify multi-step with semicolon separator...');
const createOutput3 = run('add_task "test-task-3" "desc3" P2 "stepA;stepB;stepC"');
if (!createOutput3.includes('Created task')) {
  throw new Error('FAIL: task with semicolon steps not created: ' + createOutput3);
}
const taskFiles3 = fs.readdirSync(TEST_TASKS_DIR).filter(f => f.startsWith('task_') && f.endsWith('.md'));
if (taskFiles3.length < 3) {
  throw new Error('FAIL: third task file not created');
}
const taskFile3 = path.join(TEST_TASKS_DIR, taskFiles3[2]);
const taskContent3 = fs.readFileSync(taskFile3, 'utf8');
// Verify steps are parsed correctly (not as individual chars)
if (!taskContent3.includes('1. [ ] stepA') || !taskContent3.includes('3. [ ] stepC')) {
  throw new Error('FAIL: semicolon-separated steps not parsed correctly');
}
console.log('    ✓ semicolon-separated steps parsed correctly');

// Test 9: Verify no single-char steps in task file (task 315 corruption check)
console.log('  Test 9: verify no single-char steps (task 315 corruption)...');
const stepLines = taskContent3.split('\n').filter(line => /^\d+\. \[ \] /.test(line));
if (stepLines.length === 0) {
  throw new Error('FAIL: no step lines found in task file');
}
for (const line of stepLines) {
  const stepContent = line.replace(/^\d+\. \[ \] /, '');
  if (stepContent.length <= 1) {
    throw new Error('FAIL: found single-char step: "' + line + '" (task 315 corruption)');
  }
}
console.log('    ✓ no single-char steps (no corruption)');

// Cleanup
cleanup();

console.log('PASS  8/8 tests passed (help/created/file/queue/priority/steps/2-tasks/semicolon-steps)');
process.exit(0);

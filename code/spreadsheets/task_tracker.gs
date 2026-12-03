// Task tracker V5 (Google Sheets, Apps Script). Written by Claude to Lance Young's design.
// Row 2 is the yellow input row. Filling Priority (G2) files the task; Status = Complete archives it after a confirmation.

const FIRST = 3;    // first task row
const IN_ROW = 2;   // the yellow input row


function onOpen() {
  SpreadsheetApp.getUi().createMenu('Tasks')
    .addItem('Add task', 'addTask')
    .addItem('Sort & tidy', 'tidy')
    .addToUi();
}

function addTask() {
  const sh = SpreadsheetApp.getActive().getSheetByName('Tasks');
  const v = sh.getRange(IN_ROW, 1, 1, 8).getValues();
  if (!v[0][0]) {
    SpreadsheetApp.getUi().alert('Enter a task name first.');
    return;
  }
  const row = Math.max(FIRST, sh.getLastRow() + 1);
  sh.getRange(row, 1, 1, 8).setValues(v);
  sh.getRange(IN_ROW, 1, 1, 8).clearContent();
  tidy();
}

function tidy() {
  const sh = SpreadsheetApp.getActive().getSheetByName('Tasks');
  const last = sh.getLastRow();
  if (last < FIRST) return;
  const n = last - FIRST + 1;

  sh.getRange(FIRST, 4, n, 1).clearContent();
  sh.getRange(FIRST, 1, n, 8).sort([{column: 5, ascending: true}]);

  const f = [];
  for (let i = 0; i < n; i++) {
    const r = FIRST + i;
    f.push(['=IF($E' + r + '="","",$E' + r + '-TODAY())']);
  }
  sh.getRange(FIRST, 4, n, 1).setFormulas(f);
}

function onEdit(e) {
  const sh = e.range.getSheet();
  if (sh.getName() !== 'Tasks') return;

  // Priority filled in on the input row -> add the task
  if (e.range.getA1Notation() === 'G2' && e.value) {
    addTask();
    return;
  }

  // Status set to Complete on a task row -> archive it
  if (e.range.getColumn() !== 6 || e.range.getRow() < FIRST) return;
  if (e.value !== 'Complete') return;

  const row = e.range.getRow();
  const name = sh.getRange(row, 1).getValue();
  const ui = SpreadsheetApp.getUi();
  const ok = ui.alert('Archive this task?', name, ui.ButtonSet.YES_NO);

  if (ok !== ui.Button.YES) {
    e.range.setValue(e.oldValue || 'Not Started');
    return;
  }

  const d = sh.getRange(row, 1, 1, 8).getValues()[0];
  SpreadsheetApp.getActive().getSheetByName('Archive')
    .appendRow([d[0], d[1], d[2], d[4], d[5], d[6], d[7], new Date()]);
  sh.deleteRow(row);
}

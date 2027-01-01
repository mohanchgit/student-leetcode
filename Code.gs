// Storage for the student LeetCode ID page.
// Paste into the Google Sheet: Extensions > Apps Script. See README.md.

const SHEET_NAME = 'Students';
const HEADERS = ['Submitted At', 'Student Name', 'Roll Number', 'Student Category', 'LeetCode ID'];
const CATEGORIES = ['Hosteller', 'Day Scholar'];

// Only these students can submit. After changing this list, deploy a new version (see README.md).
// Keep the list here: index.html is public on GitHub, this script is not.
const CLASS_LIST = {
  '2500032258': 'KANAMATAREDDY PURNA PRANITHA',
  '2500032259': 'THULLURU ASWITH',
  '2500032262': 'DESIREDDY ANIL KUMAR REDDY',
  '2500032264': 'PRATEEK LOHIYA',
  '2500032273': 'MOHAMMAD SALEEM',
  '2500032285': 'TATA KUSUMA LAKSHMI SOWJANYA',
  '2500032286': 'SHAIK NASREEN',
  '2500032292': 'SANNAPANENI JASWANTH NAIDU',
  '2500032304': 'THIMMIREDDYGARI THEJANANDHA REDDY',
  '2500032309': 'GANTA VIKAS',
  '2500032333': 'PALLA SHARAN TEJA',
  '2500032342': 'AKRITI MISHRA',
  '2500032347': 'SAREDDY YAMINI',
  '2500032348': 'SHAIK MOHAMMAD HUMERA BANU',
  '2500032359': 'GANTA RAKSHIT',
  '2500032360': 'MALLINA SRI HARINI',
  '2500032368': 'DANDE MANOGNA',
  '2500032383': 'GOLLA SRIJA',
  '2500032388': 'VELLANKI LAVANYA',
  '2500032389': 'BHUPATHIRAJU MURALI V VENKATASAIJAGANVARMA'
};

// The page reads the list with this.
function doGet() {
  return reply_({ ok: true, students: readStudents_(getSheet_()) });
}

// The page adds one student with this. Nothing here can edit or delete a row.
function doPost(e) {
  let student;
  try {
    student = clean_(JSON.parse(e.postData.contents));
  } catch (err) {
    return reply_({ ok: false, error: 'The form data could not be read.' });
  }
  const problem = check_(student);
  if (problem) return reply_({ ok: false, error: problem });
  student.name = CLASS_LIST[student.roll]; // save the name as it is spelled in the class list

  // One at a time, so two students submitting together cannot overwrite each other.
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) {
    return reply_({ ok: false, error: 'The page is busy. Please try again.' });
  }
  try {
    const sheet = getSheet_();
    const students = readStudents_(sheet);
    if (students.some(s => s.roll.toUpperCase() === student.roll)) {
      return reply_({
        ok: false,
        error: 'Roll number ' + student.roll + ' has already been submitted. Contact your faculty to correct it.'
      });
    }
    const range = sheet.getRange(sheet.getLastRow() + 1, 1, 1, HEADERS.length);
    range.setNumberFormats([['yyyy-mm-dd hh:mm:ss', '@', '@', '@', '@']]); // '@' keeps leading zeros
    range.setValues([[new Date(), student.name, student.roll, student.category, student.leetcode]]);
    SpreadsheetApp.flush();
    students.push(student);
    return reply_({ ok: true, students: students });
  } finally {
    lock.releaseLock();
  }
}

function clean_(d) {
  const text = v => String(v == null ? '' : v).trim().replace(/\s+/g, ' ');
  return {
    name: text(d.name),
    roll: text(d.roll).toUpperCase(),
    category: text(d.category),
    leetcode: text(d.leetcode)
  };
}

function check_(s) {
  if (!/^\p{L}[\p{L}\p{M} .'’-]{0,79}$/u.test(s.name)) return 'Enter a valid student name (letters only).';
  if (!/^[A-Z0-9][A-Z0-9\/-]{0,29}$/.test(s.roll)) return 'Enter a valid roll number (letters and digits only).';
  if (!Object.prototype.hasOwnProperty.call(CLASS_LIST, s.roll)) {
    return 'This roll number is not on the class list. Check it, or contact your faculty.';
  }
  if (!nameFits_(s.name, CLASS_LIST[s.roll])) return 'This name does not match the roll number. Enter your name as in college records.';
  if (CATEGORIES.indexOf(s.category) === -1) return 'Choose Hosteller or Day Scholar.';
  if (!/^[A-Za-z0-9_][A-Za-z0-9_-]{0,39}$/.test(s.leetcode)) return 'Enter a valid LeetCode ID (the username only).';
  return '';
}

// True if any typed word of 3 or more letters is in the listed name, so "Jaswanth" alone is enough.
function nameFits_(typed, listed) {
  const joined = listed.replace(/ /g, '');
  return typed.toUpperCase().split(/[ .]+/).some(w => w.length >= 3 && joined.includes(w));
}

function getSheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function readStudents_(sheet) {
  const rows = sheet.getLastRow() - 1;
  if (rows < 1) return [];
  return sheet.getRange(2, 1, rows, HEADERS.length).getDisplayValues()
    .filter(r => r[2])
    .map(r => ({ name: r[1], roll: r[2], category: r[3], leetcode: r[4] }));
}

function reply_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

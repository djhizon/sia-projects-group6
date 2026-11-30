/* Course-wide settings for SIA Learn. Edit this file to change the course name,
   the instructor passcode, default announcements and default module due dates.
   Instructors can also post announcements and change due dates in the app;
   those changes are stored in the browser (localStorage) and merged with these defaults. */
window.COURSE = {
  name: "System Integration and Architecture",
  code: "SIA",
  instructorPasscode: "teacher123",
  term: "1st Semester AY 2026-2027",
  announcements: [
    {
      date: "2026-11-30",
      title: "Group reporting schedule is now posted",
      body: "Each group reports on its topic in the week of its module due date (see Modules or Due dates). Bring your slides (PPT) and lead the class activity. Every student must still complete the quiz and activities for all 16 modules."
    },
    {
      date: "2026-11-23",
      title: "How to submit your work",
      body: "Answer the activities inside each module and click \"Save & mark done\". Before each due date, open My Grades and click \"Export progress for instructor (.json)\", then upload that file to our class drive folder for your section."
    },
    {
      date: "2026-11-16",
      title: "Welcome to System Integration and Architecture",
      body: "Welcome to SIA Learn! Start with Module 1 (Introduction to System Integration). A quiz score of 70% or higher counts as passing, and you may retake quizzes. Your progress is saved in the browser you use, so keep using the same device or export your progress regularly."
    }
  ],
  dueDates: {
    1: "2026-12-07",
    2: "2026-12-14",
    3: "2026-12-21",
    4: "2026-12-28",
    5: "2027-01-04",
    6: "2027-01-11",
    7: "2027-01-18",
    8: "2027-01-25",
    9: "2027-02-01",
    10: "2027-02-08",
    11: "2027-02-15",
    12: "2027-02-22",
    13: "2027-03-01",
    14: "2027-03-08",
    15: "2027-03-15",
    16: "2027-03-22"
  }
};

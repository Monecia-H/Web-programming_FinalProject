/* Old Harbour High School
   
   Sabrina Edwards #
   Aaron Elliston #
   Monecia Hamilton #2409578
   Josan Small #2501992

   Ms. Sirsha Badhika Friday 12-2pm
*/

function safeParseArray(key) {
    const raw = localStorage.getItem(key);

    if (!raw) {
        return [];
    }

    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        return [];
    }
}

// Create sample accounts when none exist.
function initializeStorage() {

    if (localStorage.getItem("schoolUsers") === null) {

        const users = [
            {
                username: "admin",
                password: "Admin123",
                role: "admin"
            },
            {
                username: "teacher",
                password: "Teacher123",
                role: "teacher"
            }
        ];

        localStorage.setItem("schoolUsers", JSON.stringify(users));
    }

    // Create an empty student list.
    if (localStorage.getItem("schoolStudents") === null) {
        localStorage.setItem("schoolStudents", JSON.stringify([]));
    }

    // Create an empty grades list.
    if (localStorage.getItem("schoolGrades") === null) {
        localStorage.setItem("schoolGrades", JSON.stringify([]));
    }

    // Create an empty payments list.
    if (localStorage.getItem("schoolPayments") === null) {
        localStorage.setItem("schoolPayments", JSON.stringify([]));
    }
}

// Get stored users.
function getUsers() {
    return safeParseArray("schoolUsers");
}

// Get stored students.
function getStudents() {
    return safeParseArray("schoolStudents");
}

// Save student information.
function saveStudents(students) {
    localStorage.setItem("schoolStudents", JSON.stringify(students));
}

// Get stored grades.
function getGrades() {
    return safeParseArray("schoolGrades");
}

// Save grades.
function saveGrades(grades) {
    localStorage.setItem("schoolGrades", JSON.stringify(grades));
}

// Get stored payments.
function getPayments() {
    return safeParseArray("schoolPayments");
}

// Save payments.
function savePayments(payments) {
    localStorage.setItem("schoolPayments", JSON.stringify(payments));
}

// Initialize browser storage.
initializeStorage();
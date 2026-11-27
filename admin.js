/*
    Group Member: Aaron Elliston
    ID#: 2409567
    Lab Class: Friday 12-2
    Administrative Interface Developer (Student 3)
*/
let editingStudentId = null;

function getStudents() {
    return JSON.parse(localStorage.getItem("portal_students")) || [];
}

function saveStudents(students) {
    localStorage.setItem("portal_students", JSON.stringify(students));
}

function loadStudentTable() {
    const tbody = document.querySelector("#student-table tbody");
    if (!tbody) return;

    tbody.innerHTML = "";
    const students = getStudents();

    students.forEach(student => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${student.id}</td>
            <td>${student.firstname} ${student.lastname}</td>
            <td>${student.cohort}</td>
            <td>${student.status}</td>
            <td>
                <button onclick="editStudent('${student.id}')">Edit</button>
                <button onclick="deleteStudent('${student.id}')">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function editStudent(id) {
    const students = getStudents();
    const student = students.find(s => s.id === id);

    if (student) {
        document.getElementById("studentID").value = student.id;
        document.getElementById("fname").value = student.firstname;
        document.getElementById("lname").value = student.lastname;
        document.getElementById("cohort").value = student.cohort;
        document.getElementById("studentID").disabled = true;

        editingStudentId = id;
        document.getElementById("submit-btn").textContent = "Update Student";
    }
}

function deleteStudent(id) {
    let students = getStudents();

    students = students.filter(student => student.id !== id);

    saveStudents(students);
    loadStudentTable();
    populateStudentDropdown();
    loadGradesTable();
    showGrades();

    console.log(`Student with ID ${id} deleted.`);
}

function getGrades() {
    return JSON.parse(localStorage.getItem("portal_grades")) || [];
}

function saveGrades(grades) {
    localStorage.setItem("portal_grades", JSON.stringify(grades));
}

function calculateLetterGrade(score) {
    if (score >= 80) return "A";
    if (score >= 70) return "B";
    if (score >= 60) return "C";
    if (score >= 50) return "D";
    return "F";
}

function populateStudentDropdown(){
    const select = document.getElementById("grade-student-select");
    if (!select) return;

    select.innerHTML = '<option value="">-- Choose a Student --</option>';

    const students = getStudents();
    students.forEach(student => {
        const option = document.createElement("option");
        option.value = student.id;
        option.textContent = `${student.firstname} ${student.lastname} (${student.id})`;
        select.appendChild(option);
    });
}

function loadGradesTable() {
    const tbody = document.querySelector("#grade-table tbody");
    if (!tbody) return;

    tbody.innerHTML = "";

    const grades = getGrades();
    const students = getStudents();

    grades.forEach((gradeItem, index) => {
        const student = students.find(s => s.id === gradeItem.studentId);
        const studentName = student ? `${student.firstname} ${student.lastname}` : "Unknown Student";

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${gradeItem.studentId}</td>
            <td>${studentName}</td>
            <td>${gradeItem.subject}</td>
            <td>${gradeItem.score}</td>
            <td>${gradeItem.letterGrade}</td>
            <td><button onclick="deleteGrade(${index})">Delete</button></td>
        `;
        tbody.appendChild(tr);
    });
}

function deleteGrade(index){
    let grades = getGrades();
    grades.splice(index, 1);
    saveGrades(grades);
    loadGradesTable();
    showGrades();

    console.log(`Grade record index ${index} deleted`);
}

// Filter saved grades by subject, update metrics cards, and render the filtered summary table
function showGrades(){
    const filterSelect = document.getElementById("subjectFilter");
    const tableBody = document.getElementById("gradeTableBody");
    const countBox = document.getElementById("recordCount");
    const avgBox = document.getElementById("averageScore");
    const passBox = document.getElementById("passCount");

    if (!tableBody || !countBox || !avgBox || !passBox) {
        return;
    }

    const selectedSubject = filterSelect ? filterSelect.value : "All";
    const allGrades = getGrades();
    const students = getStudents();

    const filtered = allGrades.filter(item =>
        selectedSubject === "All" || item.subject === selectedSubject
    );

    let totalScore = 0;
    let passes = 0;
    let rowsHtml = "";

    filtered.forEach(item => {
        const student = students.find(s => s.id === item.studentId);
        const studentName = student ? `${student.firstname} ${student.lastname}` : `Unknown (${item.studentId})`;
        const score = Number(item.score) || 0;
        const letter = item.letterGrade || calculateLetterGrade(score);
        const isPass = score >= 50;

        totalScore += score;
        if (isPass) {
            passes += 1;
        }

        const statusLabel = isPass ? "Pass" : "Fail";

        rowsHtml += `
            <tr>
                <td>${studentName}</td>
                <td>${item.subject}</td>
                <td>${score}%</td>
                <td><strong>${letter}</strong></td>
                <td>${statusLabel}</td>
            </tr>
        `;
    });

    if (filtered.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5">No grade records found for this filter.</td></tr>';
        avgBox.textContent = "0.0%";
    } else {
        tableBody.innerHTML = rowsHtml;
        const average = totalScore / filtered.length;
        avgBox.textContent = `${average.toFixed(1)}%`;
    }

    countBox.textContent = filtered.length;
    passBox.textContent = passes;
}

function applyRoleView(user){
    if (!user) return;

    const registrySection = document.getElementById("student-registry-section");
    const matrixSection = document.getElementById("academic-matrix-section");
    const metricsSection = document.getElementById("instructor-workflow-section");

    if (user.role === "teacher") {
        if (registrySection) registrySection.style.display = "none";
        if (matrixSection) matrixSection.style.display = "";
        if (metricsSection) metricsSection.style.display = "";
    } else {
        if (registrySection) registrySection.style.display = "";
        if (matrixSection) matrixSection.style.display = "";
        if (metricsSection) metricsSection.style.display = "";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    console.log("Admin JS is loaded and ready!");

    const currentUser = typeof requireRole === "function"
        ? requireRole(["admin", "teacher"])
        : { username: "local-dev", role: "admin" };

    if (!currentUser) {
        return;
    }

    applyRoleView(currentUser);
    loadStudentTable();
    populateStudentDropdown();
    loadGradesTable();
    showGrades();

    const studentForm = document.getElementById("student-form");
    if (studentForm) {
        studentForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const id = document.getElementById("studentID").value.trim();
            const firstname = document.getElementById("fname").value.trim();
            const lastname = document.getElementById("lname").value.trim();
            const cohort = document.getElementById("cohort").value;

            let students = getStudents();

            if (editingStudentId) {
                const index = students.findIndex(s => s.id === editingStudentId);
                if (index !== -1) {
                    students[index].firstname = firstname;
                    students[index].lastname = lastname;
                    students[index].cohort = cohort;
                }
                editingStudentId = null;
                document.getElementById("studentID").disabled = false;
                document.getElementById("submit-btn").textContent = "Add Student";
            } else {
                const newStudent = {
                    id: id,
                    firstname: firstname,
                    lastname: lastname,
                    cohort: cohort,
                    status: "Active"
                };

                students.push(newStudent);
            }

            saveStudents(students);
            loadStudentTable();
            populateStudentDropdown();
            loadGradesTable();
            showGrades();
            studentForm.reset();
            console.log("Student saved successfully!", students);
        });
    }

    const gradeForm = document.getElementById("grade-form");
    if (gradeForm) {
        gradeForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const studentId = document.getElementById("grade-student-select").value;
            const subject = document.getElementById("subject-select").value;
            const score = parseInt(document.getElementById("grade-score").value, 10);
            const letterGrade = calculateLetterGrade(score);

            let grades = getGrades();

            const newGradeRecord = {
                studentId,
                subject,
                score,
                letterGrade
            };
            grades.push(newGradeRecord);
            saveGrades(grades);
            loadGradesTable();
            showGrades();
            gradeForm.reset();
            console.log("Grade saved successfully!", grades);
        });
    }
});
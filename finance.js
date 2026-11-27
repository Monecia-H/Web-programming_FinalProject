/* Old Harbour High School
   
   Sabrina Edwards #
   Aaron Elliston #
   Monecia Hamilton #2409578
   Josan Small #2501992

   Ms. Sirsha Badhika Friday 12-2pm
*/

const paymentForm = document.getElementById("payment-form");
const financeStudent = document.getElementById("finance-student");
const tuitionAmount = document.getElementById("tuition-amount");
const paymentAmount = document.getElementById("payment-amount");
const paymentDate = document.getElementById("payment-date");
const paymentMessage = document.getElementById("payment-message");

const financeList = document.getElementById("finance-list");
const financeSearch = document.getElementById("finance-search");

const totalTuition = document.getElementById("total-tuition");
const totalPayments = document.getElementById("total-payments");
const totalBalance = document.getElementById("total-balance");

const printReport = document.getElementById("print-report");

function parseStoredArray(raw) {
    if (!raw) {
        return [];
    }
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
        return [];
    }
}

function getStudentFullName(student) {
    if (!student) {
        return "";
    }
    if (student.name && String(student.name).trim() !== "") {
        return String(student.name).trim();
    }
    const full = `${student.firstname || ""} ${student.lastname || ""}`.trim();
    return full || String(student.id || "");
}

// Get students from localStorage (supports both portal_students and schoolStudents).
function getStudents() {
    const portalStudents = parseStoredArray(localStorage.getItem("portal_students"));
    if (portalStudents.length > 0) {
        return portalStudents;
    }
    return parseStoredArray(localStorage.getItem("schoolStudents"));
}

// Get financial records from localStorage.
function getPayments() {
    return parseStoredArray(localStorage.getItem("schoolPayments"));
}

// Save financial records.
function savePayments(payments) {
    localStorage.setItem("schoolPayments", JSON.stringify(payments));
}

// Display students in the dropdown.
function loadStudents() {
    if (!financeStudent) {
        return;
    }

    const students = getStudents();
    financeStudent.innerHTML = '<option value="">-- Select Student --</option>';

    for (let i = 0; i < students.length; i++) {
        const option = document.createElement("option");
        option.value = students[i].id;
        option.textContent = `${getStudentFullName(students[i])} (${students[i].id})`;
        financeStudent.appendChild(option);
    }
}

// Format money in Jamaican dollars.
function formatMoney(amount) {
    return "J$" + Number(amount).toLocaleString("en-JM", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Record a student payment.
if (paymentForm) {
    paymentForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const studentId = financeStudent ? financeStudent.value : "";
        const tuition = Number(tuitionAmount ? tuitionAmount.value : NaN);
        const payment = Number(paymentAmount ? paymentAmount.value : NaN);
        const date = paymentDate ? paymentDate.value : "";

        const students = getStudents();
        const payments = getPayments();

        let studentName = "";

        // Find the selected student.
        for (let i = 0; i < students.length; i++) {
            if (String(students[i].id) === String(studentId)) {
                studentName = getStudentFullName(students[i]);
                break;
            }
        }

        // Validate the form.
        if (
            studentId === "" ||
            studentName === "" ||
            date === "" ||
            !Number.isFinite(tuition) ||
            !Number.isFinite(payment) ||
            tuition <= 0 ||
            payment <= 0
        ) {
            if (paymentMessage) {
                paymentMessage.textContent = "Please enter valid payment information.";
                paymentMessage.style.color = "red";
            }
            return;
        }

        // Find an existing financial record.
        let recordIndex = -1;

        for (let i = 0; i < payments.length; i++) {
            if (String(payments[i].studentId) === String(studentId)) {
                recordIndex = i;
                break;
            }
        }

        let amountPaid = payment;

        // Add new payment to previous payments.
        if (recordIndex !== -1) {
            amountPaid = Number(payments[recordIndex].amountPaid) + payment;
        }

        // Prevent overpayment.
        if (amountPaid > tuition) {
            if (paymentMessage) {
                paymentMessage.textContent = "Payment exceeds the tuition amount.";
                paymentMessage.style.color = "red";
            }
            return;
        }

        // Calculate the balance.
        const balance = tuition - amountPaid;

        let status = "Outstanding";
        if (balance === 0) {
            status = "Paid";
        } else if (amountPaid > 0) {
            status = "Pending";
        }

        const record = {
            studentId: studentId,
            studentName: studentName,
            tuition: tuition,
            amountPaid: amountPaid,
            balance: balance,
            status: status,
            date: date
        };

        if (recordIndex === -1) {
            payments.push(record);
        } else {
            payments[recordIndex] = record;
        }

        savePayments(payments);

        if (paymentMessage) {
            paymentMessage.textContent = "Payment saved successfully.";
            paymentMessage.style.color = "green";
        }

        paymentForm.reset();
        displayPayments();
    });
}

// Display financial records.
function displayPayments() {
    if (!financeList) {
        return;
    }

    const payments = getPayments();
    const search = financeSearch ? financeSearch.value.trim().toLowerCase() : "";

    financeList.innerHTML = "";

    let tuitionTotal = 0;
    let paymentsTotal = 0;
    let balanceTotal = 0;

    for (let i = 0; i < payments.length; i++) {
        const record = payments[i];

        tuitionTotal += Number(record.tuition) || 0;
        paymentsTotal += Number(record.amountPaid) || 0;
        balanceTotal += Number(record.balance) || 0;

        const name = String(record.studentName || "").toLowerCase();
        const id = String(record.studentId || "").toLowerCase();

        if (name.includes(search) || id.includes(search)) {
            const row = document.createElement("tr");

            const values = [
                record.studentId,
                record.studentName,
                formatMoney(record.tuition),
                formatMoney(record.amountPaid),
                formatMoney(record.balance),
                record.status
            ];

            for (let j = 0; j < values.length; j++) {
                const cell = document.createElement("td");
                cell.textContent = values[j];
                row.appendChild(cell);
            }

            financeList.appendChild(row);
        }
    }

    if (totalTuition) {
        totalTuition.textContent = formatMoney(tuitionTotal);
    }
    if (totalPayments) {
        totalPayments.textContent = formatMoney(paymentsTotal);
    }
    if (totalBalance) {
        totalBalance.textContent = formatMoney(balanceTotal);
    }
}

if (financeSearch) {
    financeSearch.addEventListener("input", function() {
        displayPayments();
    });
}

if (printReport) {
    printReport.addEventListener("click", function() {
        window.print();
    });
}

document.addEventListener("DOMContentLoaded", function() {
    if (typeof checkAccess === "function") {
        if (!checkAccess("admin")) {
            return;
        }
    } else if (sessionStorage.getItem("userRole") !== "admin") {
        window.location.replace("login.html");
        return;
    }

    loadStudents();
    displayPayments();
});
// script.js - Main JavaScript file for FindMyUni
// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Normalizes subject names to ensure consistent formatting
 * Converts various subject name variations to standard names
 */
function normalizeSubjectName(subjectName) {
  if (!subjectName) return subjectName;
  const lowerSubject = subjectName.toLowerCase();

  if (lowerSubject.includes("english")) return "English";
  if (lowerSubject.includes("afrikaans")) return "Afrikaans";
  if (
    lowerSubject.includes("mathematical literacy") ||
    lowerSubject.includes("maths literacy")
  )
    return "Mathematical Literacy";
  if (lowerSubject.includes("technical mathematics"))
    return "Technical Mathematics";
  if (lowerSubject.includes("mathematics")) return "Mathematics";
  if (lowerSubject.includes("life orientation") || lowerSubject === "lo")
    return "Life Orientation";
  return subjectName;
}

/**
 * Escapes XML special characters to prevent injection attacks
 */
function escapeXml(unsafe) {
  if (!unsafe) return "";
  return unsafe.replace(/[<>&'"]/g, function (c) {
    switch (c) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case "'":
        return "&apos;";
      case '"':
        return "&quot;";
      default:
        return c;
    }
  });
}

/**
 * Extracts text content from XML elements safely
 */
function getXmlText(xmlElement, tagName) {
  try {
    const elements = xmlElement.getElementsByTagName(tagName);
    return elements.length > 0 ? elements[0].textContent : "";
  } catch (error) {
    console.error(`Error parsing ${tagName}:`, error);
    return "";
  }
}

// ============================================================================
// CUSTOM ALERT SYSTEM
// ============================================================================

/**
 * Initializes the custom alert system
 * Creates notification container if it doesn't exist
 */
function setupCustomAlerts() {
  let notificationContainer = document.getElementById("notification-container");
  if (!notificationContainer) {
    notificationContainer = document.createElement("div");
    notificationContainer.id = "notification-container";
    document.body.appendChild(notificationContainer);
  }
}

/**
 * Shows a custom alert notification
 * @param {string} title - Alert title
 * @param {string} message - Alert message
 * @param {string} type - Alert type: 'info', 'success', 'error', 'warning'
 * @param {number} duration - How long to show the alert in milliseconds (0 = never auto-close)
 */
function showAlert(title, message, type = "info", duration = 5000) {
  setupCustomAlerts();

  const container = document.getElementById("notification-container");
  const alert = document.createElement("div");
  alert.className = `custom-alert ${type}`;

  // Get appropriate icon based on alert type
  let iconSvg = "";
  switch (type) {
    case "success":
      iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none">
<path d="M20 6L9 17L4 12" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
      break;
    case "error":
      iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none">
<circle cx="12" cy="12" r="10" stroke="#ef4444" stroke-width="2"/>
<path d="M15 9L9 15M9 9L15 15" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>
</svg>`;
      break;
    case "warning":
      iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none">
<path d="M12 9V12M12 15H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
</svg>`;
      break;
    default:
      iconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none">
<circle cx="12" cy="12" r="10" stroke="#3b82f6" stroke-width="2"/>
<path d="M12 16V12M12 8H12.01" stroke="#3b82f6" stroke-width="2" stroke-linecap="round"/>
</svg>`;
  }

  alert.innerHTML = `
<div class="alert-icon">${iconSvg}</div>
<div class="alert-content">
<div class="alert-title">${title}</div>
<div class="alert-message">${message}</div>
</div>
<button class="alert-close" onclick="this.parentElement.remove()">
<svg width="16" height="16" viewBox="0 0 24 24" fill="none">
<path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
</svg>
</button>
`;

  container.appendChild(alert);

  // Animate in after a short delay
  setTimeout(() => alert.classList.add("show"), 0);

  // Auto remove after duration if specified
  if (duration > 0) {
    setTimeout(() => {
      if (alert.parentElement) {
        alert.remove();
      }
    }, duration);
  }

  return alert;
}

// ============================================================================
// FORM HANDLERS
// ============================================================================

/**
 * Handles marks form submission with custom alerts
 * Sends subject data to WCF service and processes results
 */
function setupMarksFormWithAlerts() {
  const marksForm = document.getElementById("marksForm");
  if (marksForm) {
    marksForm.addEventListener("submit", function (e) {
      e.preventDefault();
      console.log("Form submitted - processing marks...");

      // Show loading notification
      const loadingAlert = showAlert(
        "Finding Your Courses",
        "Searching through university programs that match your marks...",
        "info",
        0 // Don't auto-close
      );

      const formData = new FormData(this);
      const subjects = [];

      // Define subject pairs for form data extraction
      const subjectPairs = {
        "home-language": "home-language-mark",
        "first-additional": "first-additional-mark",
        mathematics: "mathematics-mark",
        "subject-1": "subject-1-mark",
        "subject-2": "subject-2-mark",
        "subject-3": "subject-3-mark",
        "life-orientation": "life-orientation-mark",
      };

      // Extract and normalize all subject data
      Object.keys(subjectPairs).forEach((subjectKey) => {
        let subjectName = formData.get(subjectKey);
        const level = parseInt(formData.get(subjectPairs[subjectKey]));

        if (subjectName && !isNaN(level)) {
          subjectName = normalizeSubjectName(subjectName);
          subjects.push({
            name: subjectName,
            level: level,
          });
        }
      });

      console.log("Subjects to send:", subjects);

      // Ensure we have exactly 7 subjects for the SOAP request
      while (subjects.length < 7) {
        subjects.push({ name: "", level: 0 });
      }

      // Create SOAP request XML
      const soapBody = `<?xml version="1.0" encoding="utf-8"?>
<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/">
<s:Body>
<GetQualifyingCourses xmlns="http://tempuri.org/">
<subject1>${escapeXml(subjects[0].name)}</subject1>
<level1>${subjects[0].level}</level1>
<subject2>${escapeXml(subjects[1].name)}</subject2>
<level2>${subjects[1].level}</level2>
<subject3>${escapeXml(subjects[2].name)}</subject3>
<level3>${subjects[2].level}</level3>
<subject4>${escapeXml(subjects[3].name)}</subject4>
<level4>${subjects[3].level}</level4>
<subject5>${escapeXml(subjects[4].name)}</subject5>
<level5>${subjects[4].level}</level5>
<subject6>${escapeXml(subjects[5].name)}</subject6>
<level6>${subjects[5].level}</level6>
<subject7>${escapeXml(subjects[6].name)}</subject7>
<level7>${subjects[6].level}</level7>
</GetQualifyingCourses>
</s:Body>
</s:Envelope>`;

      // Update button to show loading state
      const submitBtn = marksForm.querySelector(".submit-btn");
      const originalText = submitBtn.textContent;
      submitBtn.textContent = "Finding Courses...";
      submitBtn.disabled = true;

      // Send request to WCF service
      fetch("http://localhost:59877/Service1.svc", {
        method: "POST",
        headers: {
          "Content-Type": "text/xml; charset=utf-8",
          SOAPAction: "http://tempuri.org/IService1/GetQualifyingCourses",
        },
        body: soapBody,
      })
        .then((response) => response.text())
        .then((xmlResponse) => {
          console.log("Raw XML Response:", xmlResponse);

          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(xmlResponse, "text/xml");

          // Check for SOAP faults first
          const fault = xmlDoc.getElementsByTagName("faultstring");
          if (fault.length > 0) {
            console.error("SOAP Fault:", fault[0].textContent);
            loadingAlert.remove();
            showAlert("Server Error", fault[0].textContent, "error", 5000);
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            return;
          }

          // Parse successful response
          const courses = xmlDoc.getElementsByTagName("a:CourseDto");
          const matchedCourses = [];

          console.log(`Found ${courses.length} courses in XML response`);

          // Extract course data from XML
          for (let i = 0; i < courses.length; i++) {
            const course = courses[i];
            const courseData = {
              Id: getXmlText(course, "a:Id") || "",
              Name: getXmlText(course, "a:Name") || "",
              Duration: getXmlText(course, "a:Duration") || "",
              MinAPS: getXmlText(course, "a:MinAPS") || "",
              Careers: getXmlText(course, "a:Careers") || "",
              UniversityName: getXmlText(course, "a:UniversityName") || "",
              WebsiteURL: getXmlText(course, "a:WebsiteURL") || "",
              ProspectusURL: getXmlText(course, "a:ProspectusURL") || "",
            };
            console.log(`Parsed course ${i + 1}:`, courseData);
            matchedCourses.push(courseData);
          }

          if (matchedCourses.length > 0) {
            console.log(`Successfully parsed ${matchedCourses.length} courses`);
            //loadingAlert.remove();

            // Show success notification
            //showAlert("Courses Found!",`We found ${matchedCourses.length} programs matching your marks. Redirecting to results...`,"success",3000);

            // Build URL with course data

            //const urlParams = new URLSearchParams();
            //urlParams.append("courses", JSON.stringify(matchedCourses));
            //window.location.href = "results.html";

            //code commented out to use session storage instead of URL parameters

            sessionStorage.setItem(
              "matchedCourses",
              JSON.stringify(matchedCourses)
            );
            window.location.href = "results.html";

            // Include original form data for reference
            // Object.keys(subjectPairs).forEach((subjectKey) => {
            //   const subjectName = formData.get(subjectKey);
            //   const level = formData.get(subjectPairs[subjectKey]);
            //   if (subjectName && level) {
            //     urlParams.append(subjectKey, subjectName);
            //     urlParams.append(subjectPairs[subjectKey], level);
            //   }
            // });

            // Redirect to results page after showing success message
            setTimeout(() => {
              window.location.href = "results.html";
            }, 1500);
          } else {
            console.log("No courses parsed from XML response");
            loadingAlert.remove();
            showAlert(
              "No Courses Found",
              "No courses found matching your marks. Try different subjects or levels.",
              "warning",
              5000
            );
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
          }
        })
        .catch((error) => {
          console.error("Fetch error:", error);
          loadingAlert.remove();
          showAlert(
            "Connection Error",
            "Could not connect to the server. Make sure your WCF service is running.",
            "error",
            5000
          );
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
        });
    });
  }
}

/**
 * Handles login form submission with custom alerts
 */
function setupLoginForm() {
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;

      // Show loading alert
      const loadingAlert = showAlert(
        "Signing In",
        "Please wait while we authenticate your account...",
        "info",
        0
      );

      const soapBody = `
<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/">
<s:Body>
<Login xmlns="http://tempuri.org/">
<Email>${email}</Email>
<Password>${password}</Password>
</Login>
</s:Body>
</s:Envelope>`;

      fetch("http://localhost:59877/Service1.svc", {
        method: "POST",
        headers: {
          "Content-Type": "text/xml; charset=utf-8",
          SOAPAction: "http://tempuri.org/IService1/Login",
        },
        body: soapBody,
      })
        .then((res) => res.text())
        .then((xml) => {
          loadingAlert.remove();

          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(xml, "text/xml");
          const result =
            xmlDoc.getElementsByTagName("LoginResult")[0].textContent;

          const userId = parseInt(result);
          if (userId > 0) {
            showAlert(
              "Success",
              "Login successful! Redirecting...",
              "success",
              3000
            );

            setTimeout(() => {
              window.location.href = "index.html";
            }, 1500);
          } else {
            showAlert(
              "Login Failed",
              "Invalid email or password.",
              "error",
              5000
            );
          }
        })
        .catch((err) => {
          loadingAlert.remove();
          console.error("Login error:", err);
          showAlert(
            "Connection Error",
            "Could not connect to the server.",
            "error",
            5000
          );
        });
    });
  }
}

/**
 * Handles registration form submission with custom alerts
 */
function setupRegisterForm() {
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("given-name").value.trim();
      const surname = document.getElementById("family-name").value.trim();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;
      const confirmPassword = document.getElementById("confirmPassword").value;

      // Validate password match
      if (password !== confirmPassword) {
        showAlert(
          "Password Mismatch",
          "Passwords do not match. Please try again.",
          "error",
          5000
        );
        return;
      }

      // Show loading alert
      const loadingAlert = showAlert(
        "Creating Account",
        "Please wait while we create your account...",
        "info",
        0
      );

      const soapBody = `
<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/">
<s:Body>
<RegisterUser xmlns="http://tempuri.org/">
<Name>${name}</Name>
<Surname>${surname}</Surname>
<Email>${email}</Email>
<Password>${password}</Password>
</RegisterUser>
</s:Body>
</s:Envelope>`;

      fetch("http://localhost:59877/Service1.svc", {
        method: "POST",
        headers: {
          "Content-Type": "text/xml; charset=utf-8",
          SOAPAction: "http://tempuri.org/IService1/RegisterUser",
        },
        body: soapBody,
      })
        .then((res) => res.text())
        .then((xml) => {
          loadingAlert.remove();

          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(xml, "text/xml");
          const result =
            xmlDoc.getElementsByTagName("RegisterUserResult")[0].textContent;

          switch (result) {
            case "0":
              showAlert(
                "Success",
                "Account created successfully! Redirecting to login...",
                "success",
                3000
              );
              setTimeout(() => {
                window.location.href = "login.html";
              }, 1500);
              break;
            case "1":
              showAlert(
                "Account Exists",
                "An account with this email already exists.",
                "error",
                5000
              );
              break;
            case "-1":
              showAlert(
                "Server Error",
                "Internal error. Please try again later.",
                "error",
                5000
              );
              break;
            default:
              showAlert(
                "Unexpected Error",
                "Unexpected response from server.",
                "error",
                5000
              );
          }
        })
        .catch((err) => {
          loadingAlert.remove();
          console.error("Registration error:", err);
          showAlert(
            "Connection Error",
            "Could not connect to the server.",
            "error",
            5000
          );
        });
    });
  }
}

// ============================================================================
// RESULTS PAGE FUNCTIONALITY
// ============================================================================

// Global variables for results page state
let allMatchingCourses = [];
let filteredCourses = [];
let currentPage = 1;
const coursesPerPage = 9;

/**
 * Shows course information in modal
 */
function showCourseInfo(course) {
  const modalTitle = document.getElementById("modalTitle");
  const modalUniversity = document.getElementById("modalUniversity");
  const modalBody = document.getElementById("modalBody");
  const modalVisitBtn = document.getElementById("modalVisitBtn");
  const modalProspectusBtn = document.getElementById("modalProspectusBtn");

  if (!modalTitle || !modalUniversity || !modalBody) return;

  modalTitle.textContent = course.Name;
  modalUniversity.innerHTML = `
<svg width="16" height="16" viewBox="0 0 24 24" fill="none">
<path d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 7.61305 3.94821 5.32387 5.63604 3.63604C7.32387 1.94821 9.61305 1 12 1C14.3869 1 16.6761 1.94821 18.364 3.63604C20.0518 5.32387 21 7.61305 21 10Z" stroke="currentColor" stroke-width="2"/>
<path d="M12 13C13.6569 13 15 11.6569 15 10C15 8.34315 13.6569 7 12 7C10.3431 7 9 8.34315 9 10C9 11.6569 10.3431 13 12 13Z" stroke="currentColor" stroke-width="2"/>
</svg>
${course.UniversityName}
`;

  let bodyHTML = `
<div class="modal-section">
<div class="modal-section-title">Course Details</div>
<div class="modal-section-content">
<div style="display: flex; gap: 1rem; margin-bottom: 1rem;">
<div class="aps-badge">${course.MinAPS} APS</div>
<div class="duration-badge">
<svg width="14" height="14" viewBox="0 0 24 24" fill="none">
<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
<path d="M12 6V12L16 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
</svg>
${course.Duration}
</div>
</div>
<p><strong>Career Prospects:</strong> ${course.Careers}</p>
</div>
</div>

<div class="modal-section">
<div class="modal-section-title">Admission Requirements</div>
<div class="modal-section-content">
<p style="margin-bottom: 1rem;"><strong>Minimum APS Required:</strong> ${course.MinAPS}</p>
<p style="font-size: 0.875rem; color: var(--gray); margin-bottom: 1rem;">
Your APS is calculated from your best 6 subjects (excluding Life Orientation)
</p>
</div>
</div>
`;

  modalBody.innerHTML = bodyHTML;

  modalVisitBtn.setAttribute("target", "_blank");
  modalProspectusBtn.setAttribute("target", "_blank");

  modalVisitBtn.setAttribute("rel", "noopener noreferrer");
  modalProspectusBtn.setAttribute("rel", "noopener noreferrer");

  // Set up university website and prospectus links
  modalVisitBtn.href = course.WebsiteURL || "#";
  modalVisitBtn.textContent = "Visit University Website";
  modalProspectusBtn.href = course.ProspectusURL || "#";
  modalProspectusBtn.textContent = "View Prospectus";

  // Show/hide buttons based on URL availability
  modalVisitBtn.style.display = course.WebsiteURL ? "inline-flex" : "none";
  modalProspectusBtn.style.display = course.ProspectusURL
    ? "inline-flex"
    : "none";

  document.getElementById("courseModal").classList.add("active");
}

/**
 * Closes the course information modal
 */
function closeModal() {
  document.getElementById("courseModal").classList.remove("active");
}

/**
 * Applies filters to course list based on user selection
 */
function applyFilters() {
  const universityFilter =
    document.getElementById("filterUniversity")?.value || "";
  const apsFilter = document.getElementById("filterAPS")?.value || "";
  const durationFilter = document.getElementById("filterDuration")?.value || "";
  const sortBy = document.getElementById("sortBy")?.value || "aps-asc";

  filteredCourses = allMatchingCourses.filter((course) => {
    // University filter
    if (universityFilter && course.UniversityName !== universityFilter)
      return false;

    // APS filter
    if (apsFilter) {
      const minAPS = parseInt(course.MinAPS);
      if (apsFilter === "20-29" && (minAPS < 20 || minAPS > 29)) return false;
      if (apsFilter === "30-35" && (minAPS < 30 || minAPS > 35)) return false;
      if (apsFilter === "36-40" && (minAPS < 36 || minAPS > 40)) return false;
      if (apsFilter === "41+" && minAPS < 41) return false;
    }

    // Duration filter
    if (durationFilter) {
      const years = parseInt(course.Duration);
      if (durationFilter === "3" && years !== 3) return false;
      if (durationFilter === "4" && years !== 4) return false;
      if (durationFilter === "5" && years < 5) return false;
    }

    return true;
  });

  // Sort courses based on selected criteria
  filteredCourses.sort((a, b) => {
    const aAPS = parseInt(a.MinAPS);
    const bAPS = parseInt(b.MinAPS);

    switch (sortBy) {
      case "aps-asc":
        return aAPS - bAPS;
      case "aps-desc":
        return bAPS - aAPS;
      case "name-asc":
        return a.Name.localeCompare(b.Name);
      case "name-desc":
        return b.Name.localeCompare(a.Name);
      case "university-asc":
        return a.UniversityName.localeCompare(b.UniversityName);
      case "duration-asc":
        return parseInt(a.Duration) - parseInt(b.Duration);
      default:
        return 0;
    }
  });

  currentPage = 1;
  renderCourses();
}

/**
 * Renders courses to the grid based on current page and filters
 */
function renderCourses() {
  const coursesGrid = document.getElementById("coursesGrid");
  if (!coursesGrid) return;

  const startIndex = (currentPage - 1) * coursesPerPage;
  const endIndex = startIndex + coursesPerPage;
  const coursesToShow = filteredCourses.slice(startIndex, endIndex);

  let html = "";
  coursesToShow.forEach((course) => {
    const badgeClass =
      course.MinAPS >= 40 ? "green" : course.MinAPS >= 35 ? "blue" : "";

    html += `
    <div class="course-card" onclick="showCourseInfo(allMatchingCourses[${allMatchingCourses.indexOf(
      course
    )}])">
      <h3 class="course-name">${course.Name}</h3>
      <p class="course-university">${course.UniversityName}</p>
      <div class="course-meta">
      <span class="aps-badge ${badgeClass}">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      APS: ${course.MinAPS}
      </span>
      <span class="duration-badge">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
      <path d="M12 6V12L16 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
      ${course.Duration}
      </span>
      </div>
      <div class="key-subjects">
      <div class="key-subjects-label">Duration:</div>
      <div class="key-subjects-list">${course.Duration} program</div>
      </div>
      <button class="course-info-btn">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
      <path d="M12 16V12M12 8H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
      Course Information
      </button>
      </div>
`;
  });

  coursesGrid.innerHTML = html;
  renderPagination();
}

/**
 * Renders pagination controls
 */
function renderPagination() {
  const pagination = document.getElementById("pagination");
  if (!pagination) return;

  const totalPages = Math.ceil(filteredCourses.length / coursesPerPage);

  if (totalPages <= 1) {
    pagination.style.display = "none";
    return;
  }

  pagination.style.display = "flex";

  let html = `
    <button class="pagination-btn" onclick="changePage(${currentPage - 1})" ${
    currentPage === 1 ? "disabled" : ""
  }>
    Previous
    </button>
`;

  // Show up to 5 page buttons
  for (let i = 1; i <= Math.min(totalPages, 5); i++) {
    html += `
    <button class="pagination-btn ${
      i === currentPage ? "active" : ""
    }" onclick="changePage(${i})">
${i}
    </button>
`;
  }

  // Add ellipsis if there are more pages
  if (totalPages > 5) {
    html += `<span class="pagination-info">...</span>`;
  }

  html += `
<button class="pagination-btn" onclick="changePage(${currentPage + 1})" ${
    currentPage === totalPages ? "disabled" : ""
  }>
Next
</button>
`;

  pagination.innerHTML = html;
}

/**
 * Changes the current page and re-renders courses
 */
function changePage(page) {
  const totalPages = Math.ceil(filteredCourses.length / coursesPerPage);
  if (page < 1 || page > totalPages) return;

  currentPage = page;
  renderCourses();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/**
 * Loads results from sessionStorage and initializes the results page
 */

function loadResultsFromSession() {
  const storedCourses = sessionStorage.getItem("matchedCourses");
  if (!storedCourses) {
    showEmptyState();
    return;
  }

  try {
    allMatchingCourses = JSON.parse(storedCourses);
    if (!Array.isArray(allMatchingCourses) || allMatchingCourses.length === 0) {
      throw new Error("No courses found");
    }

    // updateResultsCount(allMatchingCourses.length);
    const resultsCount = document.getElementById("resultsCount");
    if (resultsCount) {
      resultsCount.textContent = `Qualifying Courses (${allMatchingCourses.length})`;
    }

    const universitySelect = document.getElementById("filterUniversity");
    if (universitySelect) {
      const uniqueUniversities = [
        ...new Set(allMatchingCourses.map((c) => c.UniversityName)),
      ];
      uniqueUniversities.forEach((uniName) => {
        const option = document.createElement("option");
        option.value = uniName;
        option.textContent = uniName;
        universitySelect.appendChild(option);
      });
    }

    filteredCourses = [...allMatchingCourses];
    document.getElementById("controlsSection").style.display = "block";
    renderCourses();
    sessionStorage.removeItem("matchedCourses");
  } catch (error) {
    console.error("Error loading course data:", error);
    const coursesGrid = document.getElementById("coursesGrid");
    if (coursesGrid) {
      coursesGrid.innerHTML = `
      <div class="no-results" style="grid-column: 1 / -1;">
      <h2 class="no-results-title">Error Loading Results</h2>
      <p class="no-results-text">
      There was an error processing your course results. Please try again.
      </p>
      <a href="index.html" class="btn btn-primary" onclick="event.preventDefault(); if (window.history.length > 1) { window.history.back(); } else { window.location.href = 'index.html'; }"
      >Try Again</a>
      </div>
      `;
    }
  }
}

/**
 * Initializes results page functionality
 */
function setupResultsPage() {
  // Only run on results page
  if (!window.location.pathname.includes("results.html")) return;

  // loadResultsFromURL();
  loadResultsFromSession();

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeModal();
    }
  });

  // Set up modal close event
  const courseModal = document.getElementById("courseModal");
  if (courseModal) {
    courseModal.addEventListener("click", function (e) {
      if (e.target === this) {
        closeModal();
      }
    });
  }
}

// ============================================================================
// ANIMATIONS AND UI EFFECTS
// ============================================================================

/**
 * Creates shooting star animation elements
 */
function createShootingStar() {
  const star = document.createElement("div");
  star.className = "shooting-star";
  star.style.top = Math.random() * 50 + "%";
  star.style.left = Math.random() * 100 + "%";
  star.style.animationDelay = Math.random() * 3 + "s";
  star.style.animationDuration = Math.random() * 2 + 2 + "s";
  document.body.appendChild(star);
  setTimeout(() => star.remove(), 5000);
}

/**
 * Typewriter effect for hero section
 * To change typing speed: modify the 120ms delay in the setTimeout call
 * To change cursor blink speed: modify the animation duration in CSS (1s in blink-caret keyframes)
 */
function initTypewriter() {
  const text = "Your Path to University.";
  const typeTarget = document.getElementById("typewriter");
  const cursor = document.querySelector(".cursor");
  let i = 0;

  function type() {
    if (typeTarget && i < text.length) {
      typeTarget.textContent += text.charAt(i);
      i++;
      // Change this value (120) to adjust typing speed - lower = faster, higher = slower
      setTimeout(type, 120);
    } else {
      cursor?.classList.add("blink");
    }
  }

  // Start typing effect
  type();
}

/**
 * Updates the "How It Works" section animations based on scroll position
 */
function updateStepsAnimation() {
  const steps = document.querySelectorAll(".step");
  const progressLine = document.getElementById("progressLine");
  const stepsContainer = document.querySelector(".steps-container");

  if (!stepsContainer || !progressLine) return;

  const containerTop = stepsContainer.offsetTop;
  const containerHeight = stepsContainer.offsetHeight;
  const scrollPosition = window.scrollY + window.innerHeight / 2;

  steps.forEach((step) => {
    const stepTop = step.offsetTop + containerTop;
    if (scrollPosition > stepTop - 100) {
      step.classList.add("visible");
      step.classList.toggle("active", scrollPosition > stepTop);
    }
  });

  const containerRect = stepsContainer.getBoundingClientRect();
  const scrollPercentage = Math.min(
    Math.max(
      (window.innerHeight - containerRect.top) / containerRect.height,
      0
    ),
    1
  );
  progressLine.style.height = `${scrollPercentage * 100}%`;
}

// ============================================================================
// MAIN INITIALIZATION
// ============================================================================

/**
 * Main DOM content loaded event handler
 * Initializes all functionality when the page loads
 */
document.addEventListener("DOMContentLoaded", function () {
  // Initialize shooting stars animation ONLY on auth pages (login, register, password pages)
  const isAuthPage =
    window.location.pathname.includes("login.html") ||
    window.location.pathname.includes("register.html") ||
    window.location.pathname.includes("forgot-password.html") ||
    window.location.pathname.includes("add-newpassword.html");

  if (isAuthPage) {
    setInterval(createShootingStar, 2000);
    for (let i = 0; i < 3; i++) setTimeout(createShootingStar, i * 1000);
  }

  // Smooth scrolling for navigation links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    const href = anchor.getAttribute("href");
    if (href.length > 1 && document.querySelector(href)) {
      anchor.addEventListener("click", function (e) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
  });

  // Initialize typewriter effect
  initTypewriter();

  // Show scroll indicator after typewriter completes
  // Change 5500 to adjust when scroll indicator appears (in milliseconds)
  setTimeout(() => {
    document.querySelector(".scroll-indicator")?.classList.add("visible");
  }, 5500);

  // User icon redirect to login
  const icon = document.querySelector(".user-icon");
  if (
    icon &&
    !window.location.pathname.includes("login.html") &&
    !window.location.pathname.includes("register.html")
  ) {
    icon.addEventListener("click", () => (window.location.href = "login.html"));
  }

  // Mobile menu toggle functionality
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const mobileMenuOverlay = document.getElementById("mobileMenuOverlay");
  const mobileMenuLinks = document.querySelectorAll(".mobile-menu-links a");
  const mobileMenuSignIn = document.querySelector(".mobile-menu-signin a");
  const mobileMenuProfile = document.querySelector(".mobile-menu-profile");

  function toggleMobileMenu() {
    const isActive = mobileMenu.classList.contains("active");
    menuToggle.classList.toggle("active", !isActive);
    mobileMenu.classList.toggle("active", !isActive);
    mobileMenuOverlay.classList.toggle("active", !isActive);
    document.body.style.overflow = !isActive ? "hidden" : "";
  }

  function closeMobileMenu() {
    menuToggle.classList.remove("active");
    mobileMenu.classList.remove("active");
    mobileMenuOverlay.classList.remove("active");
    document.body.style.overflow = "";
  }

  if (menuToggle && mobileMenu && mobileMenuOverlay) {
    menuToggle.addEventListener("click", toggleMobileMenu);
    mobileMenuOverlay.addEventListener("click", closeMobileMenu);

    // Close menu when clicking on a link
    mobileMenuLinks.forEach((link) => {
      link.addEventListener("click", () => {
        closeMobileMenu();
      });
    });

    // Make profile icon and sign in text clickable
    if (mobileMenuSignIn) {
      mobileMenuSignIn.addEventListener("click", () => {
        closeMobileMenu();
      });
    }

    if (mobileMenuProfile) {
      mobileMenuProfile.style.cursor = "pointer";
      mobileMenuProfile.addEventListener("click", () => {
        closeMobileMenu();
        if (!window.location.pathname.includes("login.html")) {
          window.location.href = "login.html";
        }
      });
    }

    // Close menu on escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileMenu.classList.contains("active")) {
        closeMobileMenu();
      }
    });
  }

  // Initialize "How It Works" animations
  window.addEventListener("scroll", updateStepsAnimation);
  updateStepsAnimation();

  // FAQ accordion functionality
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const question = item.querySelector(".faq-question");
    question.addEventListener("click", () => {
      const isActive = item.classList.contains("active");
      faqItems.forEach((otherItem) => {
        if (otherItem !== item) otherItem.classList.remove("active");
      });
      item.classList.toggle("active", !isActive);
    });
  });

  // Initialize all form handlers and page-specific functionality
  setupCustomAlerts();
  setupMarksFormWithAlerts();
  setupLoginForm();
  setupRegisterForm();
  setupResultsPage();
});

// Make functions globally available for onclick handlers in HTML
window.showCourseInfo = showCourseInfo;
window.closeModal = closeModal;
window.applyFilters = applyFilters;
window.changePage = changePage;

// Risk Predictor - Dashboard JavaScript

let currentStudentData = {};
let riskPredictionChart = null;

document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    initializeFormHandlers();
    initializeInputIndicators();
    initializeActionButtons();
});

/**
 * Initialize dashboard functionality
 */
function initializeDashboard() {
    // Add welcome animation
    animateDashboardElements();
    
    // Initialize any existing results
    const resultsCard = document.getElementById('resultsCard');
    if (resultsCard && resultsCard.style.display !== 'none') {
        // Restore any existing state if needed
    }
}

/**
 * Animate dashboard elements on load
 */
function animateDashboardElements() {
    const cards = document.querySelectorAll('.dashboard-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            card.style.transition = 'all 0.6s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 200);
    });
}

/**
 * Initialize form handlers
 */
function initializeFormHandlers() {
    const studentForm = document.getElementById('studentForm');
    
    if (studentForm) {
        studentForm.addEventListener('submit', handleFormSubmission);
        
        // Add form validation for specific fields
        const inputs = studentForm.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.addEventListener('input', validateInput);
            input.addEventListener('change', validateInput);
        });
    }
}

/**
 * Handle form submission
 */
async function handleFormSubmission(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const studentData = Object.fromEntries(formData.entries());
    
    // Validate all fields
    if (!validateAllFields(studentData)) {
        showNotification('Please fill in all required fields with valid values.', 'error');
        return;
    }
    
    // Store current data
    currentStudentData = studentData;
    
    // Show loading
    showLoadingOverlay('AI is analyzing the student data...');
    
    try {
        // Make API call to predict risk
        const response = await fetch('/api/predict_risk', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(studentData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            displayRiskResults(result);
            showNotification('Risk assessment completed successfully!', 'success');
        } else {
            throw new Error(result.error || 'Failed to predict risk');
        }
        
    } catch (error) {
        console.error('Error predicting risk:', error);
        showNotification('Failed to analyze risk. Please try again.', 'error');
    } finally {
        hideLoadingOverlay();
    }
}

/**
 * Validate all form fields
 */
function validateAllFields(data) {
    const requiredFields = ['gender', 'attendance', 'study_hours', 'previous_score', 
                           'extracurricular', 'family_income', 'teacher_quality'];
    
    for (const field of requiredFields) {
        if (!data[field] || data[field] === '') {
            return false;
        }
        
        // Validate numeric ranges
        if (field === 'attendance' && (data[field] < 0 || data[field] > 100)) {
            return false;
        }
        if (field === 'study_hours' && (data[field] < 0 || data[field] > 24)) {
            return false;
        }
        if (field === 'previous_score' && (data[field] < 0 || data[field] > 500)) {
            return false;
        }
        if (field === 'teacher_quality' && (data[field] < 1 || data[field] > 10)) {
            return false;
        }
    }
    
    return true;
}

/**
 * Validate individual input
 */
function validateInput(e) {
    const input = e.target;
    const value = input.value;
    const name = input.name;
    
    // Clear previous validation state
    input.classList.remove('valid', 'invalid');
    
    if (value) {
        // Field-specific validation
        let isValid = true;
        
        switch (name) {
            case 'attendance':
                isValid = value >= 0 && value <= 100;
                break;
            case 'study_hours':
                isValid = value >= 0 && value <= 24;
                break;
            case 'previous_score':
                isValid = value >= 0 && value <= 500;
                break;
            case 'teacher_quality':
                isValid = value >= 1 && value <= 10;
                break;
        }
        
        input.classList.add(isValid ? 'valid' : 'invalid');
    }
}

/**
 * Initialize input indicators
 */
function initializeInputIndicators() {
    const inputs = document.querySelectorAll('input[type="number"]');
    
    inputs.forEach(input => {
        input.addEventListener('input', updateInputIndicator);
    });
}

/**
 * Update input indicator bar
 */
function updateInputIndicator(e) {
    const input = e.target;
    const value = parseFloat(input.value) || 0;
    const min = parseFloat(input.getAttribute('min')) || 0;
    const max = parseFloat(input.getAttribute('max')) || 100;
    
    const percentage = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
    
    // Get the correct indicator bar ID based on field name
    let indicatorBarId;
    switch(input.name) {
        case 'attendance':
            indicatorBarId = 'attendanceBar';
            break;
        case 'study_hours':
            indicatorBarId = 'studyHoursBar';
            break;
        case 'previous_score':
            indicatorBarId = 'previousScoreBar';
            break;
        case 'teacher_quality':
            indicatorBarId = 'teacherQualityBar';
            break;
        default:
            indicatorBarId = input.name + 'Bar';
    }
    
    const indicatorBar = document.getElementById(indicatorBarId);
    if (indicatorBar) {
        indicatorBar.style.width = percentage + '%';
        
        // Color coding based on value and field type
        if (input.name === 'attendance') {
            if (percentage >= 80) {
                indicatorBar.style.background = 'var(--gradient-success)';
            } else if (percentage >= 60) {
                indicatorBar.style.background = 'var(--gradient-warning)';
            } else {
                indicatorBar.style.background = 'var(--gradient-danger)';
            }
        } else if (input.name === 'previous_score') {
            const scorePercentage = (value / 500) * 100;
            if (scorePercentage >= 80) {
                indicatorBar.style.background = 'var(--gradient-success)';
            } else if (scorePercentage >= 60) {
                indicatorBar.style.background = 'var(--gradient-warning)';
            } else {
                indicatorBar.style.background = 'var(--gradient-danger)';
            }
        } else if (input.name === 'study_hours') {
            if (value >= 6) {
                indicatorBar.style.background = 'var(--gradient-success)';
            } else if (value >= 3) {
                indicatorBar.style.background = 'var(--gradient-warning)';
            } else {
                indicatorBar.style.background = 'var(--gradient-danger)';
            }
        } else if (input.name === 'teacher_quality') {
            if (value >= 8) {
                indicatorBar.style.background = 'var(--gradient-success)';
            } else if (value >= 6) {
                indicatorBar.style.background = 'var(--gradient-warning)';
            } else {
                indicatorBar.style.background = 'var(--gradient-danger)';
            }
        } else {
            indicatorBar.style.background = 'var(--gradient-primary)';
        }
    }
}

/**
 * Display risk assessment results
 */
function displayRiskResults(result) {
    const resultsCard = document.getElementById('resultsCard');
    const riskScore = document.getElementById('riskScore');
    const riskCircle = document.getElementById('riskCircle');
    const levelBadge = document.getElementById('levelBadge');
    const riskMessage = document.getElementById('riskMessage');
    
    // Show results card with animation
    resultsCard.style.display = 'block';
    resultsCard.style.opacity = '0';
    resultsCard.style.transform = 'translateY(30px)';
    
    setTimeout(() => {
        resultsCard.style.transition = 'all 0.6s ease';
        resultsCard.style.opacity = '1';
        resultsCard.style.transform = 'translateY(0)';
    }, 100);
    
    // Update risk score with animation
    animateNumber(riskScore, 0, result.risk_score, 2000);
    
    // Update risk circle
    updateRiskCircle(riskCircle, result.risk_score, result.risk_color);
    
    // Update level badge
    levelBadge.textContent = result.risk_level.toUpperCase();
    levelBadge.className = `level-badge level-${result.risk_level}`;
    levelBadge.style.background = result.risk_color;
    levelBadge.style.color = 'white';
    
    // Update message
    riskMessage.textContent = result.risk_message;
    
    // Scroll to results
    setTimeout(() => {
        resultsCard.scrollIntoView({ 
            behavior: 'smooth',
            block: 'center'
        });
    }, 700);
}

/**
 * Update risk circle visualization
 */
function updateRiskCircle(circle, score, color) {
    const percentage = (score / 10) * 100;
    const circumference = 2 * Math.PI * 65; // radius = 65
    
    // Create or update the progress circle
    let svg = circle.querySelector('svg');
    if (!svg) {
        svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', '150');
        svg.setAttribute('height', '150');
        svg.style.position = 'absolute';
        svg.style.top = '0';
        svg.style.left = '0';
        
        const backgroundCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        backgroundCircle.setAttribute('cx', '75');
        backgroundCircle.setAttribute('cy', '75');
        backgroundCircle.setAttribute('r', '65');
        backgroundCircle.setAttribute('fill', 'none');
        backgroundCircle.setAttribute('stroke', '#e2e8f0');
        backgroundCircle.setAttribute('stroke-width', '8');
        
        const progressCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        progressCircle.setAttribute('cx', '75');
        progressCircle.setAttribute('cy', '75');
        progressCircle.setAttribute('r', '65');
        progressCircle.setAttribute('fill', 'none');
        progressCircle.setAttribute('stroke', color);
        progressCircle.setAttribute('stroke-width', '8');
        progressCircle.setAttribute('stroke-linecap', 'round');
        progressCircle.setAttribute('stroke-dasharray', circumference);
        progressCircle.setAttribute('stroke-dashoffset', circumference);
        progressCircle.setAttribute('transform', 'rotate(-90 75 75)');
        progressCircle.id = 'progress-circle';
        
        svg.appendChild(backgroundCircle);
        svg.appendChild(progressCircle);
        circle.appendChild(svg);
    }
    
    const progressCircle = svg.querySelector('#progress-circle');
    progressCircle.setAttribute('stroke', color);
    
    // Animate the circle
    const offset = circumference - (percentage / 100) * circumference;
    progressCircle.style.transition = 'stroke-dashoffset 2s ease-in-out';
    progressCircle.style.strokeDashoffset = offset;
}

/**
 * Animate number counting
 */
function animateNumber(element, start, end, duration) {
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = current.toFixed(1);
    }, 16);
}

/**
 * Initialize action buttons
 */
function initializeActionButtons() {
    const getCounselingBtn = document.getElementById('getCounselingBtn');
    const exportReportBtn = document.getElementById('exportReportBtn');
    
    if (getCounselingBtn) {
        getCounselingBtn.addEventListener('click', getCounselingAdvice);
    }
    
    if (exportReportBtn) {
        exportReportBtn.addEventListener('click', exportReport);
    }
}

/**
 * Get counseling advice from AI
 */
async function getCounselingAdvice() {
    if (!currentStudentData) {
        showNotification('Please complete a risk assessment first.', 'warning');
        return;
    }
    
    const adviceCard = document.getElementById('adviceCard');
    const adviceContent = document.getElementById('adviceContent');
    
    // Show advice card
    adviceCard.style.display = 'block';
    adviceCard.scrollIntoView({ behavior: 'smooth' });
    
    // Show loading
    adviceContent.innerHTML = `
        <div class="loading-spinner">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Generating personalized recommendations...</p>
        </div>
    `;
    
    try {
        const response = await fetch('/api/get_counseling_advice', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                risk_score: document.getElementById('riskScore').textContent,
                student_data: currentStudentData
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            displayCounselingAdvice(result.advice);
        } else {
            throw new Error(result.error || 'Failed to get counseling advice');
        }
        
    } catch (error) {
        console.error('Error getting counseling advice:', error);
        adviceContent.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-circle"></i>
                <p>Failed to generate counseling advice. Please try again.</p>
            </div>
        `;
    }
}

/**
 * Display counseling advice
 */
function displayCounselingAdvice(advice) {
    const adviceContent = document.getElementById('adviceContent');
    
    adviceContent.innerHTML = `
        <div class="advice-sections">
            <div class="advice-section">
                <h3><i class="fas fa-exclamation-triangle"></i> Areas of Concern</h3>
                <ul class="advice-list">
                    ${Array.isArray(advice.concerns) ? advice.concerns.map(concern => `<li>${concern}</li>`).join('') : `<li>${advice.concerns}</li>`}
                </ul>
            </div>
            
            <div class="advice-section">
                <h3><i class="fas fa-lightbulb"></i> Recommendations</h3>
                <ul class="advice-list">
                    ${Array.isArray(advice.recommendations) ? advice.recommendations.map(rec => `<li>${rec}</li>`).join('') : `<li>${advice.recommendations}</li>`}
                </ul>
            </div>
            
            <div class="advice-section">
                <h3><i class="fas fa-users"></i> Intervention Strategies</h3>
                <ul class="advice-list">
                    ${Array.isArray(advice.interventions) ? advice.interventions.map(int => `<li>${int}</li>`).join('') : `<li>${advice.interventions}</li>`}
                </ul>
            </div>
            
            <div class="advice-section">
                <h3><i class="fas fa-calendar-check"></i> Follow-up</h3>
                <p class="followup-text">${advice.followup}</p>
            </div>
        </div>
    `;
    
    // Add CSS for advice styling
    const style = document.createElement('style');
    style.textContent = `
        .advice-sections {
            display: grid;
            gap: var(--spacing-lg);
        }
        
        .advice-section {
            background: var(--bg-secondary);
            padding: var(--spacing-lg);
            border-radius: var(--radius-md);
            border-left: 4px solid var(--primary-color);
        }
        
        .advice-section h3 {
            color: var(--primary-color);
            margin-bottom: var(--spacing-md);
            display: flex;
            align-items: center;
            gap: var(--spacing-sm);
        }
        
        .advice-list {
            list-style: none;
            padding: 0;
        }
        
        .advice-list li {
            padding: var(--spacing-sm) 0;
            border-bottom: 1px solid rgba(102, 126, 234, 0.1);
            position: relative;
            padding-left: var(--spacing-lg);
        }
        
        .advice-list li:before {
            content: '•';
            color: var(--primary-color);
            font-weight: bold;
            position: absolute;
            left: 0;
        }
        
        .advice-list li:last-child {
            border-bottom: none;
        }
        
        .followup-text {
            background: var(--bg-primary);
            padding: var(--spacing-md);
            border-radius: var(--radius-md);
            font-weight: 500;
            color: var(--text-primary);
        }
    `;
    document.head.appendChild(style);
}

/**
 * Export report functionality
 */
function exportReport() {
    if (!currentStudentData) {
        showNotification('Please complete a risk assessment first.', 'warning');
        return;
    }
    
    const riskScore = document.getElementById('riskScore').textContent;
    const riskLevel = document.getElementById('levelBadge').textContent;
    const riskMessage = document.getElementById('riskMessage').textContent;
    
    // Create report data
    const reportData = {
        studentData: currentStudentData,
        assessment: {
            riskScore: riskScore,
            riskLevel: riskLevel,
            message: riskMessage
        },
        timestamp: new Date().toLocaleString(),
        recommendations: 'See counseling advice section for detailed recommendations.'
    };
    
    // Generate report content
    const reportContent = `
STUDENT RISK ASSESSMENT REPORT
Generated: ${reportData.timestamp}

STUDENT INFORMATION:
- Gender: ${currentStudentData.gender === '0' ? 'Male' : 'Female'}
- Attendance: ${currentStudentData.attendance}%
- Daily Study Hours: ${currentStudentData.study_hours}
- Previous Score: ${currentStudentData.previous_score}
- Extracurricular Activities: ${currentStudentData.extracurricular === '1' ? 'Yes' : 'No'}
- Family Income Level: ${['Low', 'Middle', 'High'][parseInt(currentStudentData.family_income)]}
- Teacher Quality Rating: ${currentStudentData.teacher_quality}/10

RISK ASSESSMENT:
- Risk Score: ${riskScore}/10
- Risk Level: ${riskLevel}
- Assessment: ${riskMessage}

RECOMMENDATIONS:
${reportData.recommendations}

---
Generated by Risk Predictor AI System
    `.trim();
    
    // Download as text file
    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `student_risk_report_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
    
    showNotification('Report exported successfully!', 'success');
}

/**
 * Show loading overlay
 */
function showLoadingOverlay(message = 'Loading...') {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.querySelector('p').textContent = message;
        overlay.classList.add('show');
    }
}

/**
 * Hide loading overlay
 */
function hideLoadingOverlay() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.classList.remove('show');
    }
}

// Utility function to show notifications (using main.js function)
function showNotification(message, type, duration = 5000) {
    if (window.RiskPredictorUtils && window.RiskPredictorUtils.showNotification) {
        window.RiskPredictorUtils.showNotification(message, type, duration);
    } else {
        // Fallback
        alert(message);
    }
}

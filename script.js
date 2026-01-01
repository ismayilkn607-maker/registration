// DOM Elements
document.addEventListener('DOMContentLoaded', function() {
    // Global variables
    let currentStep = 1;
    const totalSteps = 3;
    const formData = {};
    
    // Navigation elements
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    const currentStepSpan = document.getElementById('currentStep');
    const progressSteps = document.querySelectorAll('.step');
    const formSteps = document.querySelectorAll('.form-step');
    
    // Form inputs
    const firstNameInput = document.getElementById('firstName');
    const lastNameInput = document.getElementById('lastName');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    const studentIdInput = document.getElementById('studentId');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const termsCheckbox = document.getElementById('terms');
    
    // Review elements
    const reviewName = document.getElementById('review-name');
    const reviewEmail = document.getElementById('review-email');
    const reviewStudentId = document.getElementById('review-studentId');
    const reviewDepartment = document.getElementById('review-department');
    const reviewCourse = document.getElementById('review-course');
    const reviewSemester = document.getElementById('review-semester');
    
    // Modal elements
    const successModal = document.getElementById('successModal');
    const closeModalBtn = document.querySelector('.close-modal');
    const printBtn = document.getElementById('printBtn');
    const homeBtn = document.getElementById('homeBtn');
    const submissionDateSpan = document.getElementById('submissionDate');
    
    // Mobile menu toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    // Back to top button
    const backToTopBtn = document.querySelector('.back-to-top');
    
    // Password toggle
    const togglePasswordBtn = document.querySelector('.toggle-password');
    const strengthBar = document.querySelector('.strength-bar');
    const strengthText = document.querySelector('.strength-text');
    
    // Initialize
    initializeEventListeners();
    updateReview();
    
    // Event Listeners Initialization
    function initializeEventListeners() {
        // Navigation buttons
        prevBtn.addEventListener('click', goToPreviousStep);
        nextBtn.addEventListener('click', goToNextStep);
        submitBtn.addEventListener('click', handleSubmit);
        
        // Form validation on input
        setupFormValidation();
        
        // Password toggle
        if (togglePasswordBtn) {
            togglePasswordBtn.addEventListener('click', togglePasswordVisibility);
        }
        
        // Password strength checker
        if (passwordInput) {
            passwordInput.addEventListener('input', checkPasswordStrength);
        }
        
        // Modal
        closeModalBtn.addEventListener('click', closeModal);
        printBtn.addEventListener('click', printReceipt);
        homeBtn.addEventListener('click', goToHome);
        
        // Mobile menu
        menuToggle.addEventListener('click', toggleMobileMenu);
        
        // Smooth scroll for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;
                
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                    
                    // Close mobile menu if open
                    navLinks.classList.remove('active');
                }
            });
        });
        
        // Back to top button
        window.addEventListener('scroll', toggleBackToTopButton);
        backToTopBtn.addEventListener('click', scrollToTop);
        
        // Form input tracking for review
        setupReviewTracking();
        
        // Close modal on outside click
        window.addEventListener('click', (e) => {
            if (e.target === successModal) {
                closeModal();
            }
        });
    }
    
    // Step Navigation Functions
    function goToPreviousStep() {
        if (currentStep > 1) {
            currentStep--;
            updateStepDisplay();
        }
    }
    
    function goToNextStep() {
        if (validateCurrentStep()) {
            if (currentStep < totalSteps) {
                currentStep++;
                updateStepDisplay();
            }
        }
    }
    
    function updateStepDisplay() {
        // Update current step indicator
        currentStepSpan.textContent = currentStep;
        
        // Update progress steps
        progressSteps.forEach((step, index) => {
            if (index < currentStep) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });
        
        // Update form steps visibility
        formSteps.forEach((step, index) => {
            if (index + 1 === currentStep) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });
        
        // Update navigation buttons
        prevBtn.disabled = currentStep === 1;
        
        if (currentStep === totalSteps) {
            nextBtn.style.display = 'none';
            submitBtn.style.display = 'flex';
            updateReview();
        } else {
            nextBtn.style.display = 'flex';
            submitBtn.style.display = 'none';
        }
    }
    
    // Form Validation
    function setupFormValidation() {
        // Add input event listeners for real-time validation
        const inputs = document.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', validateField);
            input.addEventListener('input', clearFieldError);
        });
        
        // Courses validation
        const courseCheckboxes = document.querySelectorAll('input[name="courses"]');
        courseCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', validateCourses);
        });
    }
    
    function validateField(e) {
        const field = e.target;
        const value = field.value.trim();
        const fieldName = field.name || field.id;
        const errorElement = field.parentElement.querySelector('.error-message') || 
                            field.nextElementSibling?.classList?.contains('error-message') ? 
                            field.nextElementSibling : null;
        
        if (!errorElement) return;
        
        let error = '';
        
        // Required field validation
        if (field.hasAttribute('required') && !value) {
            error = 'This field is required';
        } else {
            // Specific field validations
            switch (fieldName) {
                case 'email':
                    if (!isValidEmail(value)) {
                        error = 'Please enter a valid email address';
                    }
                    break;
                    
                case 'phone':
                    if (!isValidPhone(value)) {
                        error = 'Please enter a valid phone number';
                    }
                    break;
                    
                case 'studentId':
                    if (!isValidStudentId(value)) {
                        error = 'Student ID must be in format: SIT-XXXX-XXXX';
                    }
                    break;
                    
                case 'password':
                    const passwordValidation = validatePassword(value);
                    if (!passwordValidation.isValid) {
                        error = passwordValidation.errors[0];
                    }
                    break;
                    
                case 'confirmPassword':
                    if (value !== passwordInput.value) {
                        error = 'Passwords do not match';
                    }
                    break;
                    
                case 'cgpa':
                    if (value && (parseFloat(value) < 0 || parseFloat(value) > 10)) {
                        error = 'CGPA must be between 0 and 10';
                    }
                    break;
            }
        }
        
        // Update UI
        if (error) {
            field.classList.add('error');
            field.classList.remove('success');
            errorElement.textContent = error;
        } else {
            field.classList.remove('error');
            field.classList.add('success');
            errorElement.textContent = '';
            
            // Store valid data
            formData[fieldName] = value;
        }
    }
    
    function clearFieldError(e) {
        const field = e.target;
        const errorElement = field.parentElement.querySelector('.error-message') || 
                            field.nextElementSibling?.classList?.contains('error-message') ? 
                            field.nextElementSibling : null;
        
        if (errorElement) {
            errorElement.textContent = '';
        }
        field.classList.remove('error');
    }
    
    function validateCurrentStep() {
        let isValid = true;
        const currentStepElement = document.getElementById(`step${currentStep}`);
        const inputs = currentStepElement.querySelectorAll('input[required], select[required], textarea[required]');
        
        // Validate required fields
        inputs.forEach(input => {
            if (!input.value.trim()) {
                isValid = false;
                showError(input, 'This field is required');
            } else {
                clearError(input);
            }
        });
        
        // Step-specific validations
        if (currentStep === 2) {
            const selectedCourses = document.querySelectorAll('input[name="courses"]:checked');
            if (selectedCourses.length < 3) {
                isValid = false;
                document.getElementById('courses-error').textContent = 'Please select at least 3 courses';
            } else {
                document.getElementById('courses-error').textContent = '';
            }
        }
        
        return isValid;
    }
    
    function validateCourses() {
        const selectedCourses = document.querySelectorAll('input[name="courses"]:checked');
        const errorElement = document.getElementById('courses-error');
        
        if (selectedCourses.length < 3) {
            errorElement.textContent = 'Please select at least 3 courses';
            return false;
        } else {
            errorElement.textContent = '';
            return true;
        }
    }
    
    function showError(input, message) {
        const errorElement = input.parentElement.querySelector('.error-message') || 
                            input.nextElementSibling?.classList?.contains('error-message') ? 
                            input.nextElementSibling : null;
        
        if (errorElement) {
            errorElement.textContent = message;
        }
        input.classList.add('error');
        input.classList.remove('success');
    }
    
    function clearError(input) {
        const errorElement = input.parentElement.querySelector('.error-message') || 
                            input.nextElementSibling?.classList?.contains('error-message') ? 
                            input.nextElementSibling : null;
        
        if (errorElement) {
            errorElement.textContent = '';
        }
        input.classList.remove('error');
    }
    
    // Validation Helper Functions
    function isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    function isValidPhone(phone) {
        const re = /^[\+]?[1-9][\d]{0,15}$/;
        return re.test(phone.replace(/[\s\-]/g, ''));
    }
    
    function isValidStudentId(id) {
        const re = /^SIT-\d{4}-\d{4}$/;
        return re.test(id);
    }
    
    function validatePassword(password) {
        const errors = [];
        
        if (password.length < 8) {
            errors.push('Password must be at least 8 characters long');
        }
        if (!/[A-Z]/.test(password)) {
            errors.push('Password must contain at least one uppercase letter');
        }
        if (!/[a-z]/.test(password)) {
            errors.push('Password must contain at least one lowercase letter');
        }
        if (!/\d/.test(password)) {
            errors.push('Password must contain at least one number');
        }
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
            errors.push('Password must contain at least one special character');
        }
        
        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }
    
    // Password Strength Checker
    function checkPasswordStrength() {
        const password = passwordInput.value;
        let strength = 0;
        let width = '0%';
        let text = 'Password Strength: Very Weak';
        let color = '#ef4444'; // Red
        
        if (password.length >= 8) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/\d/.test(password)) strength++;
        if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
        
        switch(strength) {
            case 1:
                width = '20%';
                text = 'Password Strength: Weak';
                color = '#f97316'; // Orange
                break;
            case 2:
                width = '40%';
                text = 'Password Strength: Fair';
                color = '#f59e0b'; // Amber
                break;
            case 3:
                width = '60%';
                text = 'Password Strength: Good';
                color = '#eab308'; // Yellow
                break;
            case 4:
                width = '80%';
                text = 'Password Strength: Strong';
                color = '#84cc16'; // Lime
                break;
            case 5:
                width = '100%';
                text = 'Password Strength: Very Strong';
                color = '#10b981'; // Emerald
                break;
        }
        
        if (strengthBar) {
            strengthBar.style.width = width;
            strengthBar.style.backgroundColor = color;
        }
        
        if (strengthText) {
            strengthText.textContent = text;
            strengthText.style.color = color;
        }
    }
    
    // Password Visibility Toggle
    function togglePasswordVisibility() {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        const icon = togglePasswordBtn.querySelector('i');
        icon.className = type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
    }
    
    // Review Section
    function setupReviewTracking() {
        // Track changes in form fields for review
        const reviewFields = [
            { input: firstNameInput, review: reviewName, property: 'name' },
            { input: lastNameInput, review: reviewName, property: 'name' },
            { input: emailInput, review: reviewEmail, property: 'email' },
            { input: studentIdInput, review: reviewStudentId, property: 'studentId' }
        ];
        
        reviewFields.forEach(field => {
            if (field.input) {
                field.input.addEventListener('input', updateReview);
            }
        });
        
        // Track dropdowns
        const dropdowns = ['department', 'course', 'semester'];
        dropdowns.forEach(id => {
            const dropdown = document.getElementById(id);
            if (dropdown) {
                dropdown.addEventListener('change', updateReview);
            }
        });
    }
    
    function updateReview() {
        // Update name
        const firstName = firstNameInput?.value || '';
        const lastName = lastNameInput?.value || '';
        reviewName.textContent = `${firstName} ${lastName}`.trim() || '-';
        
        // Update email
        reviewEmail.textContent = emailInput?.value || '-';
        
        // Update student ID
        reviewStudentId.textContent = studentIdInput?.value || '-';
        
        // Update department
        const departmentSelect = document.getElementById('department');
        if (departmentSelect) {
            const departmentText = departmentSelect.options[departmentSelect.selectedIndex]?.text;
            reviewDepartment.textContent = departmentText || '-';
        }
        
        // Update course
        const courseSelect = document.getElementById('course');
        if (courseSelect) {
            const courseText = courseSelect.options[courseSelect.selectedIndex]?.text;
            reviewCourse.textContent = courseText || '-';
        }
        
        // Update semester
        const semesterSelect = document.getElementById('semester');
        if (semesterSelect) {
            const semesterText = semesterSelect.options[semesterSelect.selectedIndex]?.text;
            reviewSemester.textContent = semesterText || '-';
        }
    }
    
    // Form Submission
    function handleSubmit(e) {
        e.preventDefault();
        
        // Validate all steps
        for (let i = 1; i <= totalSteps; i++) {
            currentStep = i;
            if (!validateCurrentStep()) {
                updateStepDisplay();
                return;
            }
        }
        
        // Check terms agreement
        if (!termsCheckbox.checked) {
            alert('Please agree to the Terms & Conditions to continue.');
            return;
        }
        
        // Collect all form data
        collectFormData();
        
        // Show loading state
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        submitBtn.disabled = true;
        
        // Simulate API call
        setTimeout(() => {
            showSuccessModal();
            submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Registration';
            submitBtn.disabled = false;
        }, 2000);
    }
    
    function collectFormData() {
        // Collect data from all form fields
        const formElements = document.querySelectorAll('#registrationForm input, #registrationForm select, #registrationForm textarea');
        
        formElements.forEach(element => {
            if (element.name) {
                if (element.type === 'checkbox') {
                    formData[element.name] = element.checked;
                } else if (element.type === 'radio') {
                    if (element.checked) {
                        formData[element.name] = element.value;
                    }
                } else {
                    formData[element.name] = element.value;
                }
            }
        });
        
        // Collect selected courses
        const selectedCourses = Array.from(document.querySelectorAll('input[name="courses"]:checked'))
            .map(cb => cb.value);
        formData.selectedCourses = selectedCourses;
        
        console.log('Form Data Collected:', formData);
    }
    
    // Modal Functions
    function showSuccessModal() {
        // Update submission date
        const now = new Date();
        submissionDateSpan.textContent = now.toLocaleString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        // Generate random registration ID
        const regId = `REG-${now.getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
        document.getElementById('regId').textContent = regId;
        
        // Show modal
        successModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    function closeModal() {
        successModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
    
    function printReceipt() {
        const printContent = `
            <div style="font-family: Arial, sans-serif; padding: 20px;">
                <h2 style="color: #2563eb;">SIT Registration Receipt</h2>
                <hr>
                <p><strong>Registration ID:</strong> ${document.getElementById('regId').textContent}</p>
                <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
                <p><strong>Student Name:</strong> ${reviewName.textContent}</p>
                <p><strong>Student ID:</strong> ${reviewStudentId.textContent}</p>
                <p><strong>Department:</strong> ${reviewDepartment.textContent}</p>
                <p><strong>Course:</strong> ${reviewCourse.textContent}</p>
                <p><strong>Status:</strong> Pending Verification</p>
                <hr>
                <p style="font-size: 12px; color: #666;">
                    This is a computer-generated receipt. No signature required.
                </p>
            </div>
        `;
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.print();
    }
    
    function goToHome() {
        closeModal();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Reset form after successful submission
        document.getElementById('registrationForm').reset();
        currentStep = 1;
        updateStepDisplay();
        
        // Clear form data
        Object.keys(formData).forEach(key => delete formData[key]);
    }
    
    // Mobile Menu
    function toggleMobileMenu() {
        navLinks.classList.toggle('active');
        menuToggle.innerHTML = navLinks.classList.contains('active') 
            ? '<i class="fas fa-times"></i>' 
            : '<i class="fas fa-bars"></i>';
    }
    
    // Back to Top Button
    function toggleBackToTopButton() {
        if (window.scrollY > 300) {
            backToTopBtn.style.display = 'flex';
        } else {
            backToTopBtn.style.display = 'none';
        }
    }
    
    function scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
    
    // Initialize date fields with today's date
    function initializeDateFields() {
        const today = new Date().toISOString().split('T')[0];
        const dobInput = document.getElementById('dob');
        const enrollmentInput = document.getElementById('enrollmentDate');
        
        if (dobInput) dobInput.max = today;
        if (enrollmentInput) enrollmentInput.min = today;
    }
    
    // Initialize date fields
    initializeDateFields();
});
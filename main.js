// Function to run when the page is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    // 1. Get references to the necessary DOM elements
    const resumeInput = document.getElementById('resume-input');
    const jdInput = document.getElementById('jd-input');
    const matchButton = document.getElementById('match-button');
    const scoreNumber = document.getElementById('score-number');
    const scoreMessage = document.getElementById('score-message');
    const scoreCard = document.getElementById('score-output');
    const clearButton = document.querySelector('.clear-btn');
    
    // --- Helper Functions ---
    
    /**
     * Updates the score card display with the calculated score.
     * @param {number} score - The match score (0-100).
     * @param {string} message - A contextual message based on the score.
     * @param {string} color - The color to apply to the score number.
     */
    function updateScoreDisplay(score, message, color) {
        scoreNumber.textContent = score.toFixed(0); // Display as a whole number percentage
        scoreMessage.textContent = message;
        scoreNumber.style.color = color;
        scoreCard.classList.add('active'); 
    }
    
    /**
     * Determines the message and color based on the match score.
     * @param {number} score - The match score (0-100).
     */
    function getFeedback(score) {
        if (score >= 80) {
            return { message: "Excellent Match! Your skills align perfectly with the job requirements.", color: '#28a745' }; // Green
        } else if (score >= 60) {
            return { message: "Good Match. A solid candidate, review your keywords for better alignment.", color: '#ffc107' }; // Yellow/Orange
        } else if (score >= 40) {
            return { message: "Fair Match. You have some key skills, but there are significant gaps.", color: '#ff7f00' }; // Orange
        } else {
            return { message: "Low Match. Consider tailoring your resume more closely to the JD.", color: '#dc3545' }; // Red
        }
    }

    // --- Event Listeners ---
    
    // 1. Calculate Match Button Click Handler
    matchButton.addEventListener('click', async () => {
        const resumeText = resumeInput.value.trim();
        const jdText = jdInput.value.trim();
        
        if (!resumeText || !jdText) {
            alert("Please paste text into both the Resume and Job Description boxes.");
            return;
        }

        // --- Loading State ---
        matchButton.disabled = true;
        matchButton.querySelector('.btn-text').textContent = 'Calculating...';
        scoreNumber.textContent = '...';
        scoreMessage.textContent = 'Sending data to AI model...';

        try {
            // IMPORTANT: The fetch call below requires a separate backend server
            // (e.g., Python Flask/FastAPI) running to handle the AI processing.
            const response = await fetch('http://localhost:5000/api/match', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    resume_text: resumeText,
                    jd_text: jdText
                })
            });

            if (!response.ok) {
                // If the backend is not running, this error will be caught.
                throw new Error(Server error: ${response.statusText || 'Could not reach backend API.'});
            }

            const data = await response.json();
            
            // Assume the backend returns a match_score float (e.g., 0.85)
            const scoreFloat = data.match_score; 
            
            // Convert to a percentage (0-100)
            const scorePercentage = scoreFloat * 100;

            const feedback = getFeedback(scorePercentage);
            updateScoreDisplay(scorePercentage, feedback.message, feedback.color);

        } catch (error) {
            console.error('Error calculating match score:', error);
            updateScoreDisplay(0, Error: AI service unavailable or returned invalid data., '#dc3545');
        } finally {
            // --- Reset State ---
            matchButton.disabled = false;
            matchButton.querySelector('.btn-text').textContent = 'Calculate Match Score';
        }
    });

    // 2. Clear Button Handler
    clearButton.addEventListener('click', () => {
        jdInput.value = '';
        
        // Reset the score display
        scoreNumber.textContent = '--';
        scoreMessage.textContent = 'Enter text in both boxes and hit \'Calculate\' to see your score.';
        scoreNumber.style.color = 'var(--primary-color)';
        scoreCard.classList.remove('active');
    });
});
-- Create database
CREATE DATABASE IF NOT EXISTS waterlily_survey;
USE waterlily_survey;

-- Users table to store basic user information
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Survey responses table to store all survey data
CREATE TABLE survey_responses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    
    -- Demographic Information
    age INT,
    gender VARCHAR(50),
    location VARCHAR(255),
    marital_status VARCHAR(50),
    dependents INT,
    
    -- Health Information
    overall_health VARCHAR(50),
    chronic_conditions JSON, -- Store array as JSON
    medications VARCHAR(50),
    mobility VARCHAR(100),
    family_history VARCHAR(100),
    
    -- Financial Information
    annual_income VARCHAR(50),
    savings VARCHAR(50),
    insurance JSON, -- Store array as JSON
    retirement_savings VARCHAR(50),
    property_ownership VARCHAR(50),
    
    -- Metadata
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Index for better performance
CREATE INDEX idx_user_id ON survey_responses(user_id);
CREATE INDEX idx_completed_at ON survey_responses(completed_at);

-- Insert some sample data for testing
INSERT INTO users (email) VALUES 
('test@example.com'),
('demo@waterlily.com');

-- Sample survey response
INSERT INTO survey_responses (
    user_id, age, gender, location, marital_status, dependents,
    overall_health, chronic_conditions, medications, mobility, family_history,
    annual_income, savings, insurance, retirement_savings, property_ownership
) VALUES (
    1, 45, 'Female', 'San Francisco, CA, USA', 'Married', 2,
    'Good', '["High Blood Pressure", "Diabetes"]', '3-5', 'Fully mobile without assistance', 'Yes, one family member',
    '$75,000 - $99,999', '$10,000 - $24,999', '["Health Insurance", "Life Insurance"]', 'Somewhat on track', 'Yes, with mortgage'
);
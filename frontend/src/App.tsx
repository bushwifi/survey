import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, CheckCircle, User, Heart, DollarSign, Database, BarChart3 } from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

interface SurveyResponse {
  [key: string]: any;
}

interface Question {
  id: string;
  title: string;
  description: string;
  type: 'text' | 'number' | 'select' | 'multiselect';
  required: boolean;
  placeholder?: string;
  options?: string[];
}

interface SurveyStep {
  category: string;
  icon: React.ReactElement;
  color: string;
  questions: Question[];
}

const WaterlilySurvey: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [responses, setResponses] = useState<SurveyResponse>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showStats, setShowStats] = useState(false);
  const [stats, setStats] = useState<any>(null);

  const surveySteps: SurveyStep[] = [
    {
      category: "Demographic Information",
      icon: <User className="w-6 h-6" />,
      color: "bg-blue-500",
      questions: [
        {
          id: 'email',
          title: 'Email Address (Optional)',
          description: 'Provide your email to receive personalized recommendations',
          type: 'text',
          required: false,
          placeholder: 'your.email@example.com'
        },
        {
          id: 'age',
          title: 'Age',
          description: 'Please enter your current age in years',
          type: 'number',
          required: true,
          placeholder: 'e.g., 45'
        },
        {
          id: 'gender',
          title: 'Gender',
          description: 'Please select your gender identity',
          type: 'select',
          required: true,
          options: ['Male', 'Female', 'Non-binary', 'Prefer not to say']
        },
        {
          id: 'location',
          title: 'Location',
          description: 'What is your primary residence location?',
          type: 'text',
          required: true,
          placeholder: 'City, State/Province, Country'
        },
        {
          id: 'marital_status',
          title: 'Marital Status',
          description: 'What is your current marital status?',
          type: 'select',
          required: true,
          options: ['Single', 'Married', 'Divorced', 'Widowed', 'Separated']
        },
        {
          id: 'dependents',
          title: 'Number of Dependents',
          description: 'How many people depend on you financially?',
          type: 'number',
          required: true,
          placeholder: 'e.g., 2'
        }
      ]
    },
    {
      category: "Health Information",
      icon: <Heart className="w-6 h-6" />,
      color: "bg-red-500",
      questions: [
        {
          id: 'overall_health',
          title: 'Overall Health Rating',
          description: 'How would you rate your overall health?',
          type: 'select',
          required: true,
          options: ['Excellent', 'Very Good', 'Good', 'Fair', 'Poor']
        },
        {
          id: 'chronic_conditions',
          title: 'Chronic Health Conditions',
          description: 'Do you have any chronic health conditions? (Check all that apply)',
          type: 'multiselect',
          required: false,
          options: ['Diabetes', 'Heart Disease', 'High Blood Pressure', 'Arthritis', 'Cancer History', 'Mental Health Conditions', 'None of the above']
        },
        {
          id: 'medications',
          title: 'Current Medications',
          description: 'How many prescription medications do you currently take regularly?',
          type: 'select',
          required: true,
          options: ['0', '1-2', '3-5', '6-10', 'More than 10']
        },
        {
          id: 'mobility',
          title: 'Mobility Level',
          description: 'How would you describe your current mobility?',
          type: 'select',
          required: true,
          options: ['Fully mobile without assistance', 'Mobile with minor limitations', 'Requires walking aid occasionally', 'Requires walking aid regularly', 'Uses wheelchair or mobility scooter']
        },
        {
          id: 'family_history',
          title: 'Family Health History',
          description: 'Do you have a family history of conditions requiring long-term care?',
          type: 'select',
          required: true,
          options: ['Yes, multiple family members', 'Yes, one family member', 'No known history', 'Unsure']
        }
      ]
    },
    {
      category: "Financial Information",
      icon: <DollarSign className="w-6 h-6" />,
      color: "bg-green-500",
      questions: [
        {
          id: 'annual_income',
          title: 'Annual Household Income',
          description: 'What is your approximate annual household income?',
          type: 'select',
          required: true,
          options: ['Under $25,000', '$25,000 - $49,999', '$50,000 - $74,999', '$75,000 - $99,999', '$100,000 - $149,999', '$150,000 - $199,999', '$200,000+']
        },
        {
          id: 'savings',
          title: 'Emergency Savings',
          description: 'How much do you have in emergency savings?',
          type: 'select',
          required: true,
          options: ['Less than $1,000', '$1,000 - $4,999', '$5,000 - $9,999', '$10,000 - $24,999', '$25,000 - $49,999', '$50,000+']
        },
        {
          id: 'insurance',
          title: 'Insurance Coverage',
          description: 'What types of insurance do you currently have? (Check all that apply)',
          type: 'multiselect',
          required: true,
          options: ['Health Insurance', 'Life Insurance', 'Disability Insurance', 'Long-term Care Insurance', 'None of the above']
        },
        {
          id: 'retirement_savings',
          title: 'Retirement Savings',
          description: 'How would you rate your retirement savings progress?',
          type: 'select',
          required: true,
          options: ['Well on track', 'Somewhat on track', 'Behind schedule', 'Significantly behind', 'No retirement savings yet']
        },
        {
          id: 'property_ownership',
          title: 'Property Ownership',
          description: 'Do you own your primary residence?',
          type: 'select',
          required: true,
          options: ['Yes, fully paid off', 'Yes, with mortgage', 'No, I rent', 'Living with family/friends']
        }
      ]
    }
  ];

  const handleInputChange = (questionId: string, value: any) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleMultiSelectChange = (questionId: string, option: string) => {
    setResponses(prev => {
      const currentValues: string[] = prev[questionId] || [];
      const updatedValues = currentValues.includes(option)
        ? currentValues.filter(val => val !== option)
        : [...currentValues, option];
      return {
        ...prev,
        [questionId]: updatedValues
      };
    });
  };

  const nextStep = () => {
    if (currentStep < surveySteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const submitSurvey = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await axios.post(`${API_BASE_URL}/surveys`, responses);
      console.log('Survey submitted successfully:', response.data);
      setIsSubmitted(true);
    } catch (error: any) {
      console.error('Error submitting survey:', error);
      setError(error.response?.data?.error || 'Failed to submit survey. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetSurvey = () => {
    setCurrentStep(0);
    setResponses({});
    setIsSubmitted(false);
    setError(null);
    setShowStats(false);
    setStats(null);
  };

  const loadStats = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/stats`);
      setStats(response.data);
      setShowStats(true);
    } catch (error) {
      console.error('Error loading stats:', error);
      setError('Failed to load statistics');
    }
  };

  const testConnection = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/health`);
      alert(`✅ Backend Connected!\n\nStatus: ${response.data.status}\nMessage: ${response.data.message}\nTime: ${response.data.timestamp}`);
    } catch (error) {
      alert('❌ Backend connection failed! Make sure the backend server is running on http://localhost:5000');
    }
  };

  if (showStats && stats) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <BarChart3 className="w-8 h-8 text-blue-600" />
                <h1 className="text-3xl font-bold text-gray-800">Survey Statistics</h1>
              </div>
              <button
                onClick={() => setShowStats(false)}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Back to Survey
              </button>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-blue-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Total Surveys</h3>
                <p className="text-3xl font-bold text-blue-600">
                  {stats.totalSurveys?.[0]?.count || 0}
                </p>
              </div>
              
              <div className="bg-green-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Average Age</h3>
                <p className="text-3xl font-bold text-green-600">
                  {stats.avgAge?.[0]?.avg_age ? Math.round(stats.avgAge[0].avg_age) : 'N/A'}
                </p>
              </div>
              
              <div className="bg-purple-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Gender Distribution</h3>
                <div className="space-y-2">
                  {stats.genderDistribution?.map((item: any, index: number) => (
                    <div key={index} className="flex justify-between">
                      <span className="text-gray-600">{item.gender}:</span>
                      <span className="font-semibold text-purple-600">{item.count}</span>
                    </div>
                  )) || <p className="text-gray-500">No data available</p>}
                </div>
              </div>
              
              <div className="bg-orange-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Health Distribution</h3>
                <div className="space-y-2">
                  {stats.healthDistribution?.map((item: any, index: number) => (
                    <div key={index} className="flex justify-between">
                      <span className="text-gray-600">{item.overall_health}:</span>
                      <span className="font-semibold text-orange-600">{item.count}</span>
                    </div>
                  )) || <p className="text-gray-500">No data available</p>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-4">Thank You!</h1>
            <p className="text-lg text-gray-600 mb-8">
              Your intake form has been submitted successfully and saved to our database. We'll use this information to provide you with personalized long-term care recommendations.
            </p>
            
            <div className="bg-gray-50 rounded-lg p-6 mb-8 text-left">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Your Responses Summary</h2>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {surveySteps.map((step, stepIndex) => (
                  <div key={stepIndex} className="border-b border-gray-200 pb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`${step.color} text-white p-1 rounded`}>
                        {step.icon}
                      </div>
                      <h3 className="font-medium text-gray-800">{step.category}</h3>
                    </div>
                    <div className="ml-8 space-y-2">
                      {step.questions.map(question => (
                        <div key={question.id} className="text-sm">
                          <span className="text-gray-600">{question.title}: </span>
                          <span className="text-gray-800 font-medium">
                            {Array.isArray(responses[question.id]) 
                              ? responses[question.id].join(', ') 
                              : responses[question.id] || 'Not answered'
                            }
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex gap-4 justify-center">
              <button
                onClick={resetSurvey}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Start New Survey
              </button>
              <button
                onClick={loadStats}
                className="bg-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-purple-700 transition-colors"
              >
                View Statistics
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentStepData = surveySteps[currentStep];
  const progress = ((currentStep + 1) / surveySteps.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Waterlily Care Assessment</h1>
          <p className="text-lg text-gray-600">Help us understand your needs for personalized long-term care planning</p>
          
          {/* Connection Test Button */}
          <div className="mt-4">
            <button
              onClick={testConnection}
              className="flex items-center gap-2 mx-auto px-4 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors text-sm"
            >
              <Database className="w-4 h-4" />
              Test Backend Connection
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            <p className="font-medium">Error: {error}</p>
          </div>
        )}

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">Progress</span>
            <span className="text-sm text-gray-600">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Step Navigation */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-4">
            {surveySteps.map((step, index) => (
              <div key={index} className="flex items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                  index === currentStep ? step.color + ' text-white' :
                  index < currentStep ? 'bg-green-500 text-white' :
                  'bg-gray-200 text-gray-400'
                }`}>
                  {index < currentStep ? <CheckCircle className="w-6 h-6" /> : step.icon}
                </div>
                {index < surveySteps.length - 1 && (
                  <div className={`w-8 h-0.5 ${index < currentStep ? 'bg-green-500' : 'bg-gray-200'}`}></div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Survey Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className={`${currentStepData.color} text-white p-2 rounded-lg`}>
              {currentStepData.icon}
            </div>
            <h2 className="text-2xl font-bold text-gray-800">{currentStepData.category}</h2>
          </div>

          <div className="space-y-6">
            {currentStepData.questions.map(question => (
              <div key={question.id} className="border-b border-gray-100 pb-6">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    {question.title}
                    {question.required && <span className="text-red-500 ml-1">*</span>}
                  </h3>
                  <p className="text-gray-600">{question.description}</p>
                </div>

                {question.type === 'text' && (
                  <input
                    type="text"
                    value={responses[question.id] || ''}
                    onChange={(e) => handleInputChange(question.id, e.target.value)}
                    placeholder={question.placeholder}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                )}

                {question.type === 'number' && (
                  <input
                    type="number"
                    value={responses[question.id] || ''}
                    onChange={(e) => handleInputChange(question.id, e.target.value)}
                    placeholder={question.placeholder}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                )}

                {question.type === 'select' && (
                  <select
                    value={responses[question.id] || ''}
                    onChange={(e) => handleInputChange(question.id, e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select an option...</option>
                    {question.options?.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                )}

                {question.type === 'multiselect' && (
                  <div className="space-y-2">
                    {question.options?.map(option => (
                      <label key={option} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded cursor-pointer">
                        <input
                          type="checkbox"
                          checked={(responses[question.id] || []).includes(option)}
                          onChange={() => handleMultiSelectChange(question.id, option)}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <span className="text-gray-700">{option}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between items-center mt-8">
            <button
              onClick={prevStep}
              disabled={currentStep === 0}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                currentStep === 0 
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>

            {currentStep === surveySteps.length - 1 ? (
              <button
                onClick={submitSurvey}
                disabled={isLoading}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                  isLoading
                  ? 'bg-gray-400 text-white cursor-not-allowed'
                  : 'bg-green-600 text-white hover:bg-green-700'
                }`}
              >
                {isLoading ? 'Submitting...' : 'Submit Survey'}
                <CheckCircle className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={nextStep}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Step Indicator */}
        <div className="text-center mt-6 text-sm text-gray-500">
          Step {currentStep + 1} of {surveySteps.length}
        </div>
      </div>
    </div>
  );
};

export default WaterlilySurvey;
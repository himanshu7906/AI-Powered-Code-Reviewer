import { useState } from 'react'
import Markdown from "react-markdown"
import axios from 'axios'
import { LoaderCircle, ClipboardList, Lightbulb } from 'lucide-react';
import './App.css'; 

const makeApiCallWithRetry = async (url, payload, retries = 3, delay = 1000) => {
    for (let i = 0; i < retries; i++) {
        try {
            const response = await axios.post(url, payload);
            return response;
        } catch (error) {
            if (i === retries - 1) {
                throw error;
            }

            await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
        }
    }
};

function App() {

  const [ code, setCode ] = useState(`function calculateFibonacci(n) {
    // Basic function to calculate the Nth Fibonacci number
    if (n <= 1) {
        return n;
    }
    // This recursive approach is highly inefficient for large N, as it re-calculates 
    // the same values repeatedly. This is O(2^n) complexity.
    return calculateFibonacci(n - 1) + calculateFibonacci(n - 2);
}

const result = calculateFibonacci(10);
console.log("The 10th fib number is:", result);
// AI Reviewer: Please suggest a more efficient, non-recursive (O(n) or O(log n)) solution.`);

  const [ review, setReview ] = useState(``)
  const [ isLoading, setIsLoading ] = useState(false)
  const [ error, setError ] = useState(null)
  
  async function reviewCode() {
    setIsLoading(true);
    setError(null);
    setReview('');

    // Backend endpoint 
    const apiUrl = 'http://localhost:3000/ai/get-review'; 
    
    try {
        const response = await makeApiCallWithRetry(apiUrl, { code });
        setReview(response.data);
    } catch (err) {
        console.error("Code Review Error:", err);
        setError("Failed to fetch review. Please ensure the backend is running at 'http://localhost:3000'.");
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="app-title">
          <ClipboardList className="header-icon" />
        AI Code Reviewer
        </h1>
        <p className="app-subtitle">Paste your code and let AI suggest improvements.</p>
      </header>

      <main className="main-content">
        
        {/* === Left Panel: Code Editor and Button === */}
        <div className="panel">
          <h2 className="panel-heading">
             <Lightbulb className="heading-icon source-icon" />
             Source Code
          </h2>
          <div className="editor-container">
            <textarea
                value={code}
                onChange={e => setCode(e.target.value)}
                placeholder="// Paste your code here..."
                className="code-editor"
            />

            {/* Review Button */}
            <button
              onClick={reviewCode}
              disabled={isLoading || !code.trim()}
              className="review-button"
            >
              {isLoading ? (
                <span className="loading-span">
                  <LoaderCircle className="loading-icon" />
                  Analyzing Code...
                </span>
              ) : (
                'Get AI Review'
              )}
            </button>
          </div>
        </div>
        
        {/* === Right Panel: Review Output === */}
        <div className="panel">
          <h2 className="panel-heading">
            <ClipboardList className="heading-icon review-icon" />
            AI Review & Suggestions
          </h2>
          <div className="editor-container review-output">
            {error && (
                <div className="error-box">
                    <p className="bold">Error:</p>
                    <p>{error}</p>
                    <p className='small'>Please check your network connection and the status of your local server.</p>
                </div>
            )}
            {!review && !isLoading && !error && (
                <div className="placeholder-box">
                    <p className="large">Review results will appear here after you click "Get AI Review".</p>
                    <p className="small">The AI will provide actionable feedback and code improvements.</p>
                </div>
            )}
            
            {review && (
                <div className="markdown-content">
                    <Markdown>{review}</Markdown>
                </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default App;
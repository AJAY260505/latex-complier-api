import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

const templates = {
  "Intern Resume": `\\documentclass{article}
\\begin{document}
\\section*{Intern Resume}
Name: Your Name \\\\
Applying for: Google Summer Internship \\\\
Skills: Python, C++, LaTeX
\\end{document}`,

  "Developer Resume": `\\documentclass{article}
\\begin{document}
\\section*{Developer Resume}
Name: Your Name \\\\
Role: Full Stack Developer \\\\
Projects: AI Resume Builder, Portfolio Website
\\end{document}`
};

function App() {
  const [latexCode, setLatexCode] = useState('');
  const [compiledPdfUrl, setCompiledPdfUrl] = useState(null);
  const [aiPrompt, setAiPrompt] = useState('');
  const [status, setStatus] = useState('');
  const [history, setHistory] = useState([]);
  const [uploadedFile, setUploadedFile] = useState(null);

  const handleTemplateSelect = (templateName) => {
    const code = templates[templateName];
    setLatexCode(code);
    setHistory((prev) => [...prev, code]);
  };

  const handleCompile = async () => {
    setStatus('Compiling...');
    try {
      const res = await axios.post(
        'http://localhost:4000/compile-text',
        { tex: latexCode },
        { responseType: 'blob' }
      );

      const url = URL.createObjectURL(res.data);
      setCompiledPdfUrl(url);
      setStatus('✅ Compiled successfully');
    } catch (err) {
      setStatus('❌ Compile Error: ' + err.message);
    }
  };

  const handleAIEdit = async () => {
    setStatus('Asking AI...');
    try {
      const res = await axios.post('http://localhost:4000/ai-edit', {
        tex: latexCode,
        prompt: aiPrompt,
      });

      const edited = res.data.edited_tex;

      // Extract latex from inside ```
      const match = edited.match(/```latex\\n?([\s\S]*?)```/);
      const newCode = match ? match[1].trim() : edited;

      setLatexCode(newCode);
      setHistory((prev) => [...prev, newCode]);
      setStatus('✅ AI edit applied');
    } catch (err) {
      setStatus('❌ AI Error: ' + err.message);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    setUploadedFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setLatexCode(reader.result);
    };
    reader.readAsText(file);
  };

  const rollbackHistory = (index) => {
    const code = history[index];
    setLatexCode(code);
    setStatus(`🔄 Rolled back to version ${index + 1}`);
  };

  return (
    <div className="app">
      <h1>📝 LaTeX Resume AI Microservice</h1>

      <div className="section">
        <h2>🎮 LaTeX Playground</h2>
        <textarea
          rows="12"
          value={latexCode}
          onChange={(e) => setLatexCode(e.target.value)}
          placeholder="Type or paste LaTeX code..."
        ></textarea>
      </div>

      <div className="section">
        <h2>📁 Templates</h2>
        {Object.keys(templates).map((templateName) => (
          <button key={templateName} onClick={() => handleTemplateSelect(templateName)}>
            {templateName}
          </button>
        ))}
      </div>

      <div className="section">
        <h2>🤖 AI Assistant</h2>
        <input
          type="text"
          value={aiPrompt}
          onChange={(e) => setAiPrompt(e.target.value)}
          placeholder="e.g. Create a resume for Google Summer Internship"
        />
        <button onClick={handleAIEdit}>💡 Ask AI to Fix Code</button>
      </div>

      <div className="section">
        <h2>📤 Upload .tex File</h2>
        <input type="file" accept=".tex" onChange={handleUpload} />
      </div>

      <div className="section">
        <h2>📄 Output PDF</h2>
        <button onClick={handleCompile}>🚀 Compile to PDF</button>
        <p>ℹ️ Status: {status}</p>
        {compiledPdfUrl && (
          <iframe src={compiledPdfUrl} title="Output PDF" width="100%" height="500px"></iframe>
        )}
      </div>

      <div className="section">
        <h2>🕘 Resume History</h2>
        {history.map((_, idx) => (
          <button key={idx} onClick={() => rollbackHistory(idx)}>
            🔄 Rollback to Version {idx + 1}
          </button>
        ))}
      </div>
    </div>
  );
}

export default App;

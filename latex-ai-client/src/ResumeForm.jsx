// ResumeForm.jsx
import { useState } from 'react';

function ResumeForm({ onGenerateLatex }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [summary, setSummary] = useState('');
  const [education, setEducation] = useState('');
  const [skills, setSkills] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    const latex = `
\\documentclass{article}
\\usepackage[margin=1in]{geometry}
\\begin{document}

\\centerline{\\Large\\bf ${name}}
\\centerline{${email}}

\\section*{Summary}
${summary}

\\section*{Education}
${education}

\\section*{Skills}
${skills}

\\end{document}
    `;
    onGenerateLatex(latex);
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>📝 Build Your Resume</h2>
      <label>
        Name:
        <input value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <br />
      <label>
        Email:
        <input value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <br />
      <label>
        Summary:
        <textarea value={summary} onChange={(e) => setSummary(e.target.value)} />
      </label>
      <br />
      <label>
        Education:
        <textarea value={education} onChange={(e) => setEducation(e.target.value)} />
      </label>
      <br />
      <label>
        Skills:
        <textarea value={skills} onChange={(e) => setSkills(e.target.value)} />
      </label>
      <br />
      <button type="submit">🎨 Generate LaTeX</button>
    </form>
  );
}

export default ResumeForm;

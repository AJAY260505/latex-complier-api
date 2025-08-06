// src/templates.js

export const templates = {
  'Simple Resume': `
\\documentclass{article}
\\usepackage[margin=1in]{geometry}
\\begin{document}

\\centerline{\\Large\\bf Your Name}
\\centerline{your.email@example.com \\quad | \\quad +91-1234567890}

\\section*{Education}
\\textbf{Your College}, B.Tech in Something \\\\
Month YYYY – Month YYYY

\\section*{Experience}
\\textbf{Company Name}, Role \\\\
Month YYYY – Present \\\\
\\begin{itemize}
  \\item Describe your work here.
  \\item Another bullet point.
\\end{itemize}

\\section*{Skills}
Python, JavaScript, LaTeX, Git

\\end{document}
`,

  'Modern Resume': `
\\documentclass[10pt]{article}
\\usepackage[a4paper,margin=1in]{geometry}
\\usepackage{enumitem}
\\usepackage{titlesec}

\\titleformat{\\section}{\\large\\bfseries}{}{0em}{}

\\begin{document}

\\centerline{\\LARGE Your Name}
\\centerline{\\small your.email@example.com \\quad | \\quad +91-1234567890}

\\section*{Education}
\\textbf{Your University} \\\\
B.Tech in Something \\\\
Month YYYY -- Month YYYY

\\section*{Projects}
\\textbf{AI Resume Builder} -- A tool to generate resumes using LaTeX and AI.

\\section*{Skills}
Python \\textbullet{} JavaScript \\textbullet{} React \\textbullet{} Docker

\\end{document}
`,
};

// server.js
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';
import fetch from 'node-fetch';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// === Middleware ===
app.use(cors());
app.use(express.json());

const upload = multer({ dest: 'uploads/' });

// === Utils ===
const createTempDir = (base = 'compiled') => {
  const id = uuidv4();
  const dir = path.resolve(`${base}/${id}`);
  fs.mkdirSync(dir, { recursive: true });
  return { dir, id };
};

// === Compile from file ===
app.post('/compile', upload.single('texFile'), (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ error: 'Missing .tex file upload' });

  const { dir: outputDir } = createTempDir();
  const texPath = path.resolve(file.path);
  const command = `tectonic -o ${outputDir} ${texPath}`;

  exec(command, (err, stdout, stderr) => {
    if (err) {
      console.error('❌ LaTeX Compile Error:', stderr);
      return res.status(500).json({ error: 'LaTeX compilation failed', stderr });
    }

    const pdfFile = fs.readdirSync(outputDir).find(f => f.endsWith('.pdf'));
    if (!pdfFile) return res.status(500).json({ error: 'PDF not generated' });

    res.sendFile(path.resolve(path.join(outputDir, pdfFile)));
  });
});

// === Compile from LaTeX text ===
app.post('/compile-text', async (req, res) => {
  const { tex } = req.body;
  if (!tex) return res.status(400).json({ error: 'Missing tex code' });

  const { dir: workDir } = createTempDir();
  const texPath = path.join(workDir, 'resume.tex');
  fs.writeFileSync(texPath, tex);

  const command = `tectonic -o ${workDir} ${texPath}`;

  exec(command, (err, stdout, stderr) => {
    if (err) {
      console.error('❌ Compilation Error:', stderr);
      return res.status(500).send(`Compilation failed:\n${stderr}`);
    }

    const pdfPath = path.join(workDir, 'resume.pdf');
    if (!fs.existsSync(pdfPath)) return res.status(500).send('PDF not generated');

    res.contentType('application/pdf');
    res.sendFile(pdfPath);
  });
});

// === AI-Powered LaTeX Editing (Gemini) ===
app.post('/ai-edit', async (req, res) => {
  const { tex, prompt } = req.body;
  if (!tex || !prompt) return res.status(400).json({ error: 'Missing tex or prompt' });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Gemini API Key missing' });

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{
              text:
`You are an expert LaTeX assistant.
Modify the following LaTeX code based on this prompt: "${prompt}"

Only return the modified LaTeX code inside triple backticks like so:

\`\`\`latex
... your code ...
\`\`\`

LaTeX Code:
${tex}`
            }]
          }
        ]
      })
    });

    const data = await response.json();

    const edited = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!edited) {
      console.warn('⚠️ Gemini response was empty or malformed:', data);
      return res.status(500).json({ error: 'Gemini response was empty or malformed' });
    }

    res.json({ edited_tex: edited });

  } catch (err) {
    console.error('❌ Gemini AI Request Failed:', err);
    res.status(500).json({ error: 'Gemini AI Edit Failed' });
  }
});

// === Health Check ===
app.get('/', (req, res) => {
  res.send('✅ LaTeX AI Microservice Running');
});

// === Start Server ===
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

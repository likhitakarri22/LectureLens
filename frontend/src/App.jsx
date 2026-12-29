import { useEffect, useId, useState } from 'react'
import mermaid from 'mermaid'
import './App.css'

mermaid.initialize({
  startOnLoad: false,
  securityLevel: 'strict',
  suppressErrorRendering: true,
  theme: 'default',
})

function MermaidDiagram({ chart }) {
  const id = useId()
  const [svg, setSvg] = useState('')
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function renderChart() {
      if (!chart?.trim()) {
        setError(true)
        return
      }

      try {
        const result = await mermaid.render(
          `diagram-${id.replace(/[^a-zA-Z0-9]/g, '')}`,
          chart
        )

        if (!cancelled) {
          setSvg(result.svg)
          setError(false)
        }
      } catch (err) {
        console.error('Diagram rendering failed:', err)
        if (!cancelled) setError(true)
      }
    }

    renderChart()

    return () => {
      cancelled = true
    }
  }, [chart, id])

  if (error) {
    return (
      <div className="diagram-fallback">
        <p>This diagram could not be displayed visually.</p>
        <pre>{chart}</pre>
      </div>
    )
  }

  return (
    <div
      className="diagram-canvas"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

function NotesTable({ table }) {
  if (
    !table ||
    !Array.isArray(table.columns) ||
    !Array.isArray(table.rows) ||
    !table.columns.length
  ) {
    return null
  }

  return (
    <div className="notes-table-wrapper">
      <h5>{table.title || 'Numerical Table'}</h5>

      {table.description && <p>{table.description}</p>}

      <div style={{ overflowX: 'auto' }}>
        <table className="notes-data-table">
          <thead>
            <tr>
              {table.columns.map((column, index) => (
                <th key={index}>{String(column ?? '')}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {table.rows.map((row, rowIndex) => {
              const values = Array.isArray(row)
                ? row
                : [
                    row.label ?? '',
                    ...(Array.isArray(row.values)
                      ? row.values
                      : Object.values(row)),
                  ]

              return (
                <tr key={rowIndex}>
                  {values.map((value, valueIndex) => (
                    <td key={valueIndex}>
                      {String(value ?? '')}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function FormulaCard({ formula }) {
  if (!formula) return null

  return (
    <article className="formula-card">
      <h5>{formula.name || 'Formula'}</h5>

      {formula.expression && (
        <div className="formula-expression">
          {formula.expression}
        </div>
      )}

      {formula.explanation && <p>{formula.explanation}</p>}
      {formula.when_used && <p><strong>When to use:</strong> {formula.when_used}</p>}
      {formula.example && <p><strong>Example:</strong> {formula.example}</p>}

      {Array.isArray(formula.variables) &&
        formula.variables.length > 0 && (
          <ul>
            {formula.variables.map((variable, index) => (
              <li key={index}>
                {typeof variable === 'string'
                  ? variable
                  : `${variable.name || ''}: ${variable.meaning || variable.description || ''}`}
              </li>
            ))}
          </ul>
        )}
    </article>
  )
}

function WorkedExample({ example }) {
  if (!example) return null

  return (
    <article className="worked-example">
      <h5>{example.title || 'Worked Example'}</h5>

      {example.problem && (
        <p>
          <strong>Problem:</strong> {example.problem}
        </p>
      )}

      {Array.isArray(example.steps) &&
        example.steps.map((step, index) => (
          <div className="worked-step" key={index}>
            <strong>Step {index + 1}: {step.description}</strong>

            {step.reasoning && <p>{step.reasoning}</p>}

            {step.calculation && (
              <div className="calculation-line">
                {step.calculation}
              </div>
            )}

            {step.result && (
              <p>
                <strong>Result:</strong> {step.result}
              </p>
            )}
          </div>
        ))}

      <NotesTable table={example.table} />

      {example.final_answer && (
        <div className="worked-final-answer">
          <strong>Final Answer:</strong> {example.final_answer}
        </div>
      )}
    </article>
  )
}

function TextList({ title, items }) {
  if (!items?.length) return null

  return (
    <div className="note-block">
      {title && <h5>{title}</h5>}
      <ul>
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

function VideoFigures({ section, timestampUrl }) {
  return (
    <>
      {section.figures?.length > 0 && (
        <div className="note-block">
          <h5>From the video</h5>
          {section.figures.map((figure) => (
            <figure className="video-figure" key={figure.timestamp}>
              <img src={figure.image} alt={`Video at ${figure.timestamp}`} loading="lazy" />
              <figcaption>
                <a href={timestampUrl(figure.timestamp)} target="_blank" rel="noreferrer">
                  ▶ {figure.timestamp}
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </>
  )
}

function SectionExtras({ section, timestampUrl }) {
  return (
    <>
      {section.definitions?.map((item, index) => (
        <p key={index}>
          <strong>{item.term}:</strong> {item.definition}
        </p>
      ))}

      {section.algorithms?.map((algorithm, index) => (
        <article className="worked-example" key={index}>
          <h5>{algorithm.name}</h5>
          {algorithm.explanation && <p>{algorithm.explanation}</p>}
          {algorithm.steps?.length > 0 && (
            <ol>
              {algorithm.steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          )}
          {algorithm.pseudocode && <pre className="code-block">{algorithm.pseudocode}</pre>}
          {algorithm.time_complexity && <p><strong>Time:</strong> {algorithm.time_complexity}</p>}
          {algorithm.space_complexity && <p><strong>Space:</strong> {algorithm.space_complexity}</p>}
        </article>
      ))}

      {section.code_blocks?.map((block, index) => (
        <div className="note-block" key={index}>
          <h5>{block.title || block.language || 'Code'}</h5>
          <pre className="code-block"><code>{block.code}</code></pre>
          {block.explanation && <p>{block.explanation}</p>}
        </div>
      ))}

      {section.diagrams?.map((diagram, index) => (
        <div className="generated-diagram" key={index}>
          <h4>📊 {diagram.title}</h4>
          {diagram.description && <p>{diagram.description}</p>}
          {diagram.mermaid && <MermaidDiagram chart={diagram.mermaid} />}
          <p className="source-note">
            {diagram.source}
            {diagram.timestamp && (
              <> at <a href={timestampUrl(diagram.timestamp)} target="_blank" rel="noreferrer">{diagram.timestamp}</a></>
            )}
          </p>
        </div>
      ))}

      <TextList title="Common mistakes" items={section.common_mistakes} />
      <TextList title="Additional context (not from the lecture)" items={section.supplementary} />
      <TextList title="Unclear or missing" items={section.unclear} />
    </>
  )
}

function App() {
  const [videoUrl, setVideoUrl] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [notes, setNotes] = useState(null)
  const [notesUrl, setNotesUrl] = useState('')
  const [activeQuestions, setActiveQuestions] = useState({})

  async function handleSubmit(e) {
    e.preventDefault()

    if (!videoUrl.trim()) {
      setMessage('Please paste a YouTube lecture link.')
      return
    }

    if (
      !videoUrl.includes('youtube.com/') &&
      !videoUrl.includes('youtu.be/')
    ) {
      setMessage('Please enter a valid YouTube link.')
      return
    }

    setLoading(true)
    setMessage('')
    setNotes(null)
    setActiveQuestions({})

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001'}/generate-notes`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ url: videoUrl.trim() }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          typeof data.detail === 'string'
            ? data.detail
            : 'Unable to generate notes. Please try again.'
        )
      }

      if (!data.notes) {
        throw new Error('The server returned no notes.')
      }

      setNotesUrl(videoUrl.trim())
      setNotes(data.notes)
      setMessage('Your study notes are ready!')

      setTimeout(() => {
        document
          .getElementById('generated-notes')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 200)
    } catch (error) {
      console.error(error)
      setMessage(
        error instanceof TypeError
          ? 'Unable to reach the backend. Is it running on port 8001?'
          : error.message ||
        'Unable to connect to LectureLens. Please check your backend.'
      )
    } finally {
      setLoading(false)
    }
  }

  function getTimestampUrl(timestamp) {
    try {
      const url = new URL(notesUrl)
      const parts = String(timestamp || '00:00').split(':').map(Number)

      let seconds = 0

      if (parts.length === 3) {
        seconds = parts[0] * 3600 + parts[1] * 60 + parts[2]
      } else if (parts.length === 2) {
        seconds = parts[0] * 60 + parts[1]
      } else {
        seconds = parts[0] || 0
      }

      url.searchParams.set('t', `${seconds}s`)
      return url.toString()
    } catch {
      return notesUrl
    }
  }

  function toggleQuestion(index) {
    setActiveQuestions((previous) => ({
      ...previous,
      [index]: !previous[index],
    }))
  }

  function handleNewLecture() {
    setNotes(null)
    setMessage('')
    setVideoUrl('')
    setActiveQuestions({})
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function renderTables(tables) {
    if (!Array.isArray(tables) || tables.length === 0) return null

    return tables.map((table, index) => (
      <NotesTable table={table} key={index} />
    ))
  }

  function renderFormulas(formulas) {
    if (!Array.isArray(formulas) || formulas.length === 0) return null

    return (
      <div className="formula-list">
        {formulas.map((formula, index) => (
          <FormulaCard formula={formula} key={index} />
        ))}
      </div>
    )
  }

  function renderExamples(examples) {
    if (!Array.isArray(examples) || examples.length === 0) return null

    return (
      <div className="worked-examples-list">
        {examples.map((example, index) => (
          <WorkedExample example={example} key={index} />
        ))}
      </div>
    )
  }

  return (
    <div className="app">
      <header className="navbar">
        <a href="#home" className="brand">
          <svg className="brand-icon" viewBox="0 0 48 48" fill="none">
            <path d="M3 15L24 4L45 15L24 26L3 15Z" fill="#851B35" />
            <path d="M10 20V30C18 38 30 38 38 30V20L24 27L10 20Z" fill="#851B35" />
            <path d="M45 15V30" stroke="#851B35" strokeWidth="2.5" />
            <circle cx="45" cy="32" r="2" fill="#851B35" />
          </svg>
          <span>Lecture<span className="brand-accent">Lens</span></span>
        </a>

        <nav className="nav-links">
          <a href="#home" className="active">Home</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#about">About</a>
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="hero-badge">
              <span>✦</span>
              Turn YouTube Lectures into Clear, Structured Notes
            </div>

            <h1>
              Learn Faster with
              <br />
              <span className="hero-title-accent">LectureLens</span>
            </h1>

            <p className="hero-description">
              Paste a YouTube lecture link and get AI-generated notes with
              topics, key points, definitions, examples and diagrams.
            </p>

            <form className="url-form" onSubmit={handleSubmit}>
              <div className="input-wrapper">
                <svg viewBox="0 0 24 24" className="link-icon" fill="none">
                  <path
                    d="M10 13.5L14 9.5M8 15.5L6.5 17A4 4 0 0 1 1 11.5L6 6.5A4 4 0 0 1 11.5 6M16 8.5L17.5 7A4 4 0 0 1 23 12.5L18 17.5A4 4 0 0 1 12.5 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>

                <input
                  type="url"
                  placeholder="Paste YouTube link here..."
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  disabled={loading}
                />
              </div>

              <button type="submit" disabled={loading}>
                <span className="button-document">▤</span>
                {loading ? 'Generating...' : 'Generate Notes'}
              </button>
            </form>

            {message && (
              <p
                className="form-message"
                style={{
                  color: notes ? '#16834a' : '#851b35',
                  overflowWrap: 'anywhere',
                }}
                role="status"
              >
                {message}
              </p>
            )}

            {loading && (
              <p className="support-text">
                ✦ Extracting transcript and preparing your study notes...
                Please wait.
              </p>
            )}

            <p className="support-text">
              Supports YouTube educational lectures, tutorials and courses
            </p>
          </div>

          <div className="hero-visual">
            <div className="laptop">
              <div className="laptop-screen">
                <div className="screen-camera"></div>

                <div className="youtube-page">
                  <div className="youtube-header">
                    <div className="youtube-logo">
                      <span className="youtube-play">▶</span>
                      <strong>YouTube</strong>
                    </div>
                    <div className="youtube-search"><span>⌕</span></div>
                    <div className="youtube-dots">
                      <i></i><i></i><i></i>
                    </div>
                  </div>

                  <div className="youtube-layout">
                    <div className="youtube-main">
                      <div className="lecture-video">
                        <h3>Introduction to<br />Machine Learning</h3>

                        <div className="lecture-video-bottom">
                          <svg viewBox="0 0 190 115" className="neural-diagram">
                            <g stroke="#e4e7ed" strokeWidth="1.5" fill="none">
                              <path d="M35 38L75 20L115 38L155 20" />
                              <path d="M35 38L75 65L115 38L155 65" />
                              <path d="M35 90L75 65L115 90L155 65" />
                              <path d="M75 20L75 65L75 105" />
                              <path d="M115 38L115 90" />
                              <path d="M35 90L75 105L115 90L155 65" />
                            </g>
                            <g fill="#20232c" stroke="#ffffff" strokeWidth="1.5">
                              <circle cx="35" cy="38" r="7" />
                              <circle cx="35" cy="90" r="7" />
                              <circle cx="75" cy="20" r="7" />
                              <circle cx="75" cy="65" r="7" />
                              <circle cx="75" cy="105" r="7" />
                              <circle cx="115" cy="38" r="7" />
                              <circle cx="115" cy="90" r="7" />
                              <circle cx="155" cy="20" r="7" />
                              <circle cx="155" cy="65" r="7" />
                            </g>
                          </svg>

                          <div className="video-topics">
                            <strong>Topics:</strong>
                            <span>1. What is ML?</span>
                            <span>2. Types of learning</span>
                            <span>3. Real-world applications</span>
                          </div>
                        </div>
                      </div>

                      <div className="video-controls">
                        <span>▶</span>
                        <span>◖</span>
                        <div className="progress-track">
                          <div className="progress-fill"></div>
                        </div>
                        <span className="video-time">12:34 / 45:20</span>
                        <strong>CC</strong>
                        <span>⚙</span>
                        <span>⛶</span>
                      </div>

                      <div className="video-details">
                        <i></i><i></i><i></i>
                      </div>
                    </div>

                    <div className="youtube-sidebar">
                      <div className="side-thumbnail"></div>
                      <div className="side-thumbnail"></div>
                      <div className="side-thumbnail"></div>
                      <div className="side-thumbnail"></div>
                      <div className="side-thumbnail"></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="laptop-hinge"></div>
              <div className="laptop-base">
                <div className="trackpad"></div>
              </div>
            </div>

            <aside className="notes-panel">
              <div className="notes-header">
                <div className="notes-header-icon">▤</div>
                <h3>AI Generated Notes</h3>
              </div>

              <div className="notes-timeline">
                <div className="note-item">
                  <span className="timeline-dot"></span>
                  <span className="timestamp">00:00</span>
                  <div className="note-content">
                    <h4 className="pink-heading">Introduction</h4>
                    <ul>
                      <li>Overview of the topic and learning goals.</li>
                      <li>Why Machine Learning is important today.</li>
                    </ul>
                  </div>
                </div>

                <div className="note-item">
                  <span className="timeline-dot"></span>
                  <span className="timestamp">05:12</span>
                  <div className="note-content">
                    <h4 className="blue-heading">What is Machine Learning?</h4>
                    <ul>
                      <li><b>Definition:</b> Computers learn patterns from data without explicit programming.</li>
                      <li><b>Examples:</b> Spam detection, image recognition, recommendation systems.</li>
                    </ul>
                  </div>
                </div>

                <div className="note-item">
                  <span className="timeline-dot"></span>
                  <span className="timestamp">12:34</span>
                  <div className="note-content">
                    <h4 className="green-heading">Key Concepts</h4>
                    <ul>
                      <li><b>Data:</b> Input information used for training.</li>
                      <li><b>Model:</b> Learns patterns from data.</li>
                      <li><b>Training:</b> Process of learning from data.</li>
                      <li><b>Inference:</b> Making predictions on new data.</li>
                    </ul>
                  </div>
                </div>

                <div className="note-item">
                  <span className="timeline-dot"></span>
                  <span className="timestamp">20:18</span>
                  <div className="note-content">
                    <h4 className="yellow-heading">Example: Linear Regression</h4>
                    <p>
                      Predicts a continuous value by finding the best-fit line
                      through the data.
                    </p>

                    <div className="graph-area">
                      <div className="equation">y = θ₀ + θ₁x</div>
                      <svg viewBox="0 0 125 85" className="regression-graph">
                        <path d="M15 5V72H119" stroke="#17191e" strokeWidth="1.5" fill="none" />
                        <path d="M15 67L108 12" stroke="#2563eb" strokeWidth="2" fill="none" />
                        <g fill="#9b1c3d">
                          <circle cx="25" cy="57" r="2.5" />
                          <circle cx="36" cy="49" r="2.5" />
                          <circle cx="44" cy="56" r="2.5" />
                          <circle cx="52" cy="39" r="2.5" />
                          <circle cx="66" cy="42" r="2.5" />
                          <circle cx="74" cy="28" r="2.5" />
                          <circle cx="85" cy="34" r="2.5" />
                          <circle cx="94" cy="17" r="2.5" />
                          <circle cx="103" cy="23" r="2.5" />
                        </g>
                        <text x="4" y="10" fontSize="9" fill="#17191e">y</text>
                        <text x="117" y="83" fontSize="9" fill="#17191e">x</text>
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="note-item last-note">
                  <span className="timeline-dot"></span>
                  <span className="timestamp">32:45</span>
                  <div className="note-content">
                    <h4 className="purple-heading">Summary</h4>
                    <ul>
                      <li>Machine learning learns from data.</li>
                      <li>Useful for prediction and pattern recognition.</li>
                      <li>Common algorithms: linear regression, decision trees, neural networks.</li>
                    </ul>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {notes && (
          <section id="generated-notes" className="generated-notes">
            <div className="generated-header">
              <div>
                <span className="generated-eyebrow">YOUR STUDY MATERIAL</span>
                <h2>{notes.title || 'Your Lecture Notes'}</h2>
                {notes.subject && <p><strong>Subject:</strong> {notes.subject}</p>}
                <p>{notes.overview}</p>
                {notes.visual_analysis?.message && (
                  <p className="source-note">{notes.visual_analysis.message}</p>
                )}
                {notes.warnings?.map((warning, index) => (
                  <p className="note-warning" key={index}>{warning}</p>
                ))}
              </div>

              <button
                className="new-lecture-button"
                onClick={handleNewLecture}
                type="button"
              >
                + New Lecture
              </button>
            </div>

            <div className="result-card">
              <h3>📚 Lecture Topics &amp; Explanations</h3>

              {(notes.sections || []).map((section, index) => (
                <article className="generated-section" key={index}>
                  <h4>
                    {index + 1}. {section.heading}
                  </h4>

                  {section.timestamp && (
                    <a
                      href={getTimestampUrl(section.timestamp)}
                      target="_blank"
                      rel="noreferrer"
                      className="generated-timestamp"
                    >
                      ▶ {section.timestamp} — Watch this topic
                    </a>
                  )}

                  <VideoFigures section={section} timestampUrl={getTimestampUrl} />

                  <ul>
                    {(section.points || []).map((point, pointIndex) => (
                      <li key={pointIndex}>{point}</li>
                    ))}
                  </ul>

                  {renderTables(section.tables)}
                  {renderFormulas(section.formulas)}
                  {renderExamples(section.worked_examples)}

                  <SectionExtras section={section} timestampUrl={getTimestampUrl} />
                </article>
              ))}
            </div>

            {(notes.tables || []).length > 0 && (
              <div className="result-card">
                <h3>📊 Additional Numerical Tables</h3>
                {renderTables(notes.tables)}
              </div>
            )}

            {(notes.formulas || []).length > 0 && (
              <div className="result-card">
                <h3>∑ Important Formulas</h3>
                {renderFormulas(notes.formulas)}
              </div>
            )}

            {(notes.worked_examples || []).length > 0 && (
              <div className="result-card">
                <h3>✍️ Worked Examples</h3>
                {renderExamples(notes.worked_examples)}
              </div>
            )}

            {notes.key_concepts?.length > 0 && (
            <div className="result-card">
              <h3>💡 Key Concepts &amp; Definitions</h3>

              <div className="generated-concepts">
                {(notes.key_concepts || []).map((concept, index) => (
                  <article className="generated-concept" key={index}>
                    <h4>{concept.term}</h4>
                    <p>
                      <strong>Definition:</strong> {concept.definition}
                    </p>
                    {concept.example && (
                      <p>
                        <strong>Example:</strong> {concept.example}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>
            )}

            {notes.summary?.length > 0 && (
            <div className="result-card">
              <h3>📝 Quick Revision Summary</h3>
              <ul className="generated-summary">
                {(notes.summary || []).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
              <TextList title="Important topics" items={notes.revision?.topics} />
              <TextList title="Key facts" items={notes.revision?.facts} />
              <TextList title="Formulas" items={notes.revision?.formulas} />
              <TextList title="Algorithms" items={notes.revision?.algorithms} />
            </div>
            )}

            {notes.exam_questions?.length > 0 && (
            <div className="result-card">
              <h3>🎯 Exam Preparation</h3>
              <p className="exam-instruction">
                Click a question to reveal its answer.
              </p>

              {(notes.exam_questions || []).map((item, index) => (
                <article className="exam-question" key={index}>
                  <button
                    type="button"
                    onClick={() => toggleQuestion(index)}
                    aria-expanded={!!activeQuestions[index]}
                  >
                    <span>
                      <strong>Q{index + 1}.</strong> {item.question}
                    </span>
                    <span>{activeQuestions[index] ? '−' : '+'}</span>
                  </button>

                  {item.options?.length > 0 && (
                    <ol className="mcq-options" type="A">
                      {item.options.map((option, i) => (
                        <li key={i}>{option}</li>
                      ))}
                    </ol>
                  )}

                  {activeQuestions[index] && (
                    <div className="exam-answer">
                      <strong>Answer:</strong> {item.answer}
                      {item.explanation && <p>{item.explanation}</p>}
                    </div>
                  )}
                </article>
              ))}
            </div>
            )}

            <p className="generated-end">
              ✦ You've reached the end of your LectureLens study notes.
            </p>
          </section>
        )}

        <section className="features" id="features">
          <article className="feature-card">
            <div className="feature-icon">▤</div>
            <h3>Structured Notes</h3>
            <p>Get clear, topic-wise notes with key points and summaries.</p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">◷</div>
            <h3>Timestamps</h3>
            <p>See exactly when each topic is discussed in the video.</p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">♧</div>
            <h3>Definitions &amp; Examples</h3>
            <p>Understand concepts better with simple explanations and real examples.</p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">ϟ</div>
            <h3>Save Time</h3>
            <p>Skip the manual note-taking and focus on learning.</p>
          </article>
        </section>

        <section className="how-section" id="how-it-works">
          <h2>How It <span>Works</span></h2>
          <p className="how-subtitle">Get your notes in just 3 simple steps.</p>

          <div className="steps">
            <div className="step">
              <div className="step-icon">↗</div>
              <h3>1. Paste Link</h3>
              <p>Enter the YouTube video link</p>
            </div>

            <div className="step-arrow">⟶</div>

            <div className="step">
              <div className="step-icon">▤</div>
              <h3>2. Generate</h3>
              <p>Click the button to process</p>
            </div>

            <div className="step-arrow">⟶</div>

            <div className="step">
              <div className="step-icon">⇩</div>
              <h3>3. Get Notes</h3>
              <p>View and download your notes</p>
            </div>
          </div>
        </section>

        <section className="about-section" id="about">
          <h2>About <span>LectureLens</span></h2>
          <p>
            LectureLens helps students turn YouTube educational lectures
            into clear, structured study notes.
          </p>
        </section>
      </main>
    </div>
  )
}

export default App
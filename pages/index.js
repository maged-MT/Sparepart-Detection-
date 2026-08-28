import { useCallback, useRef, useState } from "react";

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      const base64 = dataUrl.split(",")[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function ConfidenceBar({ value, uncertain }) {
  const color = uncertain ? "#B4690E" : value >= 80 ? "#1F9254" : value >= 50 ? "#B4690E" : "#C0392B";
  return (
    <div className="confidence-track">
      <div
        className="confidence-fill"
        style={{ width: `${value}%`, background: color }}
      />
    </div>
  );
}

function Breadcrumb({ category, subcategory, part }) {
  return (
    <div className="breadcrumb">
      <span className="crumb">{category}</span>
      <span className="sep">›</span>
      <span className="crumb">{subcategory}</span>
      <span className="sep">›</span>
      <span className="crumb leaf">{part}</span>
    </div>
  );
}

export default function Home() {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileData, setFileData] = useState(null); // { base64, mimeType }
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const handleFile = useCallback(async (file) => {
    if (!file) return;
    setResult(null);
    setError(null);
    setPreviewUrl(URL.createObjectURL(file));
    const base64 = await fileToBase64(file);
    setFileData({ base64, mimeType: file.type });
  }, []);

  const onInputChange = (e) => handleFile(e.target.files?.[0]);

  const onDrop = (e) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files?.[0]);
  };

  const onClassify = async () => {
    if (!fileData) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: fileData.base64, mimeType: fileData.mimeType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Classification failed");
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPreviewUrl(null);
    setFileData(null);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="page">
      <header className="header">
        <h1>Spare Part Classifier</h1>
        <p className="subtitle">Upload a photo. The AI detects the part and places it in the category tree.</p>
      </header>

      <main className="card">
        {!previewUrl ? (
          <div
            className="dropzone"
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
          >
            <div className="dropzone-icon">📷</div>
            <p><strong>Click to upload</strong> or drag a photo here</p>
            <p className="hint">JPG or PNG, one part per photo</p>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={onInputChange}
              hidden
            />
          </div>
        ) : (
          <div className="preview-area">
            <img src={previewUrl} alt="Uploaded part" className="preview-img" />
            <div className="preview-actions">
              <button className="btn-primary" onClick={onClassify} disabled={loading}>
                {loading ? "Classifying…" : "Classify Part"}
              </button>
              <button className="btn-secondary" onClick={reset} disabled={loading}>
                Upload a different photo
              </button>
            </div>
          </div>
        )}

        {error && <div className="error-box">{error}</div>}

        {result && (
          <div className="result-box">
            <div className="result-header">
              <span className="result-label">Classification</span>
              <span className={`confidence-badge ${result.uncertain ? "uncertain" : ""}`}>
                {result.confidence}% confidence
              </span>
            </div>

            <Breadcrumb category={result.category} subcategory={result.subcategory} part={result.part} />
            <ConfidenceBar value={result.confidence} uncertain={result.uncertain} />

            {result.uncertain && (
              <p className="warn-text">
                Low confidence{result.validPath === false ? " — path did not match the taxonomy exactly" : ""}.
                This item should be routed to human review rather than auto-published.
              </p>
            )}

            {result.reasoning && <p className="reasoning">{result.reasoning}</p>}
          </div>
        )}
      </main>

      <footer className="footer">Prototype — classification tree is 3 levels: Category › Subcategory › Part</footer>
    </div>
  );
}

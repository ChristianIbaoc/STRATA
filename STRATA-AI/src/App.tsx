//Author: Christian Gabriel Ibaoc
//Written on May 11-12,2026
import { useState, useEffect, useRef } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import { PieChart } from "@mui/x-charts/PieChart";
import "./App.css";

const DEFAULT_PIE = [
  { label: "General Information", value: 0 },
  { label: "Pricing & Quotations", value: 0 },
  { label: "Technical Support", value: 0 },
  { label: "Project Consultation", value: 0 },
  { label: "Service Requests", value: 0 },
  { label: "Billing & Payments", value: 0 },
  { label: "Complaints & Feedback", value: 0 },
];

function parseCategories(text: string): { label: string; value: number }[] {
  // Pass 1: extract raw confidence values from the AI response
  const raw = DEFAULT_PIE.map((entry) => {
    const regex = new RegExp(`${entry.label}\\s*:\\s*([\\d.]+)%`, "i");
    const match = text.match(regex);
    return { ...entry, value: match ? parseFloat(match[1]) : 0 };
  });

  // Pass 2: normalize so all values sum to exactly 100
  const total = raw.reduce((sum, entry) => sum + entry.value, 0);
  if (total === 0) return raw;

  return raw.map((entry) => ({
    ...entry,
    value: parseFloat(((entry.value / total) * 100).toFixed(1)),
  }));
}

// Smooth ease-out curve: fast start, decelerates to final value
function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

const ANIMATION_DURATION = 1000; // ms

function useAnimatedPie(
  target: { label: string; value: number }[],
  trigger: boolean,
) {
  const [displayed, setDisplayed] = useState(
    target.map((d) => ({ ...d, value: 0 })),
  );
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    if (!trigger) return;

    // Reset to zero before animating
    setDisplayed(target.map((d) => ({ ...d, value: 0 })));
    startRef.current = null;

    const animate = (timestamp: number) => {
      if (!startRef.current) startRef.current = timestamp;
      const elapsed = timestamp - startRef.current;
      const progress = Math.min(elapsed / ANIMATION_DURATION, 1);
      const eased = easeOutCubic(progress);

      setDisplayed(
        target.map((d) => ({
          ...d,
          value: parseFloat((d.value * eased).toFixed(1)),
        })),
      );

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [trigger, target]);

  return displayed;
}

function LoadingSpinner() {
  return (
    <div className="spinner-container">
      <div className="spinner" />
      <p className="spinner-label">Analyzing prompt...</p>
    </div>
  );
}

function App() {
  const [prompt, setPrompt] = useState<string>("");
  const [response, setResponse] = useState<string>("");
  const [pieData, setPieData] = useState(DEFAULT_PIE);
  const [showChart, setShowChart] = useState(false);
  const [loading, setLoading] = useState(false);

  const valueFormatter = (item: { value: number }) => `${item.value}%`;
  const animatedPieData = useAnimatedPie(pieData, showChart);

  const sendPrompt = async () => {
    if (!prompt.trim()) return;

    setShowChart(false);
    setLoading(true);
    setResponse("");

    try {
      const res = await fetch("http://localhost:5000/prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();
      const content: string = data.content ?? "";
      const nextSteps: string = data.nextSteps ?? "";

      const parsed = parseCategories(content);
      setPieData(parsed);
      setResponse(nextSteps);
      setShowChart(true);
    } catch (err) {
      console.error(err);
      setResponse("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="App">
        <div className="spacer"></div>
        <div className="nav">
          <img src={viteLogo} className="logo" alt="Vite logo" />
          <img src={reactLogo} className="logo react" alt="React logo" />
        </div>
        <h1>Strata AI</h1>
        <p>A simple AI prompt engineering tool built with Vite and React.</p>
      </div>

      <div className="chart-area">
        {loading && <LoadingSpinner />}

        {showChart && !loading && (
          <PieChart
            series={[
              {
                data: animatedPieData,
                highlightScope: { fade: "global", highlight: "item" },
                faded: { innerRadius: 30, additionalRadius: -30, color: "red" },
                valueFormatter,
              },
            ]}
            height={200}
            width={400}
            skipAnimation
            sx={{
              "& .MuiChartsLegend-label": { color: "white" },
              "& .MuiPieArcLabel-root": { color: "white" },
            }}
          />
        )}
      </div>

      <textarea
        className="input"
        placeholder="Enter your prompt here..."
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
      />
      <button className="submit-button" onClick={sendPrompt} disabled={loading}>
        {loading ? "Analyzing..." : "Inquire"}
      </button>

      {response && (
        <ol className="response-list">
          {response
            .replace(/^\[|\]$/g, "") // strip surrounding [ ]
            .split(/.\s*(?=\d+\.)/) // split on ", 1." ", 2." etc.
            .map((step) => step.replace(/^\d+\.\s*/, "").trim()) // strip "1. "
            .filter(Boolean)
            .map((step, i) => (
              <li key={i}>{step}</li>
            ))}
        </ol>
      )}
    </>
  );
}

export default App;

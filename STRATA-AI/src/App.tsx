import { useState } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import heroImg from "./assets/hero.png";
import "./App.css";

function App() {
  const [prompt, setPrompt] = useState<string>("");
  const [response, setResponse] = useState<string>("");

  const sendPrompt = async () => {
    try {
      const res = await fetch("http://localhost:5000/prompt", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
        }),
      });

      const data = await res.json();

      setResponse(data.content);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <div className="App">
        <div className="nav">
          <img src={viteLogo} className="logo" alt="Vite logo" />
          <img src={reactLogo} className="logo react" alt="React logo" />
        </div>
        <h1>Strata AI</h1>
        <p>A simple AI prompt engineering tool built with Vite and React.</p>
        <img src={heroImg} className="hero" alt="Hero image" />
      </div>
      <textarea
        className="input"
        placeholder="Enter your prompt here..."
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
      />
      <button className="submit-button" onClick={sendPrompt}>
        Inquire
      </button>

      <p> {response} </p>
    </>
  );
}

export default App;

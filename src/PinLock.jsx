import { useState, useEffect } from 'react';

function PinLock({ onUnlock }) {
  const [input, setInput] = useState("");
  const [message, setMessage] = useState("");
  const [isSettingPin, setIsSettingPin] = useState(false);
  const [tempPin, setTempPin] = useState("");
  const [shake, setShake] = useState(false);

  useEffect(() => {
    const savedPin = localStorage.getItem("userPin");
    if (!savedPin) {
      setIsSettingPin(true);
      setMessage("👋 Welcome! Create a 4-digit PIN");
    } else {
      setMessage("🔒 Enter your PIN to unlock");
    }
  }, []);

  function pressKey(num) {
    if (input.length >= 4) return;
    setInput(input + num);
  }

  function backspace() {
    setInput(input.slice(0, -1));
  }

  function triggerShake() {
    setShake(true);
    setTimeout(() => setShake(false), 400);
  }

  function submit() {
    if (input.length < 4) {
      setMessage("❌ Enter 4 digits!");
      return;
    }

    const savedPin = localStorage.getItem("userPin");

    if (isSettingPin) {
      if (tempPin === "") {
        setTempPin(input);
        setInput("");
        setMessage("Re-enter PIN to confirm");
      } else if (tempPin === input) {
        localStorage.setItem("userPin", input);
        setMessage("✅ PIN created!");
        setTimeout(onUnlock, 600);
      } else {
        setMessage("❌ PINs don't match!");
        triggerShake();
        setTempPin("");
        setInput("");
      }
      return;
    }

    if (input === savedPin) {
      onUnlock();
    } else {
      setMessage("❌ Wrong PIN! Try again");
      triggerShake();
      setInput("");
    }
  }

  return (
    <div id="pin-screen">
      <div className={`pin-box ${shake ? "shake" : ""}`}>
        <h2>🔐 Budget Tracker</h2>
        <p style={{ color: message.startsWith("❌") ? "red" : "#888", marginBottom: "5px" }}>
          {message}
        </p>
        <p style={{ fontSize: "0.78rem", color: "#aaa", marginBottom: "20px" }}>
          {isSettingPin 
            ? "This PIN will protect your data on this device" 
            : "Use the PIN you created earlier"}
        </p>

        <div className="pin-dots">
          {[1, 2, 3, 4].map((i) => (
            <span key={i} className={`dot ${i <= input.length ? "filled" : ""}`}></span>
          ))}
        </div>

        <div className="pin-pad">
          {[1,2,3,4,5,6,7,8,9].map((n) => (
            <button key={n} onClick={() => pressKey(n)}>{n}</button>
          ))}
          <button onClick={backspace}>⌫</button>
          <button onClick={() => pressKey(0)}>0</button>
          <button onClick={submit}>✅</button>
        </div>

        {!isSettingPin && (
          <p 
            style={{ fontSize: "0.8rem", color: "#6c63ff", marginTop: "15px", cursor: "pointer", textDecoration: "underline" }}
            onClick={() => {
              if (window.confirm("This will erase all saved data including PIN and transactions. Continue?")) {
                localStorage.clear();
                window.location.reload();
              }
            }}
          >
            Forgot PIN? Reset App
          </p>
        )}
      </div>
    </div>
  );
}

export default PinLock;
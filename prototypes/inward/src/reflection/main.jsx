import { createRoot } from "react-dom/client";
import ReflectionTest from "./ReflectionTest.jsx";
import "../app.css";
import "./reflection.css";

// a separate test page for the optional live reflection, before it goes into the prototype
createRoot(document.getElementById("root")).render(<ReflectionTest />);

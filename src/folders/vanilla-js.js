export default {
  template: "vanilla",
  files: {
    "/index.js": {
      code: `document.getElementById("app").innerHTML = \`
  <h1>Vanilla JS Demo</h1>
  <p>Current time: <span id="time"></span></p>
\`;

setInterval(() => {
  document.getElementById("time").textContent = new Date().toLocaleTimeString();
}, 1000);`,
    },
    "/styles.css": {
      code: `body {
  font-family: sans-serif;
  padding: 20px;
}

h1 {
  color: #333;
}`,
    },
  },
};

export default {
  template: "static",
  files: {
    "/index.html": {
      code: `<!DOCTYPE html>
<html>
<head>
  <title>Hello World</title>
  <link rel="stylesheet" href="/styles.css" />
</head>
<body>
  <h1>Hello World</h1>
</body>
</html>`,
    },
    "/styles.css": {
      code: `body {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  margin: 0;
  font-family: sans-serif;
}

h1 {
  color: #333;
  font-size: 48px;
}`,
    },
  },
};

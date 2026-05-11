import { BrowserRouter, Routes, Route, Link, useParams } from "react-router-dom";
import { Sandpack } from "@codesandbox/sandpack-react";
import folders from "./folders";

function FolderPage() {
  const { name } = useParams();
  const folder = folders[name];

  if (!folder) {
    return (
      <div style={{ padding: 20 }}>
        <h1>404 - Folder not found</h1>
        <p>
          No folder named <code>{name}</code>. Available folders:
        </p>
        <ul>
          {Object.keys(folders).map((key) => (
            <li key={key}>
              <Link to={`/folder/${key}`}>{key}</Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>{name}</h2>
      <Sandpack
        template={folder.template}
        options={{
          showTabs: true,
          showLineNumbers: false,
        }}
        files={folder.files}
      />
    </div>
  );
}

function HomePage() {
  return (
    <div style={{ padding: 20 }}>
      <h1>Sandpack Demo</h1>
      <p>Select a folder:</p>
      <ul>
        {Object.keys(folders).map((key) => (
          <li key={key}>
            <Link to={`/folder/${key}`}>{key}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/folder/:name" element={<FolderPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;

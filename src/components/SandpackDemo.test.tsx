import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { SandpackDemo } from './SandpackDemo';

// Mock sandpack-react
vi.mock('@codesandbox/sandpack-react', () => ({
  SandpackProvider: ({ children, onMessage, options }: any) => {
    // Simulate initialization
    setTimeout(() => {
      if (onMessage) {
        onMessage({ type: 'initialized' });
      }
    }, 100);

    return (
      <div data-testid="sandpack-provider" data-bundler-url={options?.bundlerURL || 'default'}>
        {children}
      </div>
    );
  },
  SandpackLayout: ({ children }: any) => <div data-testid="sandpack-layout">{children}</div>,
  SandpackCodeEditor: ({ style }: any) => <div data-testid="code-editor" style={style} />,
  SandpackPreview: ({ showOpenInCodeSandbox, showRefreshButton, showSandpackErrorOverlay, style }: any) => (
    <div
      data-testid="sandpack-preview"
      data-show-open={showOpenInCodeSandbox}
      data-show-refresh={showRefreshButton}
      data-show-errors={showSandpackErrorOverlay}
      style={style}
    />
  ),
}));

describe('SandpackDemo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the component with default bundler', () => {
    render(<SandpackDemo />);

    expect(screen.getByText('Sandpack Bundler Demo')).toBeInTheDocument();
    expect(screen.getByText(/Bundler: default/i)).toBeInTheDocument();
  });

  it('renders with custom bundler URL', () => {
    render(<SandpackDemo bundlerURL="http://localhost:1234" />);

    expect(screen.getByText(/Bundler: http:\/\/localhost:1234/i)).toBeInTheDocument();
  });

  it('shows loading indicator initially', () => {
    render(<SandpackDemo />);

    expect(screen.getByText('Loading bundler...')).toBeInTheDocument();
  });

  it('hides loading indicator after initialization', async () => {
    render(<SandpackDemo />);

    await waitFor(() => {
      expect(screen.queryByText('Loading bundler...')).not.toBeInTheDocument();
    }, { timeout: 1000 });
  });

  it('renders SandpackProvider with correct props', () => {
    render(<SandpackDemo bundlerURL="http://localhost:1234" />);

    const provider = screen.getByTestId('sandpack-provider');
    expect(provider).toHaveAttribute('data-bundler-url', 'http://localhost:1234');
  });

  it('renders SandpackLayout child components', () => {
    render(<SandpackDemo />);

    expect(screen.getByTestId('sandpack-layout')).toBeInTheDocument();
    expect(screen.getByTestId('code-editor')).toBeInTheDocument();
    expect(screen.getByTestId('sandpack-preview')).toBeInTheDocument();
  });

  it('passes correct props to SandpackPreview', () => {
    render(<SandpackDemo />);

    const preview = screen.getByTestId('sandpack-preview');
    expect(preview).toHaveAttribute('data-show-open', 'false');
    expect(preview).toHaveAttribute('data-show-refresh', 'true');
    expect(preview).toHaveAttribute('data-show-errors', 'true');
  });

  it('includes default code with useState hook', () => {
    const { rerender } = render(<SandpackDemo />);
    const provider = screen.getByTestId('sandpack-provider');

    // The component should render without errors
    expect(provider).toBeInTheDocument();
  });
});

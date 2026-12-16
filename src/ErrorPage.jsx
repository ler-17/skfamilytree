import { Component } from 'react';

export default function ErrorPage({ code = 404, title, message, onRetry }) {
  const notFound = String(code) === '404';
  return (
    <main className="ft-errorpage">
      <p className="ft-errcode">{notFound ? '404' : `Error code: ${code}`}</p>
      <h2>{title || (notFound ? 'Page not found' : 'Something went wrong')}</h2>
      <p>{message || (notFound ? 'We couldn’t find the page you’re looking for.' : 'An unexpected error occurred.')}</p>
      <p>
        <a href="#/">← Back to the tree</a>
        {!notFound && <> · <button onClick={onRetry || (() => window.location.reload())}>Try again</button></>}
      </p>
    </main>
  );
}

export class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div className="ft-root">
        <ErrorPage code={error.code || error.name || 'render-error'} message={error.message} />
      </div>
    );
  }
}
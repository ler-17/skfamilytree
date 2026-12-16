import FamilyTreeApp from './FamilyTreeApp.jsx';
import { ErrorBoundary } from './ErrorPage.jsx';

export default function App() {
  return <ErrorBoundary><FamilyTreeApp /></ErrorBoundary>;
}